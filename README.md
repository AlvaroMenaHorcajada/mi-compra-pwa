# Mi compra

Aplicación web (PWA) para apuntar lo que hay que comprar y tacharlo al meterlo en el carro.
Funciona sin conexión, se puede instalar en el móvil y no usa frameworks ni herramientas de compilación.

## Estructura

```
mi_compra_pwa/
├── index.html              Pantalla única (cabecera, formulario y lista)
├── styles.css              Estilos, modo claro/oscuro y tamaños táctiles
├── app.js                  Lógica, persistencia y pintado de la lista
├── manifest.webmanifest    Datos para instalar la app (nombre, colores, iconos)
├── sw.js                   Service worker: caché y funcionamiento sin conexión
├── icons/                  Iconos de 192 y 512 px (normales y maskable)
└── README.md
```

## Cómo probarla en local

El service worker (modo sin conexión) **solo funciona en `http://localhost` o en HTTPS**;
abrir `index.html` con doble clic no lo activa.

Desde la carpeta del proyecto, con Python:

```bash
python -m http.server 8000
```

O con Node:

```bash
npx serve .
```

Después abre <http://localhost:8000>.

Para comprobar la PWA en Chrome o Edge: DevTools → **Application** → *Manifest* y
*Service Workers*. Marca la casilla **Offline** y recarga: la app debe seguir funcionando
y conservar la lista.

## Publicación en GitHub Pages

1. Sube el proyecto a un repositorio de GitHub.
2. Entra en **Settings → Pages**.
3. En *Source* elige **Deploy from a branch**, rama `main` y carpeta `/ (root)`.
4. La app quedará publicada en `https://usuario.github.io/repositorio/`.

Todas las rutas del proyecto son relativas (`./`), así que funciona igual en la raíz
del dominio o en una subcarpeta.

## Mantenimiento

- Si cambias `index.html`, `styles.css`, `app.js`, el manifest o los iconos, **sube
  `VERSION_CACHE` en `sw.js`** (`mi-compra-v1` → `mi-compra-v2`). Así el navegador
  descarga la versión nueva en lugar de servir la copia antigua.
- Los datos se guardan en `localStorage` con la clave `mi-compra.lista.v1`.
- Las cantidades se limitan a 999 para que la fila no se desborde.
- Un producto repetido se añade como una fila nueva (no se suman cantidades).

## Comprobaciones manuales

- [ ] No se puede añadir un producto vacío ni con solo espacios.
- [ ] El campo se vacía después de añadir y la cantidad vuelve a 1.
- [ ] Al tocar un producto se tacha, se apaga y pasa al final de la lista.
- [ ] Al volver a tocarlo regresa a pendientes.
- [ ] El contador «N pendientes» se actualiza al añadir, marcar y borrar.
- [ ] «Borrar comprados» solo elimina los marcados y está desactivado si no hay ninguno.
- [ ] El botón de papelera borra únicamente su producto.
- [ ] Con la lista vacía aparece el mensaje correspondiente.
- [ ] Al cerrar y reabrir la app, la lista se conserva.
- [ ] Con el sistema en modo oscuro, la interfaz cambia de tema.
- [ ] En DevTools, el manifest es válido, el service worker está activo y la app
      carga con la opción *Offline* marcada.
