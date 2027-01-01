
const CACHE_NAME = "tsumi-blog-v4";

self.addEventListener("install", event => {
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();

    await Promise.all(
      keys
        .filter(key => key.startsWith("tsumi-blog-") && key !== CACHE_NAME)
        .map(key => caches.delete(key))
    );

    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  const request = event.request;

  if (request.method !== "GET") return;

  const url = new URL(request.url);

  if (url.origin !== self.location.origin) return;
  if (url.search) return;

  const isNotesResource = url.pathname.includes("/notes/");

  // Markdown-файлы и индекс статей всегда проверяем на сервере,
  // чтобы опубликованные изменения не оставались застрявшими в кэше.
  if (isNotesResource) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);

      try {
        const response = await fetch(request, { cache: "no-store" });

        if (response.ok && response.type === "basic") {
          await cache.put(request, response.clone());
        }

        return response;
      } catch (error) {
        const cached = await cache.match(request);
        if (cached) return cached;
        throw error;
      }
    })());

    return;
  }

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(request);

    const isShell =
      request.mode === "navigate" ||
      url.pathname.endsWith("/index.html");

    if (cached && isShell) {
      fetch(request).then(response => {
        if (response.ok) {
          return cache.put(request, response.clone());
        }
      }).catch(() => {});

      return cached;
    }

    if (cached) return cached;

    try {
      const response = await fetch(request);

      if (response.ok && response.type === "basic") {
        await cache.put(request, response.clone());
      }

      return response;
    } catch (error) {
      if (cached) return cached;
      throw error;
    }
  })());
});
