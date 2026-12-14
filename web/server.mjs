#!/usr/bin/env node
/**
 * SIAGA KITA — Hardened Full-Stack Web Application Server (Zero External Dependencies)
 * Kalimantan Selatan Disaster Monitoring, Live Command Center, TMA River Gauges,
 * Safe Routing, Preparedness Hub & Public Reporting
 */

import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { KABUPATEN_KALSEL, DEFAULT_SUNGAI, DEFAULT_USERS_SEED, createSeedDatabase } from "./data/seed.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const IS_VERCEL = Boolean(process.env.VERCEL);
const PUBLIC_DIR = path.resolve(__dirname, "public");
const DATA_DIR = IS_VERCEL ? "/tmp/siaga-data" : path.resolve(__dirname, "data");
const UPLOADS_DIR = IS_VERCEL ? "/tmp/siaga-uploads" : path.resolve(__dirname, "uploads");
const CACHE_DIR = IS_VERCEL ? "/tmp/siaga-cache" : path.resolve(__dirname, "cache");
const DB_FILE = path.join(DATA_DIR, "db.json");
const DB_BAK = path.join(DATA_DIR, "db.json.bak");
const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || (process.env.PORT ? "0.0.0.0" : "127.0.0.1");
const VALID_KAB = new Set(KABUPATEN_KALSEL.map((k) => k.nama));

for (const d of [PUBLIC_DIR, DATA_DIR, UPLOADS_DIR, CACHE_DIR]) {
  fs.mkdirSync(d, { recursive: true });
}

// Atomic, resilient JSON Store
function atomicWrite(filePath, content) {
  const rand = crypto.randomBytes(4).toString("hex");
  const tmpPath = `${filePath}.${process.pid}.${Date.now()}.${rand}.tmp`;
  fs.writeFileSync(tmpPath, content, "utf-8");
  fs.renameSync(tmpPath, filePath);
}

// Password hashing (salted scrypt + timingSafeEqual)
function hashPassword(plain) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(String(plain), salt, 32).toString("hex");
  return `${salt}:${hash}`;
}

function verifyPassword(plain, stored) {
  if (!stored || !stored.includes(":")) return false;
  const [salt, keyHex] = String(stored).split(":");
  if (!salt || !keyHex) return false;
  try {
    const derived = crypto.scryptSync(String(plain), salt, 32);
    const expected = Buffer.from(keyHex, "hex");
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

function nowWitaString() {
  const d = new Date(Date.now() + 8 * 3600 * 1000);
  return d.toISOString().replace("T", " ").slice(0, 19);
}

function migrateDb(db) {
  if (!Array.isArray(db.sungai) || db.sungai.length === 0) {
    db.sungai = structuredClone(DEFAULT_SUNGAI);
  }
  if (!db.meta) db.meta = createSeedDatabase().meta;
  if (!Array.isArray(db.users) || db.users.length === 0) {
    const ts = nowWitaString();
    db.users = DEFAULT_USERS_SEED.map((u) => ({
      id: u.id,
      username: u.username,
      password_hash: hashPassword(u.password),
      nama: u.nama,
      role: u.role,
      unit: u.unit,
      kabupaten: u.kabupaten,
      telp: u.telp,
      aktif: u.aktif,
      saved_evakuasi: Array.isArray(u.saved_evakuasi) ? [...u.saved_evakuasi] : [],
      created_at: ts,
    }));
  } else {
    for (const u of db.users) {
      if (!Array.isArray(u.saved_evakuasi)) u.saved_evakuasi = [];
      if (u.aktif === undefined) u.aktif = 1;
    }
  }
  const maxUid = db.users.reduce((m, u) => Math.max(m, Number(u.id) || 0), 0);
  db.meta.nextUserId = Math.max(Number(db.meta.nextUserId) || 1, maxUid + 1);
  if (!Array.isArray(db.auditLogs)) db.auditLogs = [];
  if (Array.isArray(db.laporan) && !db.laporan.some((l) => l.user_id === 4)) {
    for (const l of db.laporan) {
      if (l.id === 1 || l.id === 7) l.user_id = 4;
    }
  }
  return db;
}

function loadDb() {
  for (const candidate of [DB_FILE, DB_BAK]) {
    if (fs.existsSync(candidate)) {
      try {
        const parsed = JSON.parse(fs.readFileSync(candidate, "utf-8"));
        const migrated = migrateDb(parsed);
        if (candidate === DB_BAK) saveDb(migrated);
        return migrated;
      } catch (e) {
        console.error(`[DB] Gagal memuat ${candidate}:`, e.message);
      }
    }
  }
  const seed = migrateDb(createSeedDatabase());
  saveDb(seed);
  return seed;
}

function saveDb(db) {
  const payload = JSON.stringify(db, null, 2);
  if (fs.existsSync(DB_FILE)) {
    try { fs.copyFileSync(DB_FILE, DB_BAK); } catch {}
  }
  atomicWrite(DB_FILE, payload);
}

let DB = loadDb();
saveDb(DB);

// Security: Multi-Level RBAC Sessions (Stateless HMAC for Serverless + Session Cap) + Audit Ring Buffer
const SESSION_SECRET =
  process.env.SESSION_SECRET ||
  (IS_VERCEL
    ? crypto.createHash("sha256").update(`sk:${process.env.VERCEL_PROJECT_ID || process.env.VERCEL_URL || "siaga-kita-kalsel"}`).digest("hex")
    : crypto.randomBytes(24).toString("hex"));
const SESSIONS = new Map();
const RATE_BUCKETS = new Map();
const VALID_ROLES = new Set(["pengguna", "pegawai", "admin"]);

function signStatelessToken(payloadObj) {
  const b64 = Buffer.from(JSON.stringify(payloadObj)).toString("base64url");
  const sig = crypto.createHmac("sha256", SESSION_SECRET).update(b64).digest("base64url");
  return `${b64}.${sig}`;
}

function verifyStatelessToken(token) {
  if (!token || !token.includes(".")) return null;
  const [b64, sig] = token.split(".");
  if (!b64 || !sig) return null;
  const expected = crypto.createHmac("sha256", SESSION_SECRET).update(b64).digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const data = JSON.parse(Buffer.from(b64, "base64url").toString("utf-8"));
    if (!data || Date.now() > Number(data.exp || 0)) return null;
    return data;
  } catch {
    return null;
  }
}

function roleHome(role) {
  if (role === "admin") return "/admin";
  if (role === "pegawai") return "/pegawai";
  return "/akun";
}

function publicUserView(u) {
  if (!u) return null;
  return {
    id: u.id,
    username: u.username,
    nama: u.nama,
    role: u.role,
    unit: u.unit || "Masyarakat",
    kabupaten: u.kabupaten || "Banjarmasin",
    telp: u.telp || "",
    aktif: u.aktif ? 1 : 0,
    saved_evakuasi: Array.isArray(u.saved_evakuasi) ? u.saved_evakuasi : [],
    created_at: u.created_at || "",
  };
}

function addAudit(actor, aksi, target, detail = "") {
  if (!Array.isArray(DB.auditLogs)) DB.auditLogs = [];
  DB.auditLogs.unshift({
    id: Date.now() + Math.floor(Math.random() * 1000),
    waktu: nowWitaString(),
    actor: actor?.username || "sistem",
    role: actor?.role || "publik",
    aksi: String(aksi).slice(0, 60),
    target: String(target || "").slice(0, 80),
    detail: String(detail || "").slice(0, 220),
  });
  if (DB.auditLogs.length > 200) DB.auditLogs.length = 200;
}

function createSessionCookie(req, user) {
  pruneSessions();
  const exp = Date.now() + 8 * 3600 * 1000;
  const sid = signStatelessToken({ uid: user.id, role: user.role, exp });
  SESSIONS.set(sid, { userId: user.id, role: user.role, exp });
  const isHttps = req.headers["x-forwarded-proto"] === "https" || Boolean(process.env.SPACE_ID) || IS_VERCEL;
  const sameSite = process.env.SPACE_ID ? "None" : "Lax";
  const secureAttr = isHttps ? "; Secure" : "";
  return `sk_session=${sid}; HttpOnly; SameSite=${sameSite}; Path=/; Max-Age=28800${secureAttr}`;
}

function invalidateUserSessions(userId) {
  for (const [k, v] of SESSIONS.entries()) {
    if (v.userId === userId) SESSIONS.delete(k);
  }
}

function getClientIp(req) {
  if ((process.env.TRUST_PROXY === "1" || IS_VERCEL) && req.headers["x-forwarded-for"]) {
    return String(req.headers["x-forwarded-for"]).split(",")[0].trim();
  }
  return String(req.socket?.remoteAddress || "127.0.0.1");
}

function checkRateLimit(key, maxHits, windowMs) {
  const now = Date.now();
  if (RATE_BUCKETS.size > 2000) {
    for (const [k, times] of RATE_BUCKETS.entries()) {
      const fresh = times.filter((t) => now - t < windowMs);
      if (fresh.length === 0) RATE_BUCKETS.delete(k);
      else RATE_BUCKETS.set(k, fresh);
    }
  }
  const list = (RATE_BUCKETS.get(key) || []).filter((t) => now - t < windowMs);
  if (list.length >= maxHits) {
    RATE_BUCKETS.set(key, list);
    return false;
  }
  list.push(now);
  RATE_BUCKETS.set(key, list);
  return true;
}

function parseCookies(req) {
  const out = {};
  const raw = req.headers.cookie || "";
  for (const part of raw.split(";")) {
    const idx = part.indexOf("=");
    if (idx > 0) {
      const k = part.slice(0, idx).trim();
      const v = part.slice(idx + 1).trim();
      try {
        out[k] = decodeURIComponent(v);
      } catch {
        out[k] = v;
      }
    }
  }
  return out;
}

function pruneSessions() {
  const now = Date.now();
  for (const [k, v] of SESSIONS.entries()) {
    if (now > v.exp) SESSIONS.delete(k);
  }
  if (SESSIONS.size > 500) {
    const firstKey = SESSIONS.keys().next().value;
    if (firstKey) SESSIONS.delete(firstKey);
  }
}

function getSessionUser(req) {
  const cookies = parseCookies(req);
  const sid = cookies.sk_session || cookies.sk_admin;
  if (!sid) return null;
  let userId = null;
  if (SESSIONS.has(sid)) {
    const s = SESSIONS.get(sid);
    if (Date.now() > s.exp) {
      SESSIONS.delete(sid);
      return null;
    }
    userId = s.userId;
  } else if (IS_VERCEL) {
    const decoded = verifyStatelessToken(sid);
    if (!decoded) return null;
    userId = decoded.uid;
  } else {
    return null;
  }
  const user = DB.users.find((u) => u.id === userId && u.aktif);
  if (!user) {
    SESSIONS.delete(sid);
    return null;
  }
  return user;
}

function requireRole(req, res, allowedRoles) {
  const user = getSessionUser(req);
  if (!user) {
    sendJson(res, 401, { error: "Sesi belum aktif. Silakan masuk terlebih dahulu." });
    return null;
  }
  if (!allowedRoles.includes(user.role)) {
    sendJson(res, 403, {
      error: `Akses ditolak. Fitur ini khusus level ${allowedRoles.join(" / ")}, sedangkan akun Anda berlevel "${user.role}".`,
      role: user.role,
      redirect: roleHome(user.role),
    });
    return null;
  }
  return user;
}

function checkSameOrigin(req) {
  const origin = req.headers.origin;
  if (origin) {
    try {
      return new URL(origin).host === req.headers.host;
    } catch {
      return false;
    }
  }
  const referer = req.headers.referer;
  if (referer) {
    try {
      return new URL(referer).host === req.headers.host;
    } catch {
      return false;
    }
  }
  return true;
}

function isValidCoord(lat, lng) {
  return Number.isFinite(lat) && Number.isFinite(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
}

function validateMagicBytes(buf, mime) {
  if (!buf || buf.length < 12) return false;
  if (mime === "image/jpeg") return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  if (mime === "image/png") return buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
  if (mime === "image/webp") {
    return buf.subarray(0, 4).toString("ascii") === "RIFF" && buf.subarray(8, 12).toString("ascii") === "WEBP";
  }
  if (mime === "video/mp4") return buf.subarray(4, 8).toString("ascii") === "ftyp";
  return false;
}

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".mp4": "video/mp4",
  ".ico": "image/x-icon",
};

const SEC_HEADERS = {
  "X-Content-Type-Options": "nosniff",
  ...(process.env.SPACE_ID
    ? { "Content-Security-Policy": "frame-ancestors 'self' https://huggingface.co https://*.hf.space" }
    : { "X-Frame-Options": "SAMEORIGIN" }),
  "Referrer-Policy": "strict-origin-when-cross-origin",
};

function sendJson(res, status, data, extraHeaders = {}) {
  res.writeHead(status, {
    ...SEC_HEADERS,
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    ...extraHeaders,
  });
  res.end(JSON.stringify(data));
}

function readJsonBody(req, limitBytes = 64 * 1024) {
  if (req.body !== undefined && req.body !== null) {
    if (typeof req.body === "object" && !Buffer.isBuffer(req.body)) return Promise.resolve(req.body);
    try {
      const str = Buffer.isBuffer(req.body) ? req.body.toString("utf-8") : String(req.body);
      return Promise.resolve(str ? JSON.parse(str) : {});
    } catch {
      const err = new Error("Format JSON tidak valid.");
      err.status = 400;
      return Promise.reject(err);
    }
  }
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on("data", (c) => {
      size += c.length;
      if (size > limitBytes) {
        const err = new Error(`Ukuran payload melebihi batas (${Math.round(limitBytes / 1024)} KB).`);
        err.status = 413;
        reject(err);
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on("end", () => {
      try {
        const raw = Buffer.concat(chunks).toString("utf-8");
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        const err = new Error("Format JSON tidak valid.");
        err.status = 400;
        reject(err);
      }
    });
    req.on("error", reject);
  });
}

async function cachedFetch(cacheName, ttlMs, url) {
  const file = path.join(CACHE_DIR, cacheName);
  if (fs.existsSync(file)) {
    const stat = fs.statSync(file);
    if (Date.now() - stat.mtimeMs < ttlMs) {
      return fs.readFileSync(file, "utf-8");
    }
  }
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 7000);
    const resp = await fetch(url, {
      signal: ctrl.signal,
      headers: { "User-Agent": "SiagaKita/2.1 (Kalimantan Selatan Disaster Monitor)" },
    });
    clearTimeout(timer);
    if (resp.ok) {
      const text = await resp.text();
      atomicWrite(file, text);
      return text;
    }
  } catch {}
  return fs.existsSync(file) ? fs.readFileSync(file, "utf-8") : null;
}

