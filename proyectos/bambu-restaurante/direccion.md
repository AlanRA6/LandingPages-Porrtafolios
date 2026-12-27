# Dirección de diseño: Bambú Restaurante Bar

Estado: **aprobada y construida**, con permiso del restaurante. Teléfonos, horarios y cenas navideñas pendientes.

## Concepto
Un jardín de bambú en el centro de Progreso de Obregón, que acompaña del café de la mañana a la copa de la noche.

La página avanza como un día en el lugar: desayunos, comida, especialidades, barra. El fondo empieza claro (crema) y se oscurece hasta el negro del logo.

## Paleta

| Uso | Color | Origen | Contraste |
|---|---|---|---|
| Fondo oscuro | `#11120E` | negro del logo y del menú, apenas cálido | |
| Fondo claro y texto sobre oscuro | `#FBF5DC` | crema del logo | 17.2:1 con el oscuro |
| Verde bambú | `#A9BD8E` | tallos del logo y cintillos del menú | 9.3:1 sobre oscuro |
| Verde profundo (texto sobre crema) | `#4A5A38` | derivado del verde | 6.8:1 sobre crema |
| Dorado (detalles y precios) | `#C9A45C` | portada del menú | 8.0:1 sobre oscuro; no usar sobre crema |
| Rojo mantel (solo temporada) | `#9E1B2F` | manteles y volante navideño | 7.2:1 con crema |

## Tipografías
- **Gloock** para títulos: serif de alto contraste, cercana a las letras del logo.
- **Figtree** para texto, menú y botones.

## Acción principal
**Reservar o pedir por WhatsApp**, con mensaje ya escrito. Secundarias: ver menú y cómo llegar.
Mientras no haya número en `sitio/js/config.js`, los botones llevan a "Visítanos".

## Secciones y fotos

| # | Sección | Foto (`referencias/3-fotos/`) | Notas |
|---|---|---|---|
| 1 | Portada: nombre, frase, WhatsApp | `lugarporfuera.jpeg` | La mejor foto. Recortar para quitar la lona azul del techo |
| 2 | El lugar | `lugar por dentro.jpeg` o fondo de `taza.jpeg` | Enderezar y recortar calentador y letreros |
| 3 | Desayunos | `platillo1.jpeg`, `taza.jpeg` | Incluyen refil de café. El fondo de `platillo1` se ve retocado: recortar cerrado |
| 4 | Comida y especialidades | `platillo3.jpeg`, `platillo with logo` (`platillo con logo.jpeg`), `platillo2.jpeg` | En `platillo2` recortar el cigarro |
| 5 | Barra y coctelería | `barra.jpeg`, `botella con logo.jpeg` | En `barra` recortar cable, monitor y refrigerador |
| 6 | Menú completo | sin fotos | En HTML por categorías, no el PDF de 28 MB |
| 7 | Eventos y reservaciones | **falta foto** | Ver abajo |
| 8 | Temporada: cenas de Navidad y Año Nuevo | sin usar el volante como imagen | Texto en HTML; se oculta sola después del 31 de diciembre |
| 9 | Visítanos: dirección, mapa, teléfonos, Facebook | `lugarporfuera.jpeg` (recorte) | |

### Fotos que no usaría así
- `ejemplo de reservacion de eventos.jpeg`: se reconocen personas y aparece publicidad de otra marca. Hace falta una foto del salón montado sin gente.
- `platillo4.jpeg` (tabla de quesos): la mesa y el piso no parecen del local. Confirmar que es suya.
- Fotos pequeñas de platillos dentro del PDF: varias parecen de banco de imágenes (algunas con marca de agua ajena). No usarlas. Las de pastel helado, bebida verde y malteada sí parecen propias; conviene pedir los originales.
- Fotos del volante navideño: parecen de plantilla.

### Fotos que faltan
Salón montado para eventos, el lugar de noche con las lámparas encendidas, y dos o tres especialidades (molcajete, piña rellena, un corte).

## Menú (de `Menú Bambú (55.pdf`, 11 páginas)
Entradas, Pastas y sopas, Carnes, Mariscos, Especialidades, Infantil, Desayunos, Postres, Bebidas, Coctelería y cerveza.
Tomar los precios de la **imagen** de cada página: el texto extraído del PDF revuelve algunos (por ejemplo, ron).
Corregir ortografía al pasarlo: Arrachera, Salmón al gusto, Chocolate, a elegir, pechuga, guarniciones, aguacate, plancha.

## Datos verificados
- Dirección: Emiliano Zapata #65, Colonia Centro, Progreso de Obregón, Hidalgo.
- WhatsApp según `Contacto.md` y volante: 772 114 5193.
- Facebook: Restaurante Bambu.

