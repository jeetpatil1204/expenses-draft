
// Expenses Draft Service Worker

const CACHE_NAME = "expenses-draft-v1";

const FILES_TO_CACHE = [
    "./index.html",
    "./style.css",
    "./script.js",
    "./manifest.json",
    "./icon-192.png",
    "./icon-512.png"
];

// Install Service Worker

self.addEventListener("install", event => {

    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => {
                return cache.addAll(FILES_TO_CACHE);
            })
            .then(() => self.skipWaiting())
    );

});

// Activate Service Worker

self.addEventListener("activate", event => {

    event.waitUntil(
        caches.keys().then(keys => {

            return Promise.all(
                keys
                    .filter(key =>
                        key.startsWith("expenses-draft-") &&
                        key !== CACHE_NAME
                    )
                    .map(key => caches.delete(key))
            );

        }).then(() => self.clients.claim())
    );

});

// Offline Functionality

self.addEventListener("fetch", event => {

    if (
        event.request.method !== "GET" ||
        new URL(event.request.url).origin !== self.location.origin
    ) return;

    event.respondWith(

        fetch(event.request)

            .then(response => {

                if (response.ok) {

                    const copy = response.clone();

                    caches.open(CACHE_NAME)
                        .then(cache => {
                            return cache.put(event.request, copy);
                        })
                        .catch(console.error);
                }

                return response;

            })

            .catch(async () => {

                const cached = await caches.match(event.request);

                if (cached) return cached;

                if (event.request.mode === "navigate") {
                    return caches.match("./index.html");
                }

                return Response.error();

            })
    );

});