function buildPublicData() {
  const jenisById = Object.fromEntries(DB.jenis.map((j) => [j.id, j]));
  const bencanaAktif = DB.bencana
    .filter((b) => b.aktif)
    .map((b) => {
      const j = jenisById[b.jenis_id] || { nama: "Lainnya", ikon: "⚠️", warna: "#C81E25" };
      return { ...b, nama_jenis: j.nama, ikon: j.ikon, warna: j.warna };
    })
    .sort((a, b) => b.id - a.id);

  const laporanPublik = DB.laporan
    .filter((l) => ["diverifikasi", "ditindaklanjuti", "selesai"].includes(l.status))
    .map((l) => {
      const j = jenisById[l.jenis_id] || { nama: "Lainnya", ikon: "⚠️", warna: "#163C60" };
      return {
        id: l.id,
        kode: l.kode,
        jenis_id: l.jenis_id,
        nama_jenis: j.nama,
        ikon: j.ikon,
        warna: j.warna,
        lokasi: l.lokasi,
        kabupaten: l.kabupaten,
        lat: l.lat,
        lng: l.lng,
        deskripsi: l.deskripsi,
        status: l.status,
        catatan: l.catatan,
        bukti: l.bukti,
        created_at: l.created_at,
      };
    })
    .sort((a, b) => b.id - a.id);

  const evakuasiPublik = DB.evakuasi.filter((e) => e.status !== "menunggu");
  const base = DB.meta.baselineStats;
  const verifNow = DB.laporan.filter((l) => ["diverifikasi", "ditindaklanjuti", "selesai"].includes(l.status)).length;
  const prosesNow = DB.laporan.filter((l) => l.status === "ditindaklanjuti").length;
  const selesaiNow = DB.laporan.filter((l) => l.status === "selesai").length;
  const menungguNow = DB.laporan.filter((l) => l.status === "menunggu").length;

  return {
    updatedAt: nowWitaString(),
    kabupaten: KABUPATEN_KALSEL,
    jenis: DB.jenis,
    bencana: bencanaAktif,
    laporan: laporanPublik,
    ruteAman: DB.ruteAman,
    evakuasi: evakuasiPublik,
    sungai: DB.sungai || DEFAULT_SUNGAI,
    kontak: DB.kontak,
    kpi: {
      terverifikasi: base.terverifikasiOffset + verifNow,
      penanganan: base.penangananOffset + prosesNow,
      selesai: base.selesaiOffset + selesaiNow,
      bencanaAktif: bencanaAktif.length,
      menunggu: menungguNow,
      poskoSiap: evakuasiPublik.filter((e) => e.status === "buka").length,
      kabTerpantau: KABUPATEN_KALSEL.length,
    },
  };
}

function buildStatistik() {
  const jenisById = Object.fromEntries(DB.jenis.map((j) => [j.id, j]));
  // Include ALL 13 Kabupaten/Kota Kalsel
  const kabCounts = {
    Banjarmasin: 64,
    Banjar: 51,
    Banjarbaru: 39,
    "Barito Kuala": 35,
    "Tanah Laut": 29,
    "Hulu Sungai Tengah": 25,
    Tabalong: 19,
    "Hulu Sungai Selatan": 16,
    Kotabaru: 14,
    Tapin: 12,
    "Hulu Sungai Utara": 11,
    Balangan: 9,
    "Tanah Bumbu": 10,
  };
  for (const l of DB.laporan) {
    if (l.kabupaten) kabCounts[l.kabupaten] = (kabCounts[l.kabupaten] || 0) + 1;
  }

  const jenisCounts = {
    Banjir: 141,
    Karhutla: 69,
    "Tanah Longsor": 39,
    "Angin Puting Beliung": 21,
    "Banjir Rob": 13,
    Abrasi: 5,
  };
  for (const l of DB.laporan) {
    const nm = jenisById[l.jenis_id]?.nama;
    if (nm) jenisCounts[nm] = (jenisCounts[nm] || 0) + 1;
  }

  const statusCounts = { menunggu: 0, diverifikasi: 0, ditindaklanjuti: 0, selesai: 0 };
  for (const l of DB.laporan) {
    if (statusCounts[l.status] !== undefined) statusCounts[l.status]++;
  }

  const base = DB.meta.baselineStats;
  const bulanan = base.bulananHistoris.map((b, i) => {
    if (i === base.bulananHistoris.length - 1) {
      const extraTotal = Math.max(0, DB.laporan.length - 10);
      const extraSelesai = Math.max(0, statusCounts.selesai - 3);
      const total = b.total + extraTotal;
      const selesai = Math.min(total, b.selesai + extraSelesai);
      const proses = Math.max(0, total - selesai);
      return { ...b, total, selesai, proses };
    }
    return b;
  });

  return {
    perKabupaten: Object.entries(kabCounts).sort((a, b) => b[1] - a[1]),
    perJenis: Object.entries(jenisCounts).map(([nama, jumlah]) => {
      const j = DB.jenis.find((x) => x.nama === nama);
      return { nama, jumlah, warna: j?.warna || "#163C60" };
    }),
    perStatus: statusCounts,
    bulanan,
    kpi: buildPublicData().kpi,
  };
}

