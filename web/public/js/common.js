// SIAGA KITA — Shared UI Shell, Multi-Level RBAC Header, Visibility-Aware Poller & Low-Memory Micro-Interactions

window.SIAGA = (() => {
  const AUTH_CACHE_KEY = "sk_auth_cache_v1";
  let authPromise = null;
  let revealObserver = null;
  let cmdState = null;

  const ROLE_META = {
    admin: { icon: "🛡️", label: "Admin", home: "/admin", cls: "role-admin" },
    pegawai: { icon: "🦺", label: "Pegawai", home: "/pegawai", cls: "role-pegawai" },
    pengguna: { icon: "👤", label: "Pengguna", home: "/akun", cls: "role-pengguna" },
  };
  const LOGO_SVG = `
  <svg width="34" height="34" viewBox="0 0 40 40" fill="none" aria-hidden="true">
    <path d="M20 4V9M9 9.5L12.5 13M31 9.5L27.5 13M4.5 19H9M35.5 19H31" stroke="#C81E25" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M12.5 28V20.5C12.5 16.36 15.86 13 20 13C24.14 13 27.5 16.36 27.5 20.5V28H12.5Z" fill="#DF2027"/>
    <rect x="17.2" y="16.5" width="2.4" height="8" rx="1.2" fill="#FFFFFF" opacity="0.88"/>
    <rect x="9.5" y="28" width="21" height="4.5" rx="2.25" fill="#163C60"/>
    <rect x="7.5" y="32.5" width="25" height="3" rx="1.5" fill="#111827"/>
  </svg>`;

  const TZ_MAP = {
    WITA: { label: "WITA", tz: "Asia/Makassar" },
    WIB: { label: "WIB", tz: "Asia/Jakarta" },
    WIT: { label: "WIT", tz: "Asia/Jayapura" },
  };

  function getTz() { return localStorage.getItem("sk_tz") || "WITA"; }
  function setTz(code) {
    if (TZ_MAP[code]) {
      localStorage.setItem("sk_tz", code);
      updateClocks();
    }
  }

  function getTheme() { return localStorage.getItem("sk_theme") || "light"; }
  function applyTheme(mode) {
    const m = mode === "dark" ? "dark" : "light";
    document.documentElement.dataset.theme = m;
    localStorage.setItem("sk_theme", m);
    let tc = document.querySelector('meta[name="theme-color"]');
    if (!tc) {
      tc = document.createElement("meta");
      tc.name = "theme-color";
      document.head.appendChild(tc);
    }
    tc.content = m === "dark" ? "#07111C" : "#0F2439";
    const btn = document.getElementById("skThemeToggle");
    if (btn) {
      btn.setAttribute("aria-pressed", String(m === "dark"));
      btn.textContent = m === "dark" ? "☀️ Mode Terang" : "🌙 Mode Gelap Darurat";
    }
    window.dispatchEvent(new CustomEvent("sk-theme-change", { detail: { theme: m } }));
  }

  // Strict HTML & attribute escaping (fixes P0 attribute-breakout XSS)
  function esc(s) {
    return String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  // Allow only safe http(s) or root-relative URLs
  function safeUrl(u) {
    const raw = String(u ?? "").trim();
    if (!raw) return "#";
    if (raw.startsWith("/") && !raw.startsWith("//")) return raw;
    try {
      const parsed = new URL(raw);
      if (parsed.protocol === "https:" || parsed.protocol === "http:") return parsed.href;
    } catch {}
    return "#";
  }

  async function apiJson(url, opts = {}) {
    const resp = await fetch(url, opts);
    let data = {};
    try { data = await resp.json(); } catch {}
    if (!resp.ok) {
      const err = new Error(data.error || `Permintaan gagal (HTTP ${resp.status}).`);
      err.status = resp.status;
      throw err;
    }
    return data;
  }

  function formatNow(withSeconds = true) {
    const tzKey = getTz();
    const cfg = TZ_MAP[tzKey] || TZ_MAP.WITA;
    const now = new Date();
    const dateStr = now.toLocaleDateString("id-ID", {
      timeZone: cfg.tz,
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
    const timeStr = now.toLocaleTimeString("id-ID", {
      timeZone: cfg.tz,
      hour: "2-digit",
      minute: "2-digit",
      ...(withSeconds ? { second: "2-digit" } : {}),
      hour12: false,
    }).replace(/\./g, ":");
    return `${dateStr} · ${timeStr} ${cfg.label}`;
  }

  function updateClocks() {
    if (document.hidden) return;
    document.querySelectorAll("[data-sk-clock]").forEach((el) => {
      el.textContent = formatNow(el.dataset.skClock !== "short");
    });
    const sel = document.getElementById("skTzSelect");
    if (sel) sel.value = getTz();
  }

  // Visibility-aware, memory-safe poller (pauses on hidden tab, guards overlaps, cleans up on pagehide)
  function createPoller(fn, intervalMs = 15000) {
    let timer = null;
    let inFlight = false;
    let stopped = false;

    const tick = async () => {
      if (stopped || document.hidden || inFlight) return;
      inFlight = true;
      try {
        await fn();
      } catch {}
      finally {
        inFlight = false;
      }
    };

    const start = () => {
      if (stopped || timer) return;
      timer = setInterval(tick, intervalMs);
    };
    const stop = () => {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
    };

    const onVis = () => {
      if (document.hidden) stop();
      else {
        tick();
        start();
      }
    };
    const cleanup = () => {
      stopped = true;
      stop();
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pagehide", cleanup);
    };

    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("pagehide", cleanup);
    if (!document.hidden) start();
    return { runNow: tick, stop: cleanup };
  }

  function debounce(fn, wait = 150) {
    let t = null;
    return function (...args) {
      clearTimeout(t);
      t = setTimeout(() => fn.apply(this, args), wait);
    };
  }

  // Lightweight GPU-composited toast stack (capped at 3 DOM nodes)
  function toast(msg, type = "ok") {
    let stack = document.getElementById("skToastStack");
    if (!stack) {
      stack = document.createElement("div");
      stack.id = "skToastStack";
      stack.className = "sk-toast-stack";
      stack.setAttribute("aria-live", "polite");
      document.body.appendChild(stack);
    }
    while (stack.children.length >= 3) stack.firstElementChild.remove();
    const icons = { ok: "✅", err: "⚠️", info: "ℹ️" };
    const el = document.createElement("div");
    el.className = `sk-toast toast-${type === "err" ? "err" : type === "info" ? "info" : "ok"}`;
    el.innerHTML = `<span aria-hidden="true">${icons[type] || "✅"}</span><span>${esc(msg)}</span>`;
    stack.appendChild(el);
    setTimeout(() => {
      el.classList.add("leaving");
      setTimeout(() => el.remove(), 220);
    }, 3000);
  }

  // Single shared IntersectionObserver — immediately unobserves after reveal (zero ongoing memory)
  function initReveal(root = document) {
    const els = root.querySelectorAll("[data-reveal]:not(.is-visible)");
    if (!els.length) return;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver(
        (entries, obs) => {
          for (const e of entries) {
            if (e.isIntersecting) {
              e.target.classList.add("is-visible");
              obs.unobserve(e.target);
            }
          }
        },
        { threshold: 0.06, rootMargin: "0px 0px -24px 0px" }
      );
    }
    els.forEach((el) => {
      el.classList.add("sk-reveal");
      revealObserver.observe(el);
    });
  }

  // Single-shot rAF KPI number counter (only runs when target changes)
  function animateNumber(el, target) {
    if (!el) return;
    const num = Number(target);
    if (!Number.isFinite(num)) { el.textContent = String(target ?? "-"); return; }
    const prev = Number(el.dataset.skNum);
    if (prev === num) return;
    el.dataset.skNum = String(num);
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches || document.hidden) {
      el.textContent = String(num);
      return;
    }
    const startVal = Number.isFinite(prev) ? prev : 0;
    const dur = 380;
    const t0 = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - t0) / dur);
      const eased = 1 - (1 - p) ** 3;
      el.textContent = String(Math.round(startVal + (num - startVal) * eased));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  function readCachedAuth() {
    try {
      const raw = sessionStorage.getItem(AUTH_CACHE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && Date.now() - parsed.ts < 300_000) return parsed.data;
    } catch {}
    return null;
  }

  function writeCachedAuth(data) {
    try {
      if (data) sessionStorage.setItem(AUTH_CACHE_KEY, JSON.stringify({ ts: Date.now(), data }));
      else sessionStorage.removeItem(AUTH_CACHE_KEY);
    } catch {}
  }

  async function getAuth(force = false) {
    if (!force && authPromise) return authPromise;
    authPromise = apiJson("/api/auth/me")
      .then((d) => {
        writeCachedAuth(d);
        renderAuthSlot(d);
        return d;
      })
      .catch(() => ({ authenticated: false, user: null }));
    return authPromise;
  }

  async function logout() {
    try {
      await apiJson("/api/auth/logout", { method: "POST" });
    } catch {}
    writeCachedAuth(null);
    authPromise = null;
    toast("Berhasil keluar dari sesi.", "info");
    setTimeout(() => { window.location.href = "/masuk"; }, 350);
  }

  function renderAuthSlot(auth) {
    const slot = document.getElementById("skAuthSlot");
    if (!slot) return;
    if (auth && auth.authenticated && auth.user) {
      const u = auth.user;
      const m = ROLE_META[u.role] || ROLE_META.pengguna;
      const shortName = String(u.nama || u.username).split(" ")[0].slice(0, 12);
      slot.innerHTML = `
        <a class="sk-role-pill ${m.cls}" href="${m.home}" title="Buka Portal ${m.label} (${esc(u.nama)})">${m.icon} ${esc(shortName)} · ${m.label}</a>
        <button type="button" class="sk-logout-icon" id="skQuickLogout" title="Keluar sesi">Keluar</button>`;
      const lo = document.getElementById("skQuickLogout");
      if (lo) lo.onclick = logout;
    } else {
      slot.innerHTML = `<a class="sk-btn-outline" href="/masuk">Masuk</a>`;
    }
  }

  // Lazy Quick Command Palette (Ctrl+K or Search button — zero memory until opened)
  function openQuickSearch() {
    if (!cmdState) {
      const wrap = document.createElement("div");
      wrap.className = "sk-cmd-backdrop";
      wrap.id = "skCmdModal";
      wrap.setAttribute("role", "dialog");
      wrap.setAttribute("aria-modal", "true");
      wrap.setAttribute("aria-label", "Pencarian cepat SIAGA KITA");
      wrap.innerHTML = `
        <div class="sk-cmd-box">
          <div class="sk-cmd-head">
            <span aria-hidden="true">🔍</span>
            <input class="sk-cmd-input" id="skCmdInput" aria-label="Cari halaman, kabupaten, bencana, atau posko" placeholder="Cari halaman, kabupaten, bencana, posko, atau 112…" autocomplete="off">
            <span class="sk-kbd">ESC</span>
          </div>
          <div class="sk-cmd-list" id="skCmdList"></div>
          <div class="sk-cmd-foot">
            <span>↑↓ pilih · Enter buka</span>
            <span>Ringan · Cache Lokal</span>
          </div>
        </div>`;
      document.body.appendChild(wrap);

      const input = wrap.querySelector("#skCmdInput");
      const listEl = wrap.querySelector("#skCmdList");
      cmdState = { wrap, input, listEl, items: [], filtered: [], idx: 0, loaded: false };

      const close = () => wrap.classList.remove("open");
      wrap.addEventListener("click", (e) => { if (e.target === wrap) close(); });

      const paint = () => {
        const q = input.value.trim().toLowerCase();
        cmdState.filtered = (q
          ? cmdState.items.filter((it) => it.search.includes(q))
          : cmdState.items
        ).slice(0, 10);
        if (cmdState.idx >= cmdState.filtered.length) cmdState.idx = 0;
        listEl.innerHTML = cmdState.filtered.map((it, i) => `
          <a class="sk-cmd-item ${i === cmdState.idx ? "active" : ""}" href="${esc(safeUrl(it.href))}" data-ci="${i}">
            <span><strong>${esc(it.icon)} ${esc(it.title)}</strong><br><small style="color:var(--sk-text-subtle)">${esc(it.sub)}</small></span>
            <span class="sk-kbd">${esc(it.tag)}</span>
          </a>`).join("") || '<div style="padding:16px;text-align:center;font-size:0.85rem;color:var(--sk-text-subtle)">Tidak ditemukan hasil yang cocok.</div>';
      };

      input.addEventListener("input", debounce(() => { cmdState.idx = 0; paint(); }, 100));
      input.addEventListener("keydown", (e) => {
        if (e.key === "Escape") { close(); return; }
        if (e.key === "ArrowDown") { e.preventDefault(); cmdState.idx = (cmdState.idx + 1) % Math.max(1, cmdState.filtered.length); paint(); }
        if (e.key === "ArrowUp") { e.preventDefault(); cmdState.idx = (cmdState.idx - 1 + Math.max(1, cmdState.filtered.length)) % Math.max(1, cmdState.filtered.length); paint(); }
        if (e.key === "Enter" && cmdState.filtered[cmdState.idx]) {
          e.preventDefault();
          window.location.href = safeUrl(cmdState.filtered[cmdState.idx].href);
        }
      });
      cmdState.paint = paint;
    }

    cmdState.wrap.classList.add("open");
    cmdState.input.value = "";
    cmdState.idx = 0;
    cmdState.input.focus();

    if (!cmdState.loaded) {
      cmdState.loaded = true;
      const baseItems = [
        { icon: "🗺️", title: "Peta Bencana & Rute Aman", sub: "Beranda pemantauan & TMA Sungai Kalsel", href: "/", tag: "Halaman" },
        { icon: "🔴", title: "Live Monitor Command Center", sub: "Radar hujan, gempa BMKG & feed real-time", href: "/live", tag: "Halaman" },
        { icon: "🏕️", title: "Titik Evakuasi & Posko", sub: "Cari posko terdekat & simpan favorit", href: "/evakuasi", tag: "Halaman" },
        { icon: "🎒", title: "Edukasi & Tas Siaga 72 Jam", sub: "Panduan 5 bencana Kalsel + checklist cetak", href: "/edukasi", tag: "Halaman" },
        { icon: "📷", title: "Kirim Laporan Bencana", sub: "Form 3 langkah + hapus EXIF otomatis", href: "/lapor", tag: "Layanan" },
        { icon: "🚨", title: "Kontak Darurat & Tombol Panik", sub: "112 · Basarnas 115 · BPBD 0511-4777112", href: "/kontak", tag: "Darurat" },
        { icon: "📊", title: "Statistik 13 Kabupaten/Kota", sub: "Grafik tren bencana Kalimantan Selatan", href: "/statistik", tag: "Data" },
        { icon: "🔐", title: "Portal Masuk & Daftar Multi-Level", sub: "Pengguna · Pegawai BPBD · Admin", href: "/masuk", tag: "Akun" },
        { icon: "👤", title: "Dashboard Pengguna (Level 1)", sub: "Riwayat laporan & posko favorit", href: "/akun", tag: "Level 1" },
        { icon: "🦺", title: "Dashboard Pegawai BPBD (Level 2)", sub: "Verifikasi lapangan & update TMA sungai", href: "/pegawai", tag: "Level 2" },
        { icon: "🛡️", title: "Dashboard Admin Sistem (Level 3)", sub: "Kendali penuh, kelola akun & log audit", href: "/admin", tag: "Level 3" },
      ];
      cmdState.items = baseItems.map((x) => ({ ...x, search: `${x.title} ${x.sub} ${x.tag}`.toLowerCase() }));
      cmdState.paint();
      apiJson("/api/data").then((d) => {
        const dyn = [
          ...(d.bencana || []).map((b) => ({
            icon: b.ikon || "⚠️", title: b.judul, sub: `${b.kabupaten} · Tingkat ${b.tingkat.toUpperCase()}`, href: "/live", tag: "Bencana",
          })),
          ...(d.evakuasi || []).map((e) => ({
            icon: "🏕️", title: e.nama, sub: `${e.kabupaten} · ${e.terisi}/${e.kapasitas} jiwa`, href: "/evakuasi", tag: "Posko",
          })),
        ].map((x) => ({ ...x, search: `${x.title} ${x.sub} ${x.tag}`.toLowerCase() }));
        cmdState.items = [...cmdState.items, ...dyn];
        cmdState.paint();
      }).catch(() => {});
    } else {
      cmdState.paint();
    }
  }

  function haversineKm(aLat, aLng, bLat, bLng) {
    const R = 6371;
    const r = (x) => (x * Math.PI) / 180;
    const dl = r(bLat - aLat);
    const dn = r(bLng - aLng);
    const h = Math.sin(dl / 2) ** 2 + Math.cos(r(aLat)) * Math.cos(r(bLat)) * Math.sin(dn / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  }

  function beepAlert() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      osc.frequency.setValueAtTime(660, ctx.currentTime + 0.14);
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.36);
    } catch {}
  }

  function bindModal(modalId) {
    const el = document.getElementById(modalId);
    if (!el) return;
    el.addEventListener("click", (e) => {
      if (e.target === el) el.classList.remove("open");
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && el.classList.contains("open")) el.classList.remove("open");
    });
  }

  // Strip EXIF camera/GPS metadata client-side + enforce size cap
  async function prepareEvidenceFile(file) {
    if (file.size > 8 * 1024 * 1024) {
      throw new Error("Ukuran berkas melebihi 8 MB.");
    }
    if (file.type === "video/mp4") {
      const dataUrl = await new Promise((resolve, reject) => {
        const fr = new FileReader();
        fr.onload = () => resolve(fr.result);
        fr.onerror = () => reject(new Error("Gagal membaca video."));
        fr.readAsDataURL(file);
      });
      return { base64: dataUrl, mime: "video/mp4", exifStripped: false, previewUrl: URL.createObjectURL(file) };
    }
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      throw new Error("Format harus JPG, PNG, WEBP, atau MP4.");
    }
    const imgUrl = URL.createObjectURL(file);
    let img;
    try {
      img = await new Promise((resolve, reject) => {
        const i = new Image();
        i.onload = () => resolve(i);
        i.onerror = () => reject(new Error("Gagal memuat gambar."));
        i.src = imgUrl;
      });
    } finally {
      URL.revokeObjectURL(imgUrl);
    }
    const maxDim = 1600;
    let { width, height } = img;
    if (width > maxDim || height > maxDim) {
      const ratio = Math.min(maxDim / width, maxDim / height);
      width = Math.round(width * ratio);
      height = Math.round(height * ratio);
    }
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    canvas.getContext("2d").drawImage(img, 0, 0, width, height);
    // Encode as JPEG (0.82) to guarantee EXIF strip + compact size below 8 MB
    const outMime = "image/jpeg";
    const dataUrl = canvas.toDataURL(outMime, 0.82);
    if (dataUrl.length > 10.5 * 1024 * 1024) {
      throw new Error("Hasil kompresi foto masih melebihi 8 MB. Gunakan foto beresolusi lebih kecil.");
    }
    return { base64: dataUrl, mime: outMime, exifStripped: true, previewUrl: dataUrl };
  }

  // Generate clean inline SVG sparkline for TMA River Gauges (Mitigasi.com/banjir style)
  function riverSparklineSvg(values, siagaCm, awasCm, strokeColor) {
    const arr = Array.isArray(values) && values.length >= 2 ? values : [100, 100];
    const w = 160, h = 44, pad = 4;
    const min = Math.min(...arr, 80) * 0.9;
    const max = Math.max(...arr, awasCm * 1.05);
    const toY = (v) => h - pad - ((v - min) / Math.max(1, max - min)) * (h - pad * 2);
    const pts = arr.map((v, i) => `${(pad + (i / (arr.length - 1)) * (w - pad * 2)).toFixed(1)},${toY(v).toFixed(1)}`).join(" ");
    const ySiaga = toY(siagaCm).toFixed(1);
    const yAwas = toY(awasCm).toFixed(1);
    return `<svg viewBox="0 0 ${w} ${h}" width="100%" height="44" aria-hidden="true">
      <line x1="0" y1="${yAwas}" x2="${w}" y2="${yAwas}" stroke="#C81E25" stroke-width="1" stroke-dasharray="3,3" opacity="0.55"/>
      <line x1="0" y1="${ySiaga}" x2="${w}" y2="${ySiaga}" stroke="#D97706" stroke-width="1" stroke-dasharray="3,3" opacity="0.55"/>
      <polyline fill="none" stroke="${esc(strokeColor)}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" points="${pts}"/>
    </svg>`;
  }

  function injectHeadAssets() {
    if (!document.querySelector('link[rel="icon"]')) {
      const icon = document.createElement("link");
      icon.rel = "icon";
      icon.type = "image/svg+xml";
      icon.href = "/img/favicon.svg";
      document.head.appendChild(icon);
    }
    if (!document.querySelector('link[rel="manifest"]')) {
      const mf = document.createElement("link");
      mf.rel = "manifest";
      mf.href = "/manifest.json";
      document.head.appendChild(mf);
    }
  }

  function renderHeader(activePath, isAdminPage = false) {
    if (!document.querySelector(".sk-skip-link")) {
      const skip = document.createElement("a");
      skip.href = "#main-content";
      skip.className = "sk-skip-link";
      skip.textContent = "Lewati ke konten utama";
      document.body.prepend(skip);
    }
    const topEl = document.getElementById("sk-topbar");
    if (topEl) {
      topEl.innerHTML = `
        <div class="sk-topbar">
          <div class="sk-topbar-inner">
            <div class="sk-topbar-left">
              <span class="sk-live-dot"></span>
              <span><strong>SIAGA KITA Kalsel</strong> · 13 Kab/Kota</span>
              <span style="opacity:.4">|</span>
              <span data-sk-clock="full" class="tabular">${esc(formatNow(true))}</span>
            </div>
            <div class="sk-topbar-right">
              <button type="button" class="sk-topbar-btn" id="skThemeToggle" aria-pressed="false">🌙 Mode Gelap Darurat</button>
              <a href="/tv">📺 Posko TV</a>
              <a href="/kontak">🚨 Darurat 112</a>
            </div>
          </div>
        </div>`;
      const tBtn = document.getElementById("skThemeToggle");
      if (tBtn) tBtn.onclick = () => applyTheme(getTheme() === "dark" ? "light" : "dark");
    }

    const headEl = document.getElementById("sk-header");
    if (headEl) {
      const links = [
        { href: "/", label: "Peta Bencana" },
        { href: "/live", label: '<span class="sk-live-dot"></span> Live' },
        { href: "/evakuasi", label: "Evakuasi" },
        { href: "/edukasi", label: "Edukasi" },
        { href: "/lapor", label: "Kirim Laporan" },
        { href: "/berita", label: "Berita" },
        { href: "/kontak", label: "Kontak" },
        { href: "/statistik", label: "Statistik" },
      ];
      headEl.innerHTML = `
        <header class="sk-header">
          <div class="sk-header-inner">
            <a class="sk-brand" href="/">
              ${LOGO_SVG}
              <span class="sk-brand-text">
                <span class="sk-brand-name">SIAGA KITA</span>
                <span class="sk-brand-sub">Kalimantan Selatan</span>
              </span>
            </a>
            <nav class="sk-nav" id="mainNav" aria-label="Navigasi utama">
              ${links
                .map((l) => `<a href="${l.href}" class="${activePath === l.href ? "active" : ""}">${l.label}</a>`)
                .join("")}
            </nav>
            <div class="sk-header-actions">
              <button type="button" class="sk-search-btn" id="skQuickSearchBtn" aria-label="Pencarian cepat (Ctrl+K)">
                <span aria-hidden="true">🔍</span><span class="sk-search-lbl">Cari</span><span class="sk-kbd">Ctrl K</span>
              </button>
              <span id="skAuthSlot" style="display:inline-flex;align-items:center;gap:6px;">
                <a class="sk-btn-outline" href="/masuk">Masuk</a>
              </span>
              <button type="button" class="sk-menu-toggle" id="skMenuToggle" aria-label="Buka menu navigasi" aria-expanded="false" aria-controls="mainNav">☰</button>
            </div>
          </div>
        </header>`;
      const qBtn = document.getElementById("skQuickSearchBtn");
      if (qBtn) qBtn.onclick = openQuickSearch;
      const cachedAuth = readCachedAuth();
      if (cachedAuth) renderAuthSlot(cachedAuth);
      const toggle = document.getElementById("skMenuToggle");
      const nav = document.getElementById("mainNav");
      if (toggle && nav) {
        const setOpen = (v) => {
          nav.classList.toggle("open", v);
          toggle.setAttribute("aria-expanded", String(v));
        };
        toggle.onclick = () => setOpen(!nav.classList.contains("open"));
        nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setOpen(false)));
        document.addEventListener("keydown", (e) => { if (e.key === "Escape") setOpen(false); });
      }
    }

    // Mobile Bottom Emergency Quick-Bar (< 768px)
    if (!isAdminPage && !document.getElementById("skMobileBar")) {
      const bar = document.createElement("nav");
      bar.id = "skMobileBar";
      bar.className = "sk-mobile-bar";
      bar.setAttribute("aria-label", "Akses cepat darurat");
      bar.innerHTML = `
        <a href="/" class="${activePath === "/" ? "active" : ""}"><span>🗺️</span><span>Peta</span></a>
        <a href="/live" class="${activePath === "/live" ? "active" : ""}"><span>🔴</span><span>Live</span></a>
        <a href="/lapor" class="${activePath === "/lapor" ? "active" : ""}"><span>📷</span><span>Lapor</span></a>
        <a href="/evakuasi" class="${activePath === "/evakuasi" ? "active" : ""}"><span>🏕️</span><span>Posko</span></a>
        <a href="/kontak" class="mob-sos ${activePath === "/kontak" ? "active" : ""}"><span>🚨</span><span>112</span></a>
      `;
      document.body.appendChild(bar);
    }
  }

  function renderFooter() {
    const footEl = document.getElementById("sk-footer");
    if (!footEl) return;
    footEl.innerHTML = `
      <footer class="sk-footer">
        <div class="sk-footer-grid">
          <div>
            <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px;">
              ${LOGO_SVG}
              <div>
                <strong style="color:#fff;font-size:1.1rem;display:block">SIAGA KITA</strong>
                <span style="font-size:0.75rem;color:#94A3B8">Siaga Bencana Kalimantan Selatan</span>
              </div>
            </div>
            <p style="margin:0 0 12px;line-height:1.55;">
              Platform pemantauan bencana real-time, TMA sungai, jalur evakuasi aman bebas banjir, panduan siaga, dan pelaporan cepat masyarakat bersama BPBD Provinsi Kalimantan Selatan.
            </p>
            <div style="background:rgba(200,30,37,0.18);border:1px solid rgba(239,68,68,0.4);border-radius:10px;padding:10px 12px;font-size:0.8rem;color:#FECACA;">
              <strong>Darurat Kritis?</strong> Hubungi langsung <strong>112</strong>, Basarnas <strong>115</strong>, BNPB <strong>117</strong>, atau Pusdalops BPBD Kalsel <strong>0511-4777112</strong>.
            </div>
          </div>

          <div>
            <h4>Pantau Bencana</h4>
            <ul>
              <li><a href="/">Peta Rawan &amp; Rute Aman</a></li>
              <li><a href="/live">Live Monitor Command Center</a></li>
              <li><a href="/tv">Siaga Kita TV (Mode Posko)</a></li>
              <li><a href="/evakuasi">Titik Evakuasi &amp; Posko</a></li>
              <li><a href="/statistik">Statistik 13 Kab/Kota</a></li>
            </ul>
          </div>

          <div>
            <h4>Layanan &amp; Siaga</h4>
            <ul>
              <li><a href="/lapor">Kirim Laporan Bencana</a></li>
              <li><a href="/lapor#cek-status">Cek Status Laporan</a></li>
              <li><a href="/edukasi">Edukasi &amp; Tas Siaga 72 Jam</a></li>
              <li><a href="/kontak">Kontak Darurat &amp; Tombol Panik</a></li>
              <li><a href="/berita">Gempa BMKG &amp; Cuaca Kalsel</a></li>
            </ul>
          </div>

          <div>
            <h4>Sumber Data Terintegrasi</h4>
            <ul>
              <li>BMKG TEWS (Gempa Bumi Real-Time)</li>
              <li>Open-Meteo (Cuaca 13 Kab/Kota Kalsel)</li>
              <li>BPBD Prov. &amp; Kab/Kota Kalsel</li>
              <li>Basarnas Banjarmasin &amp; BNPB</li>
              <li>OpenStreetMap &amp; RainViewer Radar</li>
            </ul>
          </div>
        </div>

        <div class="sk-footer-bottom">
          <span>© 2026 SIAGA KITA · Sistem Informasi Tanggap Bencana Kalimantan Selatan</span>
          <div style="display:flex;align-items:center;gap:8px;">
            <label for="skTzSelect">Zona waktu:</label>
            <select id="skTzSelect" class="sk-tz-select">
              <option value="WITA">WITA (Kalimantan Selatan)</option>
              <option value="WIB">WIB</option>
              <option value="WIT">WIT</option>
            </select>
          </div>
        </div>
      </footer>`;
    const sel = document.getElementById("skTzSelect");
    if (sel) {
      sel.value = getTz();
      sel.onchange = () => setTz(sel.value);
    }
  }

  function registerPwa() {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
    const updateNet = () => {
      let banner = document.getElementById("skOfflineBanner");
      if (!navigator.onLine) {
        if (!banner) {
          banner = document.createElement("div");
          banner.id = "skOfflineBanner";
          banner.className = "sk-offline-banner";
          banner.textContent = "⚡ Mode Offline — Menampilkan data darurat, posko & panduan terakhir tersimpan.";
          document.body.prepend(banner);
        }
      } else if (banner) {
        banner.remove();
      }
    };
    window.addEventListener("offline", updateNet);
    window.addEventListener("online", updateNet);
    updateNet();
  }

  function init(activePath, isAdminPage = false) {
    injectHeadAssets();
    renderHeader(activePath, isAdminPage);
    renderFooter();
    applyTheme(getTheme());
    updateClocks();
    // Visibility-aware 1s clock (zero CPU wakeups when tab is hidden)
    let clockTimer = null;
    const syncClockLoop = () => {
      if (document.hidden) {
        if (clockTimer) { clearInterval(clockTimer); clockTimer = null; }
      } else {
        updateClocks();
        if (!clockTimer) clockTimer = setInterval(updateClocks, 1000);
      }
    };
    document.addEventListener("visibilitychange", syncClockLoop);
    window.addEventListener("pagehide", () => { if (clockTimer) clearInterval(clockTimer); });
    syncClockLoop();

    // Global Ctrl+K / Cmd+K shortcut for Quick Search
    document.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        openQuickSearch();
      }
    });

    initReveal();
    getAuth(false);
    registerPwa();
  }

  function shareText(text) {
    const url = window.location.href;
    const msg = `${text} — Pantau real-time di SIAGA KITA Kalimantan Selatan: ${url}`;
    return {
      wa: `https://wa.me/?text=${encodeURIComponent(msg)}`,
      tg: `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`,
      x: `https://twitter.com/intent/tweet?text=${encodeURIComponent(msg)}`,
      raw: msg,
    };
  }

  return {
    LOGO_SVG,
    init,
    esc,
    safeUrl,
    apiJson,
    haversineKm,
    beepAlert,
    bindModal,
    prepareEvidenceFile,
    riverSparklineSvg,
    formatNow,
    shareText,
    applyTheme,
    createPoller,
    debounce,
    toast,
    initReveal,
    animateNumber,
    getAuth,
    logout,
    openQuickSearch,
  };
})();
