const CACHE_NAME = "javanoffice-pwa-v11";
const APP_SHELL = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./service-worker.js",
  "./icons/icon-192.svg",
  "./icons/icon-512.svg",
  "./icons/javan.png",
  "./icons/JavanOffice.png",
  "./fonts/SourceCodePro-Bold.otf.woff2",
  "./fonts/SourceCodePro-Regular.otf.woff2",
  "./fonts/SourceCodeVF-Italic.otf.woff2",
  "./Tools/to-do/index.html",
  "./Tools/to-do/script.js",
  "./Tools/简体繁体2/index.html",
  "./Tools/Math_formula_properties/index.html",
  "./GAmes/Flappy-bird/index.html",
  "./GAmes/Flappy-bird/script.js",
  "./GAmes/phaser/phaser.min.js",
  "./GAmes/Flappy-bird/assets/back.png",
  "./GAmes/Flappy-bird/assets/background-day.png",
  "./GAmes/Flappy-bird/assets/background-night.png",
  "./GAmes/Flappy-bird/assets/pipe-green.png",
  "./GAmes/Flappy-bird/assets/yellowbird-upflap.png",
  "./GAmes/Google_dino/index.html",
  "./GAmes/Google_dino/src/scences/Game.js",
  "./GAmes/Google_dino/src/main.js",
  "./GAmes/Chess/index.html",
  "./GAmes/Chess/script.js",
  "./GAmes/Chess/xiangqi.js",
  "./GAmes/Chess/images/Background-image.jpg",
  "./GAmes/Google_dino/public/assests/cactuses_1.png",
  "./GAmes/Google_dino/public/assests/cactuses_2.png",
  "./GAmes/Google_dino/public/assests/cactuses_3.png",
  "./GAmes/Google_dino/public/assests/cactuses_4.png",
  "./GAmes/Google_dino/public/assests/cactuses_5.png",
  "./GAmes/Google_dino/public/assests/cactuses_6.png",
  "./GAmes/Google_dino/public/assests/cactuses_white_1.png",
  "./GAmes/Google_dino/public/assests/cactuses_white_2.png",
  "./GAmes/Google_dino/public/assests/cactuses_white_3.png",
  "./GAmes/Google_dino/public/assests/cactuses_white_4.png",
  "./GAmes/Google_dino/public/assests/cactuses_white_5.png",
  "./GAmes/Google_dino/public/assests/cactuses_white_6.png",
  "./GAmes/Google_dino/public/assests/cloud.png",
  "./GAmes/Google_dino/public/assests/dino-down.png",
  "./GAmes/Google_dino/public/assests/dino-down-white.png",
  "./GAmes/Google_dino/public/assests/dino-hurt.png",
  "./GAmes/Google_dino/public/assests/dino-hurt-white.png",
  "./GAmes/Google_dino/public/assests/dino-idle.png",
  "./GAmes/Google_dino/public/assests/dino-run.png",
  "./GAmes/Google_dino/public/assests/dino-white.png",
  "./GAmes/Google_dino/public/assests/enemy-bird.png",
  "./GAmes/Google_dino/public/assests/enemy-bird-white.png",
  "./GAmes/Google_dino/public/assests/game-over.png",
  "./GAmes/Google_dino/public/assests/game-over-white.png",
  "./GAmes/Google_dino/public/assests/ground.png",
  "./GAmes/Google_dino/public/assests/hit.m4a",
  "./GAmes/Google_dino/public/assests/jump.m4a",
  "./GAmes/Google_dino/public/assests/numbers.png",
  "./GAmes/Google_dino/public/assests/numbers-white.png",
  "./GAmes/Google_dino/public/assests/reach.m4a",
  "./GAmes/Google_dino/public/assests/restart.png",
  "./GAmes/Google_dino/public/assests/restart-white.png",
  "./GAmes/Sudoku/Sudoku.html",
  "./GAmes/HumanBenchmark/index.html",
  "./GAmes/HumanBenchmark/Game.js",
  "./GAmes/Nahida_Farm/index.html",
  "./GAmes/Nahida_Farm/src/config.js",
  "./GAmes/Nahida_Farm/src/main.js",
  "./GAmes/Nahida_Farm/src/shop.js",
  "./GAmes/Nahida_Farm/assets/farmer.png",
  "./GAmes/Nahida_Farm/assets/ground.png",
  "./GAmes/Nahida_Farm/assets/plot.png",
  "./GAmes/Nahida_Farm/assets/player-right.png",
  "./GAmes/Nahida_Farm/assets/player-left.png", 
  "./GAmes/Nahida_Farm/assets/Full-grown.png", 
  "./GAmes/Nahida_Farm/assets/Stage-2.png",
  "./GAmes/Nahida_Farm/assets/Stage-1.png",
  "./GAmes/Nahida_Farm/assets/crate.png",
  "./GAmes/Nahida_Farm/assets/dotor-crate.png",
  "./GAmes/Nahida_Farm/assets/shop.png",
  "./GAmes/Nahida_Farm/assets/grass1.png",
  "./GAmes/Nahida_Farm/assets/grass2.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const manifestUrl = new URL(".vite/manifest.json", self.registration.scope);
      const response = await fetch(manifestUrl);
      if (!response.ok) {
        throw new Error(`Could not load Vite asset manifest: ${response.status}`);
      }
      const manifest = await response.json();
      const builtFiles = Object.values(manifest).flatMap(({ file, css = [], assets = [] }) => [
        file,
        ...css,
        ...assets,
      ]);
      const paths = [...new Set([...APP_SHELL, ...builtFiles])];
      const cache = await caches.open(CACHE_NAME);
      await cache.addAll(
        paths.map(
          (path) => new Request(new URL(path, self.registration.scope), { cache: "reload" })
        )
      );
      await self.skipWaiting();
    })()
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((cacheNames) =>
        Promise.all(
          cacheNames
            .filter(
              (cacheName) => cacheName.startsWith("javanoffice-pwa-") && cacheName !== CACHE_NAME
            )
            .map((cacheName) => caches.delete(cacheName))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const requestUrl = new URL(request.url);
  if (requestUrl.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const responseCopy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, responseCopy));
          }
          return response;
        })
        .catch(async () => {
          const cachedPage = await caches.match(request, { ignoreVary: true });
          if (cachedPage) return cachedPage;
          return (await caches.match("./index.html")) || Response.error();
        })
    );
    return;
  }

  event.respondWith(
    caches.match(request, { ignoreVary: true }).then((cachedResponse) => {
      const networkResponse = fetch(request)
        .then((response) => {
          if (response.ok) {
            const responseCopy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, responseCopy));
          }
          return response;
        })
        .catch(() => cachedResponse || Response.error());
      return cachedResponse || networkResponse;
    })
  );
});