async function getBmkgData() {
  const fallbackKalimantan = [
    {
      Tanggal: "12 Des 2026",
      Jam: "04:12:19 WITA",
      Magnitude: "3.4",
      Kedalaman: "10 km",
      Wilayah: "48 km Timur Laut Kotabaru, Kalimantan Selatan",
      Potensi: "Tidak berpotensi tsunami",
      Coordinates: "-3.01,116.45",
      kalimantan: true,
    },
    {
      Tanggal: "06 Des 2026",
      Jam: "21:45:08 WITA",
      Magnitude: "4.1",
      Kedalaman: "12 km",
      Wilayah: "54 km Timur Laut Paser - Perbatasan Kalsel-Kaltim",
      Potensi: "Dirasakan (II MMI), tidak berpotensi tsunami",
      Coordinates: "-1.95,116.22",
      kalimantan: true,
    },
  ];

  const rawList = await cachedFetch(
    "bmkg-gempaterkini.json",
    120_000,
    "https://data.bmkg.go.id/DataMKG/TEWS/gempaterkini.json"
  );
  const rawAuto = await cachedFetch(
    "bmkg-autogempa.json",
    120_000,
    "https://data.bmkg.go.id/DataMKG/TEWS/autogempa.json"
  );

  let latestNational = null;
  let allQuakes = [];
  try {
    if (rawAuto) latestNational = JSON.parse(rawAuto)?.Infogempa?.gempa || null;
  } catch {}
  try {
    if (rawList) {
      const arr = JSON.parse(rawList)?.Infogempa?.gempa || [];
      allQuakes = Array.isArray(arr) ? arr : [arr];
    }
  } catch {}

  const kalimantanLive = allQuakes.filter((g) =>
    /kalimantan|borneo|kotabaru|banjarmasin|balangan|tabalong|paser|barito/i.test(g.Wilayah || "")
  );

  return {
    source: rawList ? "BMKG TEWS Live" : "BMKG Cache / Fallback",
    latestNational: latestNational || fallbackKalimantan[0],
    kalimantan: kalimantanLive.length ? kalimantanLive : fallbackKalimantan,
    nasionalTerbaru: allQuakes.slice(0, 8),
  };
}

async function getCuacaKalsel() {
  const lats = KABUPATEN_KALSEL.map((k) => k.lat).join(",");
  const lngs = KABUPATEN_KALSEL.map((k) => k.lng).join(",");
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lats}&longitude=${lngs}&current=temperature_2m,relative_humidity_2m,precipitation,rain,weather_code,wind_speed_10m&timezone=Asia%2FMakassar`;
  const raw = await cachedFetch("cuaca-kalsel.json", 15 * 60_000, url);

  const codeToIndo = (c) => {
    if (c === 0) return { label: "Cerah", ikon: "☀️", level: "normal" };
    if (c <= 3) return { label: "Berawan", ikon: "⛅", level: "normal" };
    if (c <= 48) return { label: "Berkabut", ikon: "🌫️", level: "waspada" };
    if (c <= 65) return { label: "Hujan Ringan–Sedang", ikon: "🌧️", level: "waspada" };
    if (c <= 82) return { label: "Hujan Lebat", ikon: "⛈️", level: "siaga" };
    return { label: "Badai Petir / Ekstrem", ikon: "🌩️", level: "awas" };
  };

  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      const arr = Array.isArray(parsed) ? parsed : [parsed];
      return {
        source: "Open-Meteo Live (Asia/Makassar - WITA)",
        updatedAt: nowWitaString(),
        kota: KABUPATEN_KALSEL.map((k, idx) => {
          const cur = arr[idx]?.current || {};
          const w = codeToIndo(cur.weather_code ?? 2);
          return {
            kabupaten: k.nama,
            lat: k.lat,
            lng: k.lng,
            suhu: cur.temperature_2m ?? 29,
            kelembaban: cur.relative_humidity_2m ?? 80,
            hujanMm: cur.precipitation ?? 0,
            anginKmh: cur.wind_speed_10m ?? 10,
            kondisi: w.label,
            ikon: w.ikon,
            level: w.level,
          };
        }),
      };
    } catch {}
  }

  return {
    source: "Prakiraan Standar Kalsel (WITA)",
    updatedAt: nowWitaString(),
    kota: KABUPATEN_KALSEL.map((k, i) => ({
      kabupaten: k.nama,
      lat: k.lat,
      lng: k.lng,
      suhu: 28 + (i % 4),
      kelembaban: 78 + (i % 12),
      hujanMm: i % 3 === 0 ? 4.2 : 0.4,
      anginKmh: 11 + (i % 7),
      kondisi: i % 3 === 0 ? "Hujan Sedang" : "Berawan",
      ikon: i % 3 === 0 ? "🌧️" : "⛅",
      level: i % 3 === 0 ? "waspada" : "normal",
    })),
  };
}

function decodeXmlEntities(s) {
  return s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function detectCategory(title) {
  const t = title.toLowerCase();
  if (t.includes("karhutla") || t.includes("kebakaran") || t.includes("asap") || t.includes("api")) return "Karhutla";
  if (t.includes("longsor")) return "Tanah Longsor";
  if (t.includes("puting beliung") || t.includes("angin")) return "Puting Beliung";
  if (t.includes("gempa")) return "Gempa";
  return "Banjir";
}

function isSafeHttpUrl(u) {
  try {
    const parsed = new URL(u);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

async function getBeritaKalsel() {
  const curated = [
    {
      judul: "BPBD & Masyarakat Kalimantan Selatan Siagakan Posko Banjir dan Rute Evakuasi Aman di 13 Kabupaten/Kota",
      sumber: "BPBD Prov. Kalsel",
      tanggal: "Buletin Terbaru · WITA",
      kategori: "Banjir",
      ringkasan: "Sinergi BPBD Provinsi, relawan BPK, dan masyarakat memperbarui peta genangan serta rute alternatif bebas banjir di koridor Banjarmasin–Martapura.",
      link: "/live",
    },
    {
      judul: "Satgas Karhutla Kalsel Lakukan Pembasahan Lahan Gambut di Sekitar Liang Anggang Banjarbaru",
      sumber: "Antara Kalsel",
      tanggal: "Buletin Siaga · WITA",
      kategori: "Karhutla",
      ringkasan: "Tim darat dan pompa tekanan tinggi dikerahkan mencegah sebaran asap menuju jalur penerbangan Bandara Syamsudin Noor.",
      link: "/live",
    },
    {
      judul: "BMKG Syamsudin Noor Rilis Peringatan Dini Hujan Lebat & Pasang Maksimum di Pesisir Kalsel",
      sumber: "BMKG Kalsel",
      tanggal: "Peringatan Dini · WITA",
      kategori: "Banjir",
      ringkasan: "Warga bantaran Sungai Barito, Martapura, dan pesisir Tanah Laut diimbau memantau TMA sungai serta menyiapkan Tas Siaga Darurat.",
      link: "/edukasi",
    },
    {
      judul: "Pembersihan Material Longsor Lereng Meratus Hantakan Capai 85%, Arus Lalu Lintas Dibuka Bergantian",
      sumber: "Banjarmasin Post",
      tanggal: "Update Lapangan · WITA",
      kategori: "Tanah Longsor",
      ringkasan: "Alat berat Dinas PUPR dan relawan BPBD Hulu Sungai Tengah menormalisasi bahu jalan serta memasang rambu peringatan siaga.",
      link: "/live",
    },
  ];

  const q = encodeURIComponent('(banjir OR karhutla OR longsor OR "puting beliung") "Kalimantan Selatan"');
  const xml = await cachedFetch(
    "berita-kalsel.xml",
    10 * 60_000,
    `https://news.google.com/rss/search?q=${q}&hl=id&gl=ID&ceid=ID:id`
  );

  const rssItems = [];
  if (xml) {
    const itemMatches = xml.match(/<item>[\s\S]*?<\/item>/g) || [];
    for (const block of itemMatches.slice(0, 14)) {
      const pick = (tag) => {
        const m = block.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, "i"));
        return m ? decodeXmlEntities(m[1].trim()) : "";
      };
      const judul = pick("title");
      const link = pick("link");
      const pubDate = pick("pubDate");
      const sumber = pick("source") || "Berita Kalsel";
      if (judul && isSafeHttpUrl(link)) {
        const dt = pubDate ? new Date(pubDate) : new Date();
        const tgl = isNaN(dt)
          ? pubDate
          : dt.toLocaleString("id-ID", {
              timeZone: "Asia/Makassar",
              day: "2-digit",
              month: "short",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            }) + " WITA";
        rssItems.push({
          judul,
          sumber,
          tanggal: tgl,
          kategori: detectCategory(judul),
          ringkasan: `Laporan berita kebencanaan wilayah Kalimantan Selatan bersumber dari ${sumber}.`,
          link,
          external: true,
        });
      }
    }
  }

  return {
    source: rssItems.length ? "Google News RSS Kalsel + Buletin BPBD" : "Buletin BPBD Kalsel",
    items: [...curated, ...rssItems],
  };
}

