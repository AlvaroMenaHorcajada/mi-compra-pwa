"use strict";

/* ============================================================
   Mi compra · service worker
   ------------------------------------------------------------
   Guarda los ficheros de la app en una caché para que funcione
   sin conexión. Estrategia: primero la caché y, si no hay nada,
   la red.

   IMPORTANTE: cada vez que modifiques index.html, styles.css,
   app.js, el manifest o los iconos, cambia VERSION_CACHE
   (mi-compra-v1 -> mi-compra-v2) para que se actualice.
   ============================================================ */

const VERSION_CACHE = "mi-compra-v1";

// Todo lo que la app necesita para arrancar sin conexión.
const ARCHIVOS_APP = [
  "./",
  "./index.html",
  "./styles.css",
  "./app.js",
  "./manifest.webmanifest",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-192.png",
  "./icons/icon-maskable-512.png",
];

// Instalación: descargamos y guardamos todos los ficheros.
self.addEventListener("install", (evento) => {
  evento.waitUntil(
    caches
      .open(VERSION_CACHE)
      .then((cache) => cache.addAll(ARCHIVOS_APP))
      .then(() => self.skipWaiting())
  );
});

// Activación: borramos las cachés de versiones anteriores.
self.addEventListener("activate", (evento) => {
  evento.waitUntil(
    caches
      .keys()
      .then((claves) =>
        Promise.all(
          claves
            .filter((clave) => clave !== VERSION_CACHE)
            .map((clave) => caches.delete(clave))
        )
      )
      .then(() => self.clients.claim())
  );
});

// Peticiones: respondemos desde la caché y, si no está, desde la red.
self.addEventListener("fetch", (evento) => {
  const solicitud = evento.request;

  // Solo nos interesan peticiones GET de nuestro propio dominio.
  if (solicitud.method !== "GET") return;

  const url = new URL(solicitud.url);
  if (url.origin !== self.location.origin) return;

  evento.respondWith(
    caches.match(solicitud).then((respuestaCache) => {
      if (respuestaCache) return respuestaCache;

      return fetch(solicitud)
        .then((respuestaRed) => {
          // Guardamos una copia de los ficheros nuevos que vayamos
          // encontrando (por ejemplo, una página visitada después).
          if (respuestaRed.ok) {
            const copia = respuestaRed.clone();
            caches.open(VERSION_CACHE).then((cache) => cache.put(solicitud, copia));
          }
          return respuestaRed;
        })
        .catch(() => {
          // Sin conexión y sin caché: si es una navegación,
          // devolvemos la página principal de la app.
          if (solicitud.mode === "navigate") {
            return caches.match("./index.html");
          }
          return Response.error();
        });
    })
  );
});
