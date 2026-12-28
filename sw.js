// Service worker mínimo: permite instalar o portal como aplicativo.
// Não guarda dados do cliente; só a casca da página (ícones e esta tela).
// Também mostra os avisos no celular (push) enviados pelo sistema.
const CACHE = "portal-superposicao-v4";
const ARQUIVOS = ["./", "./index.html", "./manifest.json", "./portal-cliente-192.png", "./portal-cliente-512.png", "./favicon.png"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;            // o portal (Streamlit) sempre vem da internet
  e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
});

// Avisos no celular
self.addEventListener("push", (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { d = { texto: e.data ? e.data.text() : "" }; }
  e.waitUntil(self.registration.showNotification(d.titulo || "Superposição Engenharia", {
    body: d.texto || "", icon: "portal-cliente-192.png", badge: "favicon.png", data: { url: "./" }, lang: "pt-BR",
  }));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil(clients.matchAll({ type: "window", includeUncontrolled: true }).then((janelas) => {
    for (const j of janelas) { if ("focus" in j) return j.focus(); }
    return clients.openWindow("./");
  }));
});
