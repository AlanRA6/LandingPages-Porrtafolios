# Bambú Restaurante Bar: cómo usar las páginas

Hay tres propuestas. Cada carpeta funciona sola y se puede subir tal cual.

| Página | Carpeta | Qué tiene |
|---|---|---|
| Bosque de bambú | `sitio/` | Página principal. Bosque animado y copa 3D en la portada: al tocar un trago se sirve. |
| Molcajete | `propuestas/molcajete/` | El molcajete en 3D se arma mientras bajas. |
| Copa | `propuestas/copa/` | La copa en 3D cambia de bebida mientras bajas. |

## Verlas en tu computadora

Las páginas con 3D no abren con doble clic: necesitan un servidor local. Desde la carpeta raíz del repositorio:

```
python -m http.server 8765 --bind 127.0.0.1 --directory proyectos/bambu-restaurante
```

Luego abre en el navegador:

- http://127.0.0.1:8765/sitio/
- http://127.0.0.1:8765/propuestas/molcajete/
- http://127.0.0.1:8765/propuestas/copa/

Para apagar el servidor, presiona Ctrl+C en la terminal. Si ves una versión vieja, recarga con Ctrl+F5.

## Cambiar datos

Cada página tiene su `js/config.js`. Es lo único que hay que editar para los datos que cambian:

| Campo | Qué hace |
|---|---|
| `whatsapp` | 10 dígitos sin espacios. Con número, los botones de reservar abren WhatsApp. |
| `telefonos`, `horarios` | Texto que aparece en "Visítanos". Vacío: dice "por confirmar". |
| `temporada` | `auto` (según el mes), `septiembre`, `octubre`, `diciembre` o `normal`. |
| `cenasNavidad` | `true` solo si el restaurante confirma las cenas de Navidad y Año Nuevo. |

- **Precios del menú:**
  - En las propuestas salen de `menu/datos.py`. Después de editarlo, corre `python propuestas/generar.py` para regenerarlas (no edites su `index.html` a mano).
  - En `sitio/` están escritos en `sitio/index.html`, incluidos los de los tragos de la copa (`data-precio`).
- **Menú impreso:** también sale de `menu/datos.py`, y `python menu/generar.py` rehace `menu/menu.html`. El PDF y las imágenes de `menu/` se exportaron desde esa página.

## Probar sin cambiar nada

Agrega esto al final de la dirección:

- `?temporada=diciembre` (o `septiembre`, `octubre`, `normal`): muestra esa temporada.
- `?menu=bar` (solo en `sitio/`): abre el menú en esa pestaña.
- El botón redondo de abajo a la izquierda pausa las animaciones.

## Antes de publicar

1. Llena `js/config.js` con los datos reales.
2. En el `index.html` de la página elegida, borra la línea `<meta name="robots" content="noindex">` para que Google la pueda mostrar.
3. Sube solo la carpeta de esa página (por ejemplo, el contenido de `sitio/`).
4. Revisa que el hosting comprima los archivos (gzip o brotli). Así el motor 3D baja de 561 KB a unos 140 KB.

El diseño y sus decisiones están en `direccion.md`.
