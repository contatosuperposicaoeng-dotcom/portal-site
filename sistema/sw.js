// Service worker mínimo do app de Gestão: só permite instalar no celular.
// Não guarda nenhum dado da empresa; o sistema (Streamlit) sempre vem da internet.
const CACHE = "gestao-superposicao-v2";
const ARQUIVOS = ["./", "./index.html", "./manifest.json", "./icone-192.png", "./icone-512.png", "./favicon.png"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith("gestao-") && k !== CACHE)
    .map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (url.origin !== location.origin || !url.pathname.includes("/sistema/")) return;
  e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
});
