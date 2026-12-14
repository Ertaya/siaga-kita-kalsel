// SIAGA KITA Service Worker v4 — Offline Resilience for Emergency Contacts, Shelters & Guides
// Strictly NEVER caches auth/role portals (/masuk, /akun, /pegawai, /admin), private APIs, or /uploads/*.

const CACHE_STATIC = "siaga-kita-static-v4";
const CACHE_DATA = "siaga-kita-data-v4";
const SHELL_URLS = [
  "/",
  "/evakuasi",
  "/edukasi",
  "/kontak",
  "/lapor",
  "/css/app.css",
  "/js/common.js",
  "/img/favicon.svg",
  "/manifest.json",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_STATIC).then((cache) => cache.addAll(SHELL_URLS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k !== CACHE_STATIC && k !== CACHE_DATA)
          .map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Never intercept authenticated portals, auth/role APIs, or uploads
  const BYPASS_EXACT = new Set(["/masuk", "/login", "/daftar", "/akun", "/pengguna", "/pegawai", "/admin"]);
  if (
    BYPASS_EXACT.has(url.pathname) ||
    url.pathname.startsWith("/admin/") ||
    url.pathname.startsWith("/pegawai/") ||
    url.pathname.startsWith("/akun/") ||
    url.pathname.startsWith("/api/auth") ||
    url.pathname.startsWith("/api/pengguna") ||
    url.pathname.startsWith("/api/pegawai") ||
    url.pathname.startsWith("/api/admin") ||
    url.pathname.startsWith("/uploads/")
  ) {
    return;
  }

  // Network-first for public read-only APIs with offline cache or synthetic 503 JSON fallback
  if (url.pathname.startsWith("/api/")) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok && url.pathname === "/api/data") {
            const copy = res.clone();
            caches.open(CACHE_DATA).then((c) => c.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(async () => {
          const cached = await caches.match(req);
          if (cached) return cached;
          return new Response(JSON.stringify({ error: "Sedang offline — data belum tersimpan di cache." }), {
            status: 503,
            headers: { "Content-Type": "application/json; charset=utf-8" },
          });
        })
    );
    return;
  }

  // Network-first with static cache fallback for HTML/CSS/JS
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE_STATIC).then((c) => c.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(async () => {
        const cached = await caches.match(req);
        if (cached) return cached;
        if (req.mode === "navigate") {
          const home = await caches.match("/");
          if (home) return home;
        }
        return new Response("Offline — halaman belum tersedia di cache.", {
          status: 503,
          headers: { "Content-Type": "text/plain; charset=utf-8" },
        });
      })
  );
});
