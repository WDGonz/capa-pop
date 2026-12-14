# Capa Pop · Tienda 3D

Sitio web de **Capa Pop**: llaveros, objetos útiles y mini figuras impresas en 3D.
Está construido a partir de los bocetos de Figma *"Capa Pop — Tienda 3D"* y funciona como una vista previa: el carrito, los filtros y los formularios andan, pero no se cobra ni se envía nada.

## Qué incluye

- **Inicio:** portada con figuras de vóxeles en 3D (Three.js) que se "imprimen capa por capa" y siguen el mouse. Con doble clic se vuelven a imprimir.
- **Catálogo:** 50 productos en 9 páginas, incluida una línea de figuras anime y chibi originales, con filtros por categoría, orden por precio o nombre y paginación de 6 en 6.
- **Carrito:** agregar con animación, cambiar cantidades, eliminar y ver totales. Se guarda en el navegador (`localStorage`).
- **Datos de entrega:** formulario con validación y resumen del pedido.
- **Personalizados y Contacto:** formularios con validación y mensaje de confirmación.
- **Modo claro/oscuro:** botón en la barra superior. Recuerda la elección y respeta la preferencia del sistema.
- Tarjetas con inclinación 3D, animaciones de entrada y diseño adaptado a celular. Respeta `prefers-reduced-motion`.

## Estructura

```
capa-pop/
├── index.html          # Todas las vistas (navegación por #inicio, #catalogo, #carrito, #entrega, #personalizados, #contacto)
├── css/styles.css      # Estilos, paleta clara y oscura
├── js/theme.js         # Aplica el tema antes de pintar la página
├── js/productos.js     # Datos del catálogo (editá acá productos y precios)
├── js/musica.js        # Música del sitio (Web Audio, se activa con el botón de sonido)
├── js/app.js           # Carrito, catálogo, formularios, modo oscuro y escena 3D
└── assets/
    ├── favicon.svg
    └── img/            # Fotos de producto (<id>.jpg)
```

No hace falta compilar nada: es HTML, CSS y JavaScript puro. Three.js r128 y la fuente Inter se cargan desde CDN.

## Verlo en tu computadora

Abrí `index.html` en el navegador, o levantá un servidor local:

```bash
npx serve .
# o
python3 -m http.server 8000
```

## Subirlo a GitHub

```bash
cd capa-pop
git init
git add .
git commit -m "Primera versión de Capa Pop"
git branch -M main
git remote add origin https://github.com/<tu-usuario>/capa-pop.git
git push -u origin main
```

### Publicarlo con GitHub Pages

1. En el repositorio, entrá a **Settings → Pages**.
2. En **Build and deployment**, elegí **Deploy from a branch**, rama `main` y carpeta `/ (root)`.
3. Guardá. En un par de minutos el sitio queda en `https://<tu-usuario>.github.io/capa-pop/`.

## Cómo editar

- **Productos y precios:** `js/productos.js`. Cada producto tiene `id` (que también es el nombre de la imagen en `assets/img/`), `n` (nombre), `c` (categoría: `ll` llaveros, `ob` objetos útiles, `mf` mini figuras, `an` anime y chibi, `he` héroes) y `p` (precio en pesos).
- **Colores:** variables al principio de `css/styles.css` (`:root` para el modo claro y `:root[data-mode=dark]` para el oscuro).
- **Figuras 3D:** `MODELS` y `SCENES` en `js/app.js`. Cada figura se dibuja como una grilla de letras (cada letra es un color de `PAL`).

## Fotos de la línea anime

Las fotos de la línea anime y chibi, de los héroes y villanos y de las mini figuras, llaveros y objetos útiles agregados después de los bocetos son renders 3D de diseños originales (no de series con derechos de autor). Sirven como imagen de muestra hasta tener fotos de las piezas impresas.

## Próximos pasos para una tienda real

- Conectar el pago (por ejemplo Mercado Pago) y el cálculo de envío.
- Enviar los formularios a un servicio (Formspree, Netlify Forms o un backend propio).
- Reemplazar las fotos y precios de ejemplo por los definitivos.

## Música

El botón con el parlante del encabezado activa "Capa por capa", un tema original estilo opening de anime con sonido de 16 bits (172 BPM, estrofa y estribillo de 8 compases cada uno). Está compuesto y sintetizado en vivo con Web Audio en `js/musica.js`, así que no hay archivos de audio. Viene apagado y solo suena cuando el visitante lo activa. Para cambiar la melodía, los acordes o el tempo, editá las constantes `MEL`, `CH` y `BPM` al principio de ese archivo.