const PAGE_ROUTES = {
  "/": "index.html",
  "/index.html": "index.html",
  "/live": "live.html",
  "/tv": "tv.html",
  "/lapor": "lapor.html",
  "/evakuasi": "evakuasi.html",
  "/titik-evakuasi": "evakuasi.html",
  "/edukasi": "edukasi.html",
  "/panduan": "edukasi.html",
  "/kontak": "kontak.html",
  "/statistik": "statistik.html",
  "/berita": "berita.html",
  "/masuk": "login.html",
  "/login": "login.html",
  "/daftar": "login.html",
  "/akun": "pengguna.html",
  "/pengguna": "pengguna.html",
  "/pegawai": "pegawai.html",
  "/admin": "admin.html",
};

function handleUpdateSungai(sungaiId, b, actor) {
  const idx = (DB.sungai || []).findIndex((s) => s.id === sungaiId);
  if (idx === -1) return { status: 404, body: { error: "Pos TMA sungai tidak ditemukan." } };
  const s = DB.sungai[idx];
  const nextCm = b.tinggiCm !== undefined ? Math.min(600, Math.max(10, Math.round(Number(b.tinggiCm)))) : s.tinggiCm;
  if (!Number.isFinite(nextCm)) return { status: 400, body: { error: "Nilai TMA (cm) tidak valid." } };
  const autoStatus =
    nextCm >= s.awasCm ? "awas" : nextCm >= s.siagaCm ? "siaga" : nextCm >= s.normalCm + 30 ? "waspada" : "normal";
  const nextStatus = ["normal", "waspada", "siaga", "awas"].includes(b.status) ? b.status : autoStatus;
  const diff = nextCm - s.tinggiCm;
  const autoTren = diff > 0 ? `+${diff} cm/update ↑` : diff < 0 ? `${diff} cm/update ↓` : "0 cm/jam →";
  const nextTren = b.tren && String(b.tren).trim() ? String(b.tren).trim().slice(0, 30) : autoTren;
  const hist = Array.isArray(s.riwayat) ? [...s.riwayat] : [s.tinggiCm];
  if (nextCm !== hist[hist.length - 1]) {
    hist.push(nextCm);
    while (hist.length > 7) hist.shift();
  }
  Object.assign(s, { tinggiCm: nextCm, status: nextStatus, tren: nextTren, riwayat: hist, updated_by: actor.nama, updated_at: nowWitaString() });
  addAudit(actor, "Update TMA Sungai", s.nama, `${nextCm} cm (${nextStatus.toUpperCase()})`);
  saveDb(DB);
  return { status: 200, body: { ok: true, item: s } };
}

