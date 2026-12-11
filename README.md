# Luxe JM Perfumes — PWA catálogo

Landing mobile-first construida con HTML5, Bootstrap 5, CSS, JavaScript y JSON. Incluye manifest y Service Worker.

## Probar en local
No abras `index.html` directamente con doble clic: `fetch()` y el Service Worker requieren un servidor local.

Con Python instalado, desde esta carpeta ejecutá:

```bash
python -m http.server 8000
```

Después abrí `http://localhost:8000`.

También podés usar la extensión Live Server de VS Code.

## Publicar
Subí la carpeta completa a GitHub Pages, Netlify o un hosting que sirva HTTPS. El Service Worker necesita HTTPS (localhost sirve para desarrollo).

## Actualizar perfumes
El catálogo se carga desde `data/perfumes.json`, que es la base real de perfumes.
La PWA adapta automáticamente sus campos (`nombre`, `marca`, `linea`, `imagen`,
`disponible`, etc.) al componente visual. `products.json` queda como referencia
del modelo inicial y ya no es la fuente activa.

La base real conserva esta estructura:

```json
[
  {
    "id": "eros-najim",
    "name": "Eros Najim",
    "brand": "Versace",
    "category": "disenador",
    "presentation": "Parfum · 50 ml",
    "description": "Descripción breve.",
    "price": null,
    "image": "assets/eros-najim-referencia.jpeg",
    "available": true
  }
]
```

Valores admitidos para `category`: `disenador` y `arabes`. Si `price` es `null` o está vacío, se muestra “Consultar precio”. Si `available` es `false`, el producto no aparece en el catálogo.

Las imágenes pueden ser rutas relativas dentro del proyecto o URLs públicas. Para cientos de productos, conviene comprimir las fotos y usar tamaños optimizados para web.

## WhatsApp
El número de WhatsApp está configurado en `script.js` con código de país y área, sin `+`, espacios ni guiones.

## Cómo trabaja el Service Worker
- Guarda la estructura principal y recursos locales en caché.
- Guarda Bootstrap y las fuentes externas cuando se cargan con conexión.
- Para `data/perfumes.json`, intenta buscar la versión nueva en internet y usa la última copia guardada si no hay conexión.
- Para publicar cambios de archivos de la app, aumentá `CACHE_NAME` en `service-worker.js` (por ejemplo, `luxe-jm-v2`) para renovar la caché.

Nota: el modo offline solo puede mostrar las imágenes que ya se hayan descargado/cacheado. Si luego conectamos un JSON remoto o imágenes externas, habrá que definir también su estrategia de caché.
