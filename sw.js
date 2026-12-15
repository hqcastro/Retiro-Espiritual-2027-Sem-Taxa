const CACHE_NAME = "esportes-retiro-v8-2026-12-15";
const ARQUIVOS_LOCAIS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icon.svg",
  "./icon-192.png",
  "./qrcode-esportes.png"
];
const BIBLIOTECAS_EXTERNAS = [
  "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      await cache.addAll(ARQUIVOS_LOCAIS);
      await Promise.allSettled(
        BIBLIOTECAS_EXTERNAS.map((url) =>
          fetch(url, { mode: "cors" })
            .then((res) => (res.ok ? cache.put(url, res) : null))
            .catch(() => null)
        )
      );
    })
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((chaves) =>
      Promise.all(chaves.filter((c) => c !== CACHE_NAME).map((c) => caches.delete(c)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  if (event.request.url.includes("supabase.co")) return;

  const isNav = event.request.mode === "navigate" ||
    (event.request.headers.get("accept") || "").includes("text/html") ||
    event.request.url.endsWith("/index.html");

  if (isNav) {
    event.respondWith(
      fetch(event.request)
        .then((resposta) => {
          if (resposta && resposta.status === 200) {
            const copia = resposta.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copia));
          }
          return resposta;
        })
        .catch(() => caches.match(event.request).then((r) => r || caches.match("./index.html")))
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then((emCache) => {
      if (emCache) return emCache;
      return fetch(event.request)
        .then((resposta) => {
          if (resposta && resposta.status === 200) {
            const copia = resposta.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copia));
          }
          return resposta;
        })
        .catch(() => caches.match("./index.html"));
    })
  );
});