## [PENDIENTE]
1. ¿Hay permiso del restaurante?
2. Teléfonos: el menú dice 772 151 7106 y 738 688 2086; `Contacto.md` dice 772 114 5193. ¿Cuáles van y cuál tiene WhatsApp?
3. Horarios y días de apertura (y hasta qué hora hay desayunos).
4. ¿Los precios del menú están vigentes?
5. ¿Siguen las cenas de Navidad y Año Nuevo este año? ¿Hasta cuándo se puede pedir?
6. Nombre oficial: el logo dice "Restaurante"; el menú y el letrero, "Restaurante Bar".
7. Enlace de Google Maps y de Facebook.
8. Logo en PNG transparente o vectorial (el actual es un JPEG con fondo negro).

## Cambio de dirección (2026-12-12, v3): manda sobre lo anterior
Referencia del usuario: `referencias/1-inspiracion/idea1.mp4`. Estilo oscuro y cinematográfico con brillos ámbar, titulares grandes en Instrument Serif con cursiva dorada, fotos flotantes, pantalla de carga, menú flotante, carta en tarjetas y movimiento abundante. Se conservan colores, logo, contenido y temporadas. Versiones anteriores en `versiones/`.

## Ambientación (2026-12-12)
- Toda la página ambientada como un bosque de bambú que se entrelaza con textos y fondo (css/bosque.css y js/bosque.js).
- Se descartó la versión "un día entre bambú" (guardada en versiones/v4).
- Mini títulos sin guion delante.

## Dos propuestas más, con 3D (2026-12-20)
Están en `propuestas/` y conviven con el bosque de `sitio/`. Las tres tienen identidad distinta.
- `molcajete/`: mantel rojo y piedra. El Molcajete Bambú se desarma con el scroll y cada ingrediente cae en su lugar; abajo, una piña rellena en 3D.
- `copa/`: una copa que se vacía y se vuelve a llenar con cada trago; después acompaña la lista de la barra (solo en pantallas anchas).
- Los modelos 3D son código propio, sin archivos descargados. Son ilustración: la página avisa que la presentación puede variar.
- El HTML sale de `menu/datos.py` con `python -I propuestas/generar.py`; no editar los `index.html` a mano.

## Portada del bosque con copa 3D (2026-12-20)
Se quitaron las 4 fotos circulares de la portada de `sitio/` y entró la copa 3D de `propuestas/copa`, más pequeña y sobre el bosque (`js/copa.js`, `css/copa.css`). Cambia solo al elegir un trago de la lista (se vacía y se vuelve a servir); el scroll es normal y la copa sigue al mouse. Los precios de esa lista están en `index.html`. `versiones/v6`: con fotos circulares. `versiones/v7`: copa que cambiaba con el scroll.

## Rendimiento (2026-12-20)
Sin cambios visuales. La copa se arma por partes y precompila todo al entrar (`js/copa.js`). Las animaciones del bosque se pausan en las secciones que no se ven (clase `lejos`). Hay fotos de 800 px con `srcset` y logos de 240 y 600 px. Las fotos del menú bajan solo al abrir su pestaña (script en línea después de `.vistas`). Versión anterior en `versiones/v8`.

## Paso a React (2026-12-26)
Las tres páginas pasaron de HTML y JavaScript puros a React con Vite, a petición del usuario y sin cambios de diseño. Las rutas `js/`, `css/` e `img/` que se mencionan arriba ahora son `src/escenas/`, `src/css/` y `public/img/`. Menú y datos en `comun/`. La versión sin React está en el commit `04970e1`.

## Propuesta Sobremesa (2026-12-26)
En `propuestas/sobremesa/`. Referencia de estilo del usuario: `referencias/1-inspiracion/estilo-elegante-oscuro/`; se tomó el estilo, no la página ni sus textos.
- **De la referencia:** negro y grafito alternados, títulos finos en mayúsculas, caligrafía dorada, líneas delgadas, pies de foto beige y tarjeta clara al final.
- **Propio de Bambú:** los aros de la portada nacen del letrero redondo de la barra y las fotos se abren en círculo.
- **Tipografías:** Jost y Italianno.
- **Fotos:** las mismas del restaurante, igualadas a una luz cálida y oscura. En la barra se oscurecieron el monitor, los cables y el refrigerador; en la mesa se borró un cigarro.
- Sin 3D.
- **Animación de inicio:** el logo se arma con sus propias piezas (cañas, hojas, copa, gota, letras) y el fondo se cierra en círculo hasta ser el letrero de la barra. Tiempos y orden en `src/Splash.jsx`; si cambia la foto de portada hay que ajustar `LETRERO`. Se salta con un toque o una tecla y no sale con movimiento reducido.