export async function handleRequest(req, res) {
  try {
    const urlObj = new URL(req.url || "/", "http://localhost");
    const pathname = urlObj.pathname.replace(/\/+$/, "") || "/";
    const method = req.method || "GET";
    const ip = getClientIp(req);

    // ---------------- HEALTH CHECK & PUBLIC API ----------------
    if (pathname === "/healthz" && method === "GET") return sendJson(res, 200, { ok: true, service: "siaga-kita" });
    if (pathname === "/api/data" && method === "GET") return sendJson(res, 200, buildPublicData());
    if (pathname === "/api/statistik" && method === "GET") return sendJson(res, 200, buildStatistik());
    if (pathname === "/api/bmkg" && method === "GET") return sendJson(res, 200, await getBmkgData());
    if (pathname === "/api/cuaca" && method === "GET") return sendJson(res, 200, await getCuacaKalsel());
    if (pathname === "/api/berita" && method === "GET") return sendJson(res, 200, await getBeritaKalsel());

    if (pathname === "/api/laporan/cek" && method === "GET") {
      const kode = (urlObj.searchParams.get("kode") || "").trim().toUpperCase();
      if (!kode) return sendJson(res, 400, { error: "Masukkan kode laporan, contoh: SK-2026-0295" });
      const found = DB.laporan.find((l) => l.kode.toUpperCase() === kode);
      if (!found) return sendJson(res, 404, { error: `Kode laporan "${kode}" tidak ditemukan.` });
      const j = DB.jenis.find((x) => x.id === found.jenis_id);
      return sendJson(res, 200, {
        kode: found.kode,
        jenis: j ? `${j.ikon} ${j.nama}` : "Bencana",
        kabupaten: found.kabupaten,
        lokasi: found.lokasi,
        status: found.status,
        catatan: found.catatan || "Laporan telah masuk ke antrean verifikasi Pusdalops BPBD Kalsel.",
        created_at: found.created_at,
        pelapor: found.nama.slice(0, 2) + "***",
      });
    }

    if (pathname === "/api/laporan" && method === "POST") {
      if (!checkRateLimit(`laporan:${ip}`, 12, 10 * 60_000)) {
        return sendJson(res, 429, { error: "Terlalu banyak pengiriman laporan. Coba lagi beberapa menit lagi." });
      }
      const body = await readJsonBody(req, 12 * 1024 * 1024);
      const nama = String(body.nama || "").trim().slice(0, 80);
      const telp = String(body.telp || "").trim().slice(0, 20);
      const jenis_id = Number(body.jenis_id || 0);
      const kabupaten = String(body.kabupaten || "").trim();
      const lokasi = String(body.lokasi || "").trim().slice(0, 150);
      const deskripsi = String(body.deskripsi || "").trim().slice(0, 1500);
      const lat = Number(body.lat);
      const lng = Number(body.lng);

      if (!nama || !/^[0-9+\- ]{6,20}$/.test(telp) || !deskripsi) {
        return sendJson(res, 400, { error: "Lengkapi nama, nomor HP valid, dan deskripsi kejadian." });
      }
      if (!DB.jenis.some((j) => j.id === jenis_id)) {
        return sendJson(res, 400, { error: "Jenis bencana tidak valid." });
      }
      if (kabupaten && !VALID_KAB.has(kabupaten)) {
        return sendJson(res, 400, { error: "Kabupaten/Kota tidak valid untuk Kalimantan Selatan." });
      }
      if (!isValidCoord(lat, lng)) {
        return sendJson(res, 400, { error: "Tandai titik lokasi koordinat yang valid pada peta." });
      }

      let savedFile = "";
      if (body.buktiBase64 && body.buktiMime) {
        const extMap = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "video/mp4": "mp4" };
        const ext = extMap[body.buktiMime];
        if (!ext) return sendJson(res, 400, { error: "Format bukti harus JPG, PNG, WEBP, atau MP4." });
        const cleanB64 = String(body.buktiBase64).replace(/^data:[^;]+;base64,/, "");
        const buf = Buffer.from(cleanB64, "base64");
        if (buf.length === 0 || buf.length > 8 * 1024 * 1024) {
          return sendJson(res, 400, { error: "Ukuran berkas bukti tidak valid (maksimal 8 MB)." });
        }
        if (!validateMagicBytes(buf, body.buktiMime)) {
          return sendJson(res, 400, { error: "Isi berkas bukti tidak sesuai dengan format gambar/video." });
        }
        const fname = `${crypto.randomBytes(12).toString("hex")}.${ext}`;
        fs.writeFileSync(path.join(UPLOADS_DIR, fname), buf);
        savedFile = `/uploads/${fname}`;
      }

      const sessionUser = getSessionUser(req);
      const id = DB.meta.nextLaporanId++;
      const yr = new Date().getFullYear();
      const kode = `SK-${yr}-${String(294 + id).padStart(4, "0")}`;
      const record = {
        id,
        kode,
        user_id: sessionUser ? sessionUser.id : null,
        nama,
        telp,
        jenis_id,
        lokasi,
        kabupaten: kabupaten || "Banjarmasin",
        lat,
        lng,
        deskripsi,
        bukti: savedFile,
        status: "menunggu",
        catatan: "",
        created_at: nowWitaString(),
      };
      DB.laporan.unshift(record);
      if (sessionUser) addAudit(sessionUser, "Kirim Laporan", kode, `${kabupaten || "Banjarmasin"} — ${lokasi}`);
      saveDb(DB);

      return sendJson(res, 201, {
        ok: true,
        kode,
        message: "Laporan berhasil dikirim dan berstatus menunggu verifikasi BPBD Kalsel.",
        laporan: record,
      });
    }

    if (pathname === "/api/evakuasi/lapor" && method === "POST") {
      if (!checkRateLimit(`evak:${ip}`, 10, 10 * 60_000)) {
        return sendJson(res, 429, { error: "Terlalu banyak permintaan. Coba lagi nanti." });
      }
      const body = await readJsonBody(req, 64 * 1024);
      const nama = String(body.nama || "").trim().slice(0, 120);
      const kabupaten = String(body.kabupaten || "").trim();
      const alamat = String(body.alamat || "").trim().slice(0, 180);
      const lat = Number(body.lat);
      const lng = Number(body.lng);
      const rawKap = Number(body.kapasitas);
      const kapasitas = Number.isFinite(rawKap) ? Math.min(50000, Math.max(10, Math.round(rawKap))) : 50;
      const kontak = String(body.kontak || "").trim().slice(0, 30);

      if (!nama || !VALID_KAB.has(kabupaten) || !isValidCoord(lat, lng)) {
        return sendJson(res, 400, { error: "Lengkapi nama posko, kabupaten valid, dan titik peta." });
      }
      const item = {
        id: DB.meta.nextEvakuasiId++,
        nama,
        kategori: "Pengungsian Mandiri",
        kabupaten,
        alamat,
        lat,
        lng,
        kapasitas,
        terisi: 0,
        fasilitas: ["Laporan Warga", "Menunggu Verifikasi BPBD"],
        status: "menunggu",
        kontak: kontak || "112",
      };
      DB.evakuasi.push(item);
      saveDb(DB);
      return sendJson(res, 201, {
        ok: true,
        message: "Usulan posko mandiri diterima dan menunggu verifikasi Admin BPBD sebelum tampil publik.",
        evakuasi: item,
      });
    }

    // ---------------- MULTI-LEVEL AUTH API ----------------
    if ((pathname === "/api/auth/login" || pathname === "/api/admin/login") && method === "POST") {
      if (!checkRateLimit(`login:${ip}`, 12, 15 * 60_000)) {
        return sendJson(res, 429, { error: "Terlalu banyak percobaan login. Tunggu 15 menit." });
      }
      if (!checkSameOrigin(req)) return sendJson(res, 403, { error: "Origin permintaan tidak diizinkan." });
      const body = await readJsonBody(req, 16 * 1024);
      const uname = String(body.username || "").trim().toLowerCase();
      const pass = String(body.password || "");
      const found = DB.users.find((u) => u.username.toLowerCase() === uname);
      if (!found || !verifyPassword(pass, found.password_hash)) {
        return sendJson(res, 401, { error: "Username atau password salah." });
      }
      if (!found.aktif) {
        return sendJson(res, 403, { error: "Akun Anda dinonaktifkan oleh Administrator. Hubungi Pusdalops BPBD." });
      }
      const cookie = createSessionCookie(req, found);
      addAudit(found, "Login", found.username, `Masuk sebagai ${found.role}`);
      saveDb(DB);
      return sendJson(
        res,
        200,
        { ok: true, user: publicUserView(found), username: found.username, redirect: roleHome(found.role) },
        { "Set-Cookie": cookie }
      );
    }

    if (pathname === "/api/auth/register" && method === "POST") {
      if (!checkRateLimit(`reg:${ip}`, 8, 15 * 60_000)) {
        return sendJson(res, 429, { error: "Terlalu banyak pendaftaran. Coba lagi 15 menit lagi." });
      }
      if (!checkSameOrigin(req)) return sendJson(res, 403, { error: "Origin permintaan tidak diizinkan." });
      const body = await readJsonBody(req, 16 * 1024);
      const username = String(body.username || "").trim().toLowerCase();
      const password = String(body.password || "");
      const nama = String(body.nama || "").trim().slice(0, 80);
      const kabupaten = String(body.kabupaten || "").trim();
      const telp = String(body.telp || "").trim().slice(0, 20);

      if (!/^[a-z0-9_]{3,24}$/.test(username)) {
        return sendJson(res, 400, { error: "Username harus 3–24 karakter (huruf kecil, angka, atau garis bawah)." });
      }
      if (password.length < 6 || password.length > 72) {
        return sendJson(res, 400, { error: "Password minimal 6 karakter." });
      }
      if (nama.length < 2) return sendJson(res, 400, { error: "Nama lengkap minimal 2 karakter." });
      if (!VALID_KAB.has(kabupaten)) return sendJson(res, 400, { error: "Pilih Kabupaten/Kota Kalsel yang valid." });
      if (!/^[0-9+\- ]{6,20}$/.test(telp)) return sendJson(res, 400, { error: "Masukkan nomor HP/WhatsApp yang valid." });
      if (DB.users.some((u) => u.username.toLowerCase() === username)) {
        return sendJson(res, 409, { error: "Username sudah terdaftar. Gunakan username lain." });
      }

      const newUser = {
        id: DB.meta.nextUserId++,
        username,
        password_hash: hashPassword(password),
        nama,
        role: "pengguna", // Strictly enforced: self-registration can NEVER elevate role
        unit: "Masyarakat",
        kabupaten,
        telp,
        aktif: 1,
        saved_evakuasi: [],
        created_at: nowWitaString(),
      };
      DB.users.push(newUser);
      addAudit(newUser, "Registrasi Pengguna", newUser.username, `Domisili ${kabupaten}`);
      saveDb(DB);
      const cookie = createSessionCookie(req, newUser);
      return sendJson(
        res,
        201,
        { ok: true, user: publicUserView(newUser), redirect: "/akun" },
        { "Set-Cookie": cookie }
      );
    }

    if ((pathname === "/api/auth/logout" || pathname === "/api/admin/logout") && method === "POST") {
      if (!checkSameOrigin(req)) return sendJson(res, 403, { error: "Origin permintaan tidak diizinkan." });
      const cookies = parseCookies(req);
      if (cookies.sk_session) SESSIONS.delete(cookies.sk_session);
      if (cookies.sk_admin) SESSIONS.delete(cookies.sk_admin);
      return sendJson(
        res,
        200,
        { ok: true },
        {
          "Set-Cookie": [
            "sk_session=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0",
            "sk_admin=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0",
          ],
        }
      );
    }

    if ((pathname === "/api/auth/me" || pathname === "/api/admin/me") && method === "GET") {
      const u = getSessionUser(req);
      return sendJson(res, 200, {
        authenticated: !!u,
        isAdmin: u?.role === "admin",
        user: u ? publicUserView(u) : null,
        username: u ? u.username : null,
      });
    }

    // ---------------- LEVEL 1: PENGGUNA API (pengguna / pegawai / admin) ----------------
    if (pathname.startsWith("/api/pengguna/")) {
      const user = requireRole(req, res, ["pengguna", "pegawai", "admin"]);
      if (!user) return;
      if (method !== "GET" && !checkSameOrigin(req)) {
        return sendJson(res, 403, { error: "Origin permintaan tidak diizinkan." });
      }

      if (pathname === "/api/pengguna/dashboard" && method === "GET") {
        const jenisById = Object.fromEntries(DB.jenis.map((j) => [j.id, j]));
        const myLaporan = DB.laporan
          .filter((l) => l.user_id === user.id)
          .map((l) => ({
            ...l,
            nama_jenis: jenisById[l.jenis_id]?.nama || "Bencana",
            ikon: jenisById[l.jenis_id]?.ikon || "⚠️",
          }));
        const allBencana = buildPublicData().bencana;
        const localBencana = allBencana.filter((b) => b.kabupaten === user.kabupaten);
        const allSungai = DB.sungai || DEFAULT_SUNGAI;
        const localSungai = allSungai.filter((s) => s.kabupaten === user.kabupaten);
        const evakPublik = DB.evakuasi.filter((e) => e.status !== "menunggu");
        const savedSet = new Set(user.saved_evakuasi || []);
        const savedEvakuasi = evakPublik.filter((e) => savedSet.has(e.id));
        return sendJson(res, 200, {
          user: publicUserView(user),
          myLaporan,
          localBencana: localBencana.length ? localBencana : allBencana.slice(0, 4),
          isExactLocalBencana: localBencana.length > 0,
          localSungai: localSungai.length ? localSungai : allSungai,
          savedEvakuasi,
          allEvakuasi: evakPublik,
          kabupaten: KABUPATEN_KALSEL,
        });
      }

      if (pathname === "/api/pengguna/profil" && method === "PUT") {
        const b = await readJsonBody(req, 16 * 1024);
        const nama = String(b.nama || "").trim().slice(0, 80);
        const kabupaten = String(b.kabupaten || "").trim();
        const telp = String(b.telp || "").trim().slice(0, 20);
        if (nama.length < 2) return sendJson(res, 400, { error: "Nama minimal 2 karakter." });
        if (!VALID_KAB.has(kabupaten)) return sendJson(res, 400, { error: "Kabupaten/Kota tidak valid." });
        if (!/^[0-9+\- ]{6,20}$/.test(telp)) return sendJson(res, 400, { error: "Nomor HP tidak valid." });
        user.nama = nama;
        user.kabupaten = kabupaten;
        user.telp = telp;
        addAudit(user, "Update Profil", user.username, `Domisili ${kabupaten}`);
        saveDb(DB);
        return sendJson(res, 200, { ok: true, user: publicUserView(user) });
      }

      if (pathname === "/api/pengguna/bookmark" && method === "POST") {
        const b = await readJsonBody(req, 8 * 1024);
        const eid = Number(b.evakuasiId);
        if (!DB.evakuasi.some((e) => e.id === eid)) {
          return sendJson(res, 404, { error: "Posko evakuasi tidak ditemukan." });
        }
        if (!Array.isArray(user.saved_evakuasi)) user.saved_evakuasi = [];
        const i = user.saved_evakuasi.indexOf(eid);
        let saved = false;
        if (i >= 0) {
          user.saved_evakuasi.splice(i, 1);
        } else if (user.saved_evakuasi.length < 20) {
          user.saved_evakuasi.push(eid);
          saved = true;
        }
        saveDb(DB);
        return sendJson(res, 200, { ok: true, saved, saved_evakuasi: user.saved_evakuasi });
      }

      const ulm = pathname.match(/^\/api\/pengguna\/laporan\/(\d+)$/);
      if (ulm && method === "DELETE") {
        const id = Number(ulm[1]);
        const idx = DB.laporan.findIndex((x) => x.id === id);
        if (idx === -1) return sendJson(res, 404, { error: "Laporan tidak ditemukan." });
        const lap = DB.laporan[idx];
        if (lap.user_id !== user.id) {
          return sendJson(res, 403, { error: "Anda hanya dapat membatalkan laporan milik sendiri." });
        }
        if (lap.status !== "menunggu") {
          return sendJson(res, 409, { error: "Laporan yang sudah diverifikasi/diproses petugas tidak dapat dibatalkan." });
        }
        if (lap.bukti && lap.bukti.startsWith("/uploads/")) {
          const fp = path.join(UPLOADS_DIR, path.basename(lap.bukti));
          if (fs.existsSync(fp)) fs.unlinkSync(fp);
        }
        DB.laporan.splice(idx, 1);
        addAudit(user, "Batalkan Laporan Sendiri", lap.kode, lap.lokasi);
        saveDb(DB);
        return sendJson(res, 200, { ok: true });
      }
    }

    // ---------------- LEVEL 2: PEGAWAI API (pegawai / admin — NO destructive deletes) ----------------
    if (pathname.startsWith("/api/pegawai/")) {
      const user = requireRole(req, res, ["pegawai", "admin"]);
      if (!user) return;
      if (method !== "GET" && !checkSameOrigin(req)) {
        return sendJson(res, 403, { error: "Origin permintaan tidak diizinkan." });
      }

      if (pathname === "/api/pegawai/overview" && method === "GET") {
        const jenisById = Object.fromEntries(DB.jenis.map((j) => [j.id, j]));
        return sendJson(res, 200, {
          user: publicUserView(user),
          kpi: buildPublicData().kpi,
          jenis: DB.jenis,
          bencana: DB.bencana.map((b) => ({
            ...b,
            nama_jenis: jenisById[b.jenis_id]?.nama || "-",
            ikon: jenisById[b.jenis_id]?.ikon || "⚠️",
          })),
          laporan: DB.laporan.map((l) => ({
            ...l,
            nama_jenis: jenisById[l.jenis_id]?.nama || "-",
            ikon: jenisById[l.jenis_id]?.ikon || "⚠️",
          })),
          evakuasi: DB.evakuasi,
          sungai: DB.sungai || DEFAULT_SUNGAI,
          kabupaten: KABUPATEN_KALSEL,
        });
      }

      const plm = pathname.match(/^\/api\/pegawai\/laporan\/(\d+)$/);
      if (plm && method === "PUT") {
        const id = Number(plm[1]);
        const idx = DB.laporan.findIndex((x) => x.id === id);
        if (idx === -1) return sendJson(res, 404, { error: "Laporan tidak ditemukan." });
        const b = await readJsonBody(req);
        if (["menunggu", "diverifikasi", "ditindaklanjuti", "selesai"].includes(b.status)) {
          DB.laporan[idx].status = b.status;
        }
        if (b.catatan !== undefined) DB.laporan[idx].catatan = String(b.catatan).trim().slice(0, 600);
        DB.laporan[idx].updated_by = user.nama;
        DB.laporan[idx].updated_at = nowWitaString();
        addAudit(user, "Verifikasi Laporan", DB.laporan[idx].kode, `Status → ${DB.laporan[idx].status}`);
        saveDb(DB);
        return sendJson(res, 200, { ok: true, item: DB.laporan[idx] });
      }

      const psm = pathname.match(/^\/api\/pegawai\/sungai\/(\d+)$/);
      if (psm && method === "PUT") {
        const b = await readJsonBody(req);
        const out = handleUpdateSungai(Number(psm[1]), b, user);
        return sendJson(res, out.status, out.body);
      }

      const pem = pathname.match(/^\/api\/pegawai\/evakuasi\/(\d+)$/);
      if (pem && method === "PUT") {
        const id = Number(pem[1]);
        const idx = DB.evakuasi.findIndex((x) => x.id === id);
        if (idx === -1) return sendJson(res, 404, { error: "Posko evakuasi tidak ditemukan." });
        const b = await readJsonBody(req);
        const kap = b.kapasitas !== undefined ? Number(b.kapasitas) : DB.evakuasi[idx].kapasitas;
        const ter = b.terisi !== undefined ? Number(b.terisi) : DB.evakuasi[idx].terisi;
        Object.assign(DB.evakuasi[idx], {
          kapasitas: Number.isFinite(kap) ? Math.min(50000, Math.max(10, Math.round(kap))) : DB.evakuasi[idx].kapasitas,
          terisi: Number.isFinite(ter) ? Math.min(50000, Math.max(0, Math.round(ter))) : DB.evakuasi[idx].terisi,
          status: ["buka", "penuh", "tutup", "menunggu"].includes(b.status) ? b.status : DB.evakuasi[idx].status,
        });
        addAudit(user, "Update Posko Evakuasi", DB.evakuasi[idx].nama, `${DB.evakuasi[idx].terisi}/${DB.evakuasi[idx].kapasitas} (${DB.evakuasi[idx].status})`);
        saveDb(DB);
        return sendJson(res, 200, { ok: true, item: DB.evakuasi[idx] });
      }

      if (pathname === "/api/pegawai/bencana" && method === "POST") {
        const b = await readJsonBody(req);
        const lat = Number(b.lat), lng = Number(b.lng), rad = Number(b.radius_km);
        if (!b.judul || !isValidCoord(lat, lng)) {
          return sendJson(res, 400, { error: "Judul dan koordinat peta valid wajib diisi." });
        }
        const item = {
          id: DB.meta.nextBencanaId++,
          jenis_id: DB.jenis.some((j) => j.id === Number(b.jenis_id)) ? Number(b.jenis_id) : 1,
          judul: String(b.judul).trim().slice(0, 150),
          lokasi: String(b.lokasi || "").trim().slice(0, 150),
          kabupaten: VALID_KAB.has(b.kabupaten) ? b.kabupaten : "Banjarmasin",
          lat,
          lng,
          radius_km: Number.isFinite(rad) ? Math.min(100, Math.max(0.1, rad)) : 2,
          tingkat: ["waspada", "siaga", "awas"].includes(b.tingkat) ? b.tingkat : "waspada",
          deskripsi: String(b.deskripsi || "").trim().slice(0, 1500),
          aktif: 1,
          created_at: nowWitaString(),
        };
        DB.bencana.unshift(item);
        addAudit(user, "Tambah Titik Lapangan", item.judul, `${item.kabupaten} (${item.tingkat})`);
        saveDb(DB);
        return sendJson(res, 201, { ok: true, item });
      }

      const pbm = pathname.match(/^\/api\/pegawai\/bencana\/(\d+)$/);
      if (pbm && method === "PUT") {
        const id = Number(pbm[1]);
        const idx = DB.bencana.findIndex((x) => x.id === id);
        if (idx === -1) return sendJson(res, 404, { error: "Data bencana tidak ditemukan." });
        const b = await readJsonBody(req);
        if (b.toggleAktif) {
          DB.bencana[idx].aktif = DB.bencana[idx].aktif ? 0 : 1;
        } else {
          const rad = b.radius_km !== undefined ? Number(b.radius_km) : DB.bencana[idx].radius_km;
          const nLat = b.lat !== undefined ? Number(b.lat) : DB.bencana[idx].lat;
          const nLng = b.lng !== undefined ? Number(b.lng) : DB.bencana[idx].lng;
          if (!isValidCoord(nLat, nLng)) return sendJson(res, 400, { error: "Koordinat tidak valid." });
          Object.assign(DB.bencana[idx], {
            jenis_id: DB.jenis.some((j) => j.id === Number(b.jenis_id)) ? Number(b.jenis_id) : DB.bencana[idx].jenis_id,
            judul: b.judul ? String(b.judul).trim().slice(0, 150) : DB.bencana[idx].judul,
            lokasi: b.lokasi !== undefined ? String(b.lokasi).trim().slice(0, 150) : DB.bencana[idx].lokasi,
            kabupaten: VALID_KAB.has(b.kabupaten) ? b.kabupaten : DB.bencana[idx].kabupaten,
            lat: nLat,
            lng: nLng,
            radius_km: Number.isFinite(rad) ? Math.min(100, Math.max(0.1, rad)) : DB.bencana[idx].radius_km,
            tingkat: ["waspada", "siaga", "awas"].includes(b.tingkat) ? b.tingkat : DB.bencana[idx].tingkat,
            deskripsi: b.deskripsi !== undefined ? String(b.deskripsi).trim().slice(0, 1500) : DB.bencana[idx].deskripsi,
          });
        }
        addAudit(user, "Update Titik Lapangan", DB.bencana[idx].judul, DB.bencana[idx].aktif ? "Aktif" : "Nonaktif");
        saveDb(DB);
        return sendJson(res, 200, { ok: true, item: DB.bencana[idx] });
      }

      if (method === "DELETE") {
        return sendJson(res, 403, { error: "Penghapusan permanen data hanya diizinkan untuk level Administrator." });
      }
    }

    // ---------------- LEVEL 3: ADMIN CRUD, USER MANAGEMENT & AUDIT API ----------------
    if (pathname.startsWith("/api/admin/")) {
      const adminUser = requireRole(req, res, ["admin"]);
      if (!adminUser) return;
      if (method !== "GET" && !checkSameOrigin(req)) {
        return sendJson(res, 403, { error: "Origin permintaan tidak diizinkan." });
      }

      if (pathname === "/api/admin/overview" && method === "GET") {
        const jenisById = Object.fromEntries(DB.jenis.map((j) => [j.id, j]));
        const lapCounts = {};
        for (const l of DB.laporan) {
          if (l.user_id) lapCounts[l.user_id] = (lapCounts[l.user_id] || 0) + 1;
        }
        return sendJson(res, 200, {
          user: publicUserView(adminUser),
          kpi: buildPublicData().kpi,
          jenis: DB.jenis,
          bencana: DB.bencana.map((b) => ({
            ...b,
            nama_jenis: jenisById[b.jenis_id]?.nama || "-",
            ikon: jenisById[b.jenis_id]?.ikon || "⚠️",
          })),
          laporan: DB.laporan.map((l) => ({
            ...l,
            nama_jenis: jenisById[l.jenis_id]?.nama || "-",
            ikon: jenisById[l.jenis_id]?.ikon || "⚠️",
          })),
          evakuasi: DB.evakuasi,
          sungai: DB.sungai || DEFAULT_SUNGAI,
          kabupaten: KABUPATEN_KALSEL,
          users: DB.users.map((u) => ({ ...publicUserView(u), laporanCount: lapCounts[u.id] || 0 })),
          auditLogs: (DB.auditLogs || []).slice(0, 60),
        });
      }

      // Admin TMA Sungai Update
      const asm = pathname.match(/^\/api\/admin\/sungai\/(\d+)$/);
      if (asm && method === "PUT") {
        const b = await readJsonBody(req);
        const out = handleUpdateSungai(Number(asm[1]), b, adminUser);
        return sendJson(res, out.status, out.body);
      }

      // Admin Multi-Level User Management
      if (pathname === "/api/admin/users" && method === "GET") {
        const lapCounts = {};
        for (const l of DB.laporan) {
          if (l.user_id) lapCounts[l.user_id] = (lapCounts[l.user_id] || 0) + 1;
        }
        return sendJson(res, 200, {
          users: DB.users.map((u) => ({ ...publicUserView(u), laporanCount: lapCounts[u.id] || 0 })),
        });
      }

      if (pathname === "/api/admin/users" && method === "POST") {
        const b = await readJsonBody(req, 16 * 1024);
        const username = String(b.username || "").trim().toLowerCase();
        const password = String(b.password || "");
        const nama = String(b.nama || "").trim().slice(0, 80);
        const role = VALID_ROLES.has(b.role) ? b.role : "pegawai";
        const unit = String(b.unit || (role === "pengguna" ? "Masyarakat" : "BPBD Kalsel")).trim().slice(0, 80);
        const kabupaten = VALID_KAB.has(b.kabupaten) ? b.kabupaten : "Banjarmasin";
        const telp = String(b.telp || "").trim().slice(0, 20);
        if (!/^[a-z0-9_]{3,24}$/.test(username)) {
          return sendJson(res, 400, { error: "Username harus 3–24 karakter (huruf kecil, angka, _)." });
        }
        if (password.length < 6 || password.length > 72) {
          return sendJson(res, 400, { error: "Password minimal 6 karakter." });
        }
        if (nama.length < 2) return sendJson(res, 400, { error: "Nama lengkap wajib diisi." });
        if (DB.users.some((u) => u.username.toLowerCase() === username)) {
          return sendJson(res, 409, { error: "Username sudah digunakan." });
        }
        const item = {
          id: DB.meta.nextUserId++,
          username,
          password_hash: hashPassword(password),
          nama,
          role,
          unit,
          kabupaten,
          telp,
          aktif: 1,
          saved_evakuasi: [],
          created_at: nowWitaString(),
        };
        DB.users.push(item);
        addAudit(adminUser, "Tambah Akun", item.username, `Role: ${item.role} · ${item.unit}`);
        saveDb(DB);
        return sendJson(res, 201, { ok: true, user: publicUserView(item) });
      }

      const um = pathname.match(/^\/api\/admin\/users\/(\d+)$/);
      if (um) {
        const id = Number(um[1]);
        const idx = DB.users.findIndex((u) => u.id === id);
        if (idx === -1) return sendJson(res, 404, { error: "Akun tidak ditemukan." });
        const target = DB.users[idx];
        const activeAdmins = DB.users.filter((u) => u.role === "admin" && u.aktif).length;

        if (method === "DELETE") {
          if (target.id === adminUser.id) {
            return sendJson(res, 409, { error: "Anda tidak dapat menghapus akun Anda sendiri." });
          }
          if (target.role === "admin" && target.aktif && activeAdmins <= 1) {
            return sendJson(res, 409, { error: "Tidak dapat menghapus satu-satunya Administrator aktif." });
          }
          DB.users.splice(idx, 1);
          invalidateUserSessions(id);
          addAudit(adminUser, "Hapus Akun", target.username, `Role sebelumnya: ${target.role}`);
          saveDb(DB);
          return sendJson(res, 200, { ok: true });
        }

        if (method === "PUT") {
          const b = await readJsonBody(req, 16 * 1024);
          const nextRole = VALID_ROLES.has(b.role) ? b.role : target.role;
          const nextAktif = b.aktif !== undefined ? (b.aktif ? 1 : 0) : target.aktif;
          if (target.id === adminUser.id && (nextRole !== "admin" || !nextAktif)) {
            return sendJson(res, 409, { error: "Anda tidak dapat menurunkan level atau menonaktifkan akun sendiri." });
          }
          if (target.role === "admin" && target.aktif && (nextRole !== "admin" || !nextAktif) && activeAdmins <= 1) {
            return sendJson(res, 409, { error: "Minimal harus ada 1 akun Administrator aktif." });
          }
          target.role = nextRole;
          target.aktif = nextAktif;
          if (b.nama && String(b.nama).trim().length >= 2) target.nama = String(b.nama).trim().slice(0, 80);
          if (b.unit !== undefined) target.unit = String(b.unit).trim().slice(0, 80);
          if (VALID_KAB.has(b.kabupaten)) target.kabupaten = b.kabupaten;
          let passwordChanged = false;
          if (b.password !== undefined && String(b.password).length > 0) {
            const np = String(b.password);
            if (np.length < 6 || np.length > 72) {
              return sendJson(res, 400, { error: "Password baru harus 6–72 karakter." });
            }
            target.password_hash = hashPassword(np);
            passwordChanged = true;
          }
          if (!nextAktif || passwordChanged) invalidateUserSessions(id);
          addAudit(adminUser, "Ubah Akun", target.username, `Role: ${target.role}, Status: ${target.aktif ? "Aktif" : "Nonaktif"}`);
          saveDb(DB);
          return sendJson(res, 200, { ok: true, user: publicUserView(target) });
        }
      }

      // Admin CRUD Bencana
      if (pathname === "/api/admin/bencana" && method === "POST") {
        const b = await readJsonBody(req);
        const lat = Number(b.lat), lng = Number(b.lng);
        const rad = Number(b.radius_km);
        if (!b.judul || !isValidCoord(lat, lng)) {
          return sendJson(res, 400, { error: "Judul dan koordinat peta valid wajib diisi." });
        }
        const item = {
          id: DB.meta.nextBencanaId++,
          jenis_id: DB.jenis.some((j) => j.id === Number(b.jenis_id)) ? Number(b.jenis_id) : 1,
          judul: String(b.judul).trim().slice(0, 150),
          lokasi: String(b.lokasi || "").trim().slice(0, 150),
          kabupaten: VALID_KAB.has(b.kabupaten) ? b.kabupaten : "Banjarmasin",
          lat,
          lng,
          radius_km: Number.isFinite(rad) ? Math.min(100, Math.max(0.1, rad)) : 2,
          tingkat: ["waspada", "siaga", "awas"].includes(b.tingkat) ? b.tingkat : "waspada",
          deskripsi: String(b.deskripsi || "").trim().slice(0, 1500),
          aktif: 1,
          created_at: nowWitaString(),
        };
        DB.bencana.unshift(item);
        addAudit(adminUser, "Tambah Titik Bencana", item.judul, item.kabupaten);
        saveDb(DB);
        return sendJson(res, 201, { ok: true, item });
      }

      const bm = pathname.match(/^\/api\/admin\/bencana\/(\d+)$/);
      if (bm) {
        const id = Number(bm[1]);
        const idx = DB.bencana.findIndex((x) => x.id === id);
        if (idx === -1) return sendJson(res, 404, { error: "Data bencana tidak ditemukan." });
        if (method === "DELETE") {
          const removed = DB.bencana.splice(idx, 1)[0];
          addAudit(adminUser, "Hapus Titik Bencana", removed?.judul || `#${id}`, "");
          saveDb(DB);
          return sendJson(res, 200, { ok: true });
        }
        if (method === "PUT") {
          const b = await readJsonBody(req);
          if (b.toggleAktif) {
            DB.bencana[idx].aktif = DB.bencana[idx].aktif ? 0 : 1;
          } else {
            const rad = b.radius_km !== undefined ? Number(b.radius_km) : DB.bencana[idx].radius_km;
            const nLat = b.lat !== undefined ? Number(b.lat) : DB.bencana[idx].lat;
            const nLng = b.lng !== undefined ? Number(b.lng) : DB.bencana[idx].lng;
            if (!isValidCoord(nLat, nLng)) return sendJson(res, 400, { error: "Koordinat tidak valid." });
            Object.assign(DB.bencana[idx], {
              jenis_id: DB.jenis.some((j) => j.id === Number(b.jenis_id)) ? Number(b.jenis_id) : DB.bencana[idx].jenis_id,
              judul: b.judul ? String(b.judul).trim().slice(0, 150) : DB.bencana[idx].judul,
              lokasi: b.lokasi !== undefined ? String(b.lokasi).trim().slice(0, 150) : DB.bencana[idx].lokasi,
              kabupaten: VALID_KAB.has(b.kabupaten) ? b.kabupaten : DB.bencana[idx].kabupaten,
              lat: nLat,
              lng: nLng,
              radius_km: Number.isFinite(rad) ? Math.min(100, Math.max(0.1, rad)) : DB.bencana[idx].radius_km,
              tingkat: ["waspada", "siaga", "awas"].includes(b.tingkat) ? b.tingkat : DB.bencana[idx].tingkat,
              deskripsi: b.deskripsi !== undefined ? String(b.deskripsi).trim().slice(0, 1500) : DB.bencana[idx].deskripsi,
            });
          }
          addAudit(adminUser, "Update Titik Bencana", DB.bencana[idx].judul, DB.bencana[idx].aktif ? "Aktif" : "Nonaktif");
          saveDb(DB);
          return sendJson(res, 200, { ok: true, item: DB.bencana[idx] });
        }
      }

      // Admin CRUD Evakuasi
      if (pathname === "/api/admin/evakuasi" && method === "POST") {
        const b = await readJsonBody(req);
        const lat = Number(b.lat), lng = Number(b.lng);
        const kap = Number(b.kapasitas), ter = Number(b.terisi || 0);
        if (!b.nama || !VALID_KAB.has(b.kabupaten) || !isValidCoord(lat, lng)) {
          return sendJson(res, 400, { error: "Nama posko, kabupaten valid, dan koordinat wajib diisi." });
        }
        const item = {
          id: DB.meta.nextEvakuasiId++,
          nama: String(b.nama).trim().slice(0, 120),
          kategori: String(b.kategori || "Posko BPBD").trim().slice(0, 40),
          kabupaten: b.kabupaten,
          alamat: String(b.alamat || "").trim().slice(0, 180),
          lat,
          lng,
          kapasitas: Number.isFinite(kap) ? Math.min(50000, Math.max(10, Math.round(kap))) : 100,
          terisi: Number.isFinite(ter) ? Math.min(50000, Math.max(0, Math.round(ter))) : 0,
          fasilitas: Array.isArray(b.fasilitas) ? b.fasilitas.slice(0, 8).map((x) => String(x).slice(0, 40)) : ["Posko Resmi BPBD"],
          status: ["buka", "penuh", "tutup", "menunggu"].includes(b.status) ? b.status : "buka",
          kontak: String(b.kontak || "112").trim().slice(0, 30),
        };
        DB.evakuasi.push(item);
        addAudit(adminUser, "Tambah Posko Evakuasi", item.nama, item.kabupaten);
        saveDb(DB);
        return sendJson(res, 201, { ok: true, item });
      }

      const em = pathname.match(/^\/api\/admin\/evakuasi\/(\d+)$/);
      if (em) {
        const id = Number(em[1]);
        const idx = DB.evakuasi.findIndex((x) => x.id === id);
        if (idx === -1) return sendJson(res, 404, { error: "Posko evakuasi tidak ditemukan." });
        if (method === "DELETE") {
          const removed = DB.evakuasi.splice(idx, 1)[0];
          addAudit(adminUser, "Hapus Posko Evakuasi", removed?.nama || `#${id}`, "");
          saveDb(DB);
          return sendJson(res, 200, { ok: true });
        }
        if (method === "PUT") {
          const b = await readJsonBody(req);
          const kap = b.kapasitas !== undefined ? Number(b.kapasitas) : DB.evakuasi[idx].kapasitas;
          const ter = b.terisi !== undefined ? Number(b.terisi) : DB.evakuasi[idx].terisi;
          Object.assign(DB.evakuasi[idx], {
            kapasitas: Number.isFinite(kap) ? Math.min(50000, Math.max(10, Math.round(kap))) : DB.evakuasi[idx].kapasitas,
            terisi: Number.isFinite(ter) ? Math.min(50000, Math.max(0, Math.round(ter))) : DB.evakuasi[idx].terisi,
            status: ["buka", "penuh", "tutup", "menunggu"].includes(b.status) ? b.status : DB.evakuasi[idx].status,
          });
          addAudit(adminUser, "Update Posko Evakuasi", DB.evakuasi[idx].nama, `${DB.evakuasi[idx].terisi}/${DB.evakuasi[idx].kapasitas} (${DB.evakuasi[idx].status})`);
          saveDb(DB);
          return sendJson(res, 200, { ok: true, item: DB.evakuasi[idx] });
        }
      }

      // Admin Update/Delete Laporan
      const lm = pathname.match(/^\/api\/admin\/laporan\/(\d+)$/);
      if (lm) {
        const id = Number(lm[1]);
        const idx = DB.laporan.findIndex((x) => x.id === id);
        if (idx === -1) return sendJson(res, 404, { error: "Laporan tidak ditemukan." });
        if (method === "DELETE") {
          const bukti = DB.laporan[idx].bukti;
          const kode = DB.laporan[idx].kode;
          if (bukti && bukti.startsWith("/uploads/")) {
            const fp = path.join(UPLOADS_DIR, path.basename(bukti));
            if (fs.existsSync(fp)) fs.unlinkSync(fp);
          }
          DB.laporan.splice(idx, 1);
          addAudit(adminUser, "Hapus Laporan", kode, "");
          saveDb(DB);
          return sendJson(res, 200, { ok: true });
        }
        if (method === "PUT") {
          const b = await readJsonBody(req);
          if (["menunggu", "diverifikasi", "ditindaklanjuti", "selesai"].includes(b.status)) {
            DB.laporan[idx].status = b.status;
          }
          if (b.catatan !== undefined) DB.laporan[idx].catatan = String(b.catatan).trim().slice(0, 600);
          DB.laporan[idx].updated_by = adminUser.nama;
          DB.laporan[idx].updated_at = nowWitaString();
          addAudit(adminUser, "Verifikasi Laporan", DB.laporan[idx].kode, `Status → ${DB.laporan[idx].status}`);
          saveDb(DB);
          return sendJson(res, 200, { ok: true, item: DB.laporan[idx] });
        }
      }

      // Admin Jenis Bencana
      if (pathname === "/api/admin/jenis" && method === "POST") {
        const b = await readJsonBody(req);
        if (!b.nama || !b.ikon) return sendJson(res, 400, { error: "Nama dan simbol wajib diisi." });
        const item = {
          id: DB.meta.nextJenisId++,
          nama: String(b.nama).trim().slice(0, 60),
          ikon: String(b.ikon).trim().slice(0, 8),
          warna: /^#[0-9a-fA-F]{6}$/.test(b.warna || "") ? b.warna : "#C81E25",
        };
        DB.jenis.push(item);
        addAudit(adminUser, "Tambah Jenis Bencana", item.nama, item.ikon);
        saveDb(DB);
        return sendJson(res, 201, { ok: true, item });
      }

      const jm = pathname.match(/^\/api\/admin\/jenis\/(\d+)$/);
      if (jm && method === "DELETE") {
        const id = Number(jm[1]);
        const used = DB.bencana.some((b) => b.jenis_id === id) || DB.laporan.some((l) => l.jenis_id === id);
        if (used) return sendJson(res, 409, { error: "Jenis bencana masih digunakan oleh data bencana/laporan." });
        const idx = DB.jenis.findIndex((j) => j.id === id);
        if (idx === -1) return sendJson(res, 404, { error: "Jenis tidak ditemukan." });
        const removed = DB.jenis.splice(idx, 1)[0];
        addAudit(adminUser, "Hapus Jenis Bencana", removed?.nama || `#${id}`, "");
        saveDb(DB);
        return sendJson(res, 200, { ok: true });
      }
    }

    // ---------------- UPLOADS STATIC ----------------
    if (pathname.startsWith("/uploads/") && method === "GET") {
      const safeName = path.basename(pathname);
      if (safeName.includes("\0")) { res.writeHead(400); return res.end("Bad Request"); }
      const fp = path.resolve(UPLOADS_DIR, safeName);
      if (fp.startsWith(UPLOADS_DIR + path.sep) && fs.existsSync(fp) && fs.statSync(fp).isFile()) {
        const ext = path.extname(fp).toLowerCase();
        res.writeHead(200, { ...SEC_HEADERS, "Content-Type": MIME[ext] || "application/octet-stream" });
        return fs.createReadStream(fp).pipe(res);
      }
      res.writeHead(404);
      return res.end("File tidak ditemukan.");
    }

    // ---------------- HTML PAGES & STATIC ASSETS ----------------
    let decodedPath;
    try {
      decodedPath = decodeURIComponent(pathname);
    } catch {
      res.writeHead(400);
      return res.end("Bad Request");
    }
    if (decodedPath.includes("\0")) {
      res.writeHead(400);
      return res.end("Bad Request");
    }

    let targetPath;
    if (PAGE_ROUTES[decodedPath]) {
      targetPath = path.resolve(PUBLIC_DIR, PAGE_ROUTES[decodedPath]);
    } else {
      targetPath = path.resolve(PUBLIC_DIR, decodedPath.replace(/^\/+/, ""));
    }

    if (targetPath !== PUBLIC_DIR && !targetPath.startsWith(PUBLIC_DIR + path.sep)) {
      res.writeHead(403);
      return res.end("Forbidden");
    }

    if (fs.existsSync(targetPath) && fs.statSync(targetPath).isFile()) {
      const ext = path.extname(targetPath).toLowerCase();
      const extra = decodedPath === "/sw.js" ? { "Cache-Control": "no-cache", "Service-Worker-Allowed": "/" } : {};
      res.writeHead(200, { ...SEC_HEADERS, "Content-Type": MIME[ext] || "application/octet-stream", ...extra });
      return fs.createReadStream(targetPath).pipe(res);
    }

    res.writeHead(404, { ...SEC_HEADERS, "Content-Type": "text/plain; charset=utf-8" });
    res.end("Halaman tidak ditemukan (404)");
  } catch (err) {
    console.error("[SERVER ERROR]", err);
    if (!res.headersSent) {
      const code = err?.status && err.status >= 400 && err.status < 500 ? err.status : 500;
      sendJson(res, code, { error: code < 500 ? err.message : "Terjadi kesalahan pada server. Silakan coba lagi." });
    }
  }
}

if (!IS_VERCEL) {
  const server = http.createServer(handleRequest);
  server.listen(PORT, HOST, () => {
    console.log(`SIAGA KITA Web App v2.2 (Multi-Level RBAC + Smooth) aktif di http://${HOST}:${PORT}`);
  });
}
