# Bambú Restaurante Bar: cómo usar las páginas

Hay cuatro propuestas, hechas con React y Vite. El 3D usa Three.js.

| Página | Carpeta | Qué tiene |
|---|---|---|
| Bosque de bambú | `sitio/` | Página principal. Bosque animado y copa 3D en la portada: al tocar un trago se sirve. |
| Molcajete | `propuestas/molcajete/` | El molcajete en 3D se arma mientras bajas. |
| Copa | `propuestas/copa/` | La copa en 3D cambia de bebida mientras bajas. |
| Sobremesa | `propuestas/sobremesa/` | Elegante y oscura, con las fotos como protagonistas. Abre con una animación del logo. Sin 3D. |

Lo que comparten (menú, datos del negocio y piezas repetidas) está en `comun/`.

## Verlas en tu computadora

Necesitas Node.js 22.12 o más nuevo. En esta carpeta, la primera vez:

```
npm install
```

Después, la que quieras ver:

| Comando | Página | Dirección |
|---|---|---|
| `npm run dev` | Bosque | http://localhost:5173 |
| `npm run dev:molcajete` | Molcajete | http://localhost:5174 |
| `npm run dev:copa` | Copa | http://localhost:5175 |
| `npm run dev:sobremesa` | Sobremesa | http://localhost:5176 |

Los cambios se ven al guardar. Para apagar, Ctrl+C.

## Cambiar datos

- **WhatsApp, teléfonos, horarios, temporada y cenas de Navidad:** `comun/config.js`. Vale para todas las páginas.
- **Platillos y precios:** `comun/menu.json`. Vale para todas las páginas y el menú impreso. Si cambias el nombre de un platillo, busca también el nombre viejo en `sitio/src`, `propuestas` y `comun/datos.js`: algunos se destacan fuera del menú.
- **Menú impreso:** `python menu/generar.py` rehace `menu/menu.html`. El PDF y las imágenes de `menu/` se exportaron desde esa página.

## Dónde está cada cosa

| Qué | Dónde (dentro de cada página) |
|---|---|
| Componentes | `src/App.jsx` y, en el bosque, `src/componentes/` |
| Escenas 3D (menos Sobremesa) | `src/escenas/` |
| Animación de inicio (solo Sobremesa) | `src/Splash.jsx` |
| Estilos | `src/css/` |
| Imágenes | `public/img/` |
| Título, descripción y `noindex` | `index.html` |

## Probar sin cambiar nada

Agrega esto al final de la dirección:

- `?temporada=diciembre` (o `septiembre`, `octubre`, `normal`): muestra esa temporada.
- `#visita` (solo en Sobremesa): entra directo, sin la animación de inicio.
- `?menu=bar` (solo en el bosque): abre el menú en esa pestaña.

## Publicar

1. Llena `comun/config.js` con los datos reales.
2. En el `index.html` de la página elegida, borra la línea `<meta name="robots" content="noindex">` para que Google la pueda mostrar.
3. Corre `npm run build`. Cada página queda lista en su carpeta `dist/`.
4. Sube solo el contenido de ese `dist/` (por ejemplo, `sitio/dist/`). Funciona en cualquier carpeta del hosting.
5. Revisa que el hosting comprima los archivos (gzip o brotli).

Si después cambias un dato, repite los pasos 3 y 4. Para revisar el resultado antes de subirlo: `npm run preview`, `npm run preview:molcajete`, `npm run preview:copa` o `npm run preview:sobremesa`.

El diseño y sus decisiones están en `direccion.md`.
