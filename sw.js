const prefix = "village:" + self.registration.scope + ":",
  name = prefix + "1797953607853";
self.addEventListener("install", (e) =>
  e.waitUntil(caches.open(name).then((c) => c.addAll(["./","manifest.webmanifest","assets/index-CfycnP2Y.css","assets/index-CDpx3oql.js"]))),
);
self.addEventListener("message", (e) => {
  if (e.data === "apply") self.skipWaiting();
});
self.addEventListener("activate", (e) =>
  e.waitUntil(
    Promise.all([
      self.clients.claim(),
      caches
        .keys()
        .then((keys) =>
          Promise.all(
            keys
              .filter((k) => k.startsWith(prefix) && k !== name)
              .map((k) => caches.delete(k)),
          ),
        ),
    ]),
  ),
);
self.addEventListener("fetch", (e) => {
  const r = e.request,
    u = new URL(r.url);
  if (
    r.method !== "GET" ||
    !r.url.startsWith(self.registration.scope) ||
    u.search ||
    r.headers.has("authorization")
  )
    return;
  const path = r.url.slice(self.registration.scope.length);
  if (
    !/^(?:|index\.html|manifest\.webmanifest|(?:assets|art)\/[\w./-]+\.(?:js|css|webp|png|svg))$/.test(
      path,
    )
  )
    return;
  e.respondWith(
    (async () => {
      const c = await caches.open(name),
        key = path === "index.html" ? "./" : r;
      const cached = await c.match(key);
      if (cached) return cached;
      const res = await fetch(r);
      if (res.ok && res.type === "basic" && !res.redirected)
        await c.put(key, res.clone());
      return res;
    })(),
  );
});
