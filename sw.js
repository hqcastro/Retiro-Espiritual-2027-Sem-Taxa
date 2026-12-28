const CACHE_NAME = "retiro-ibct-v248-2026-12-28";
const ARQUIVOS_LOCAIS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icon.svg",
  "./icon-192.png",
  "./folha_exercicio_tesouraria_sem_taxa-v60.pdf",
  "./guia_tesouraria_retiro_2027_atualizado-v60.pdf",
  "./indice_geral_retiro_espiritual_2027-v60.pdf",
  "./roteiro_conciliacao_pix_hub_tesouraria_2027-v6.pdf",
  "./termo_autorizacao_preventiva_cross_retiro_2027-v2.pdf",
  "./manual_acomodacoes_edson_retiro_2027.pdf"
];
const BIBLIOTECAS_EXTERNAS = [
  "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2",
  "https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js",
  "https://cdn.jsdelivr.net/npm/jsqr@1.4.0/jsQR.js",
  "https://cdn.jsdelivr.net/npm/html2pdf.js@0.10.1/dist/html2pdf.bundle.min.js"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      await Promise.allSettled(
        ARQUIVOS_LOCAIS.map((url) => cache.add(url).catch(() => null))
      );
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
  const url = event.request.url;
  if (url.includes("supabase.co")) return;

  const isNav =
    event.request.mode === "navigate" ||
    url.endsWith("/index.html") ||
    url.endsWith("/");

  if (isNav) {
    event.respondWith(
      fetch(event.request)
        .then((resposta) => {
          if (resposta && resposta.status === 200) {
            const copia = resposta.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put("./index.html", copia));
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
