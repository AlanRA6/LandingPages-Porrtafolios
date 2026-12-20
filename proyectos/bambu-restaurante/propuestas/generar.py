# Genera propuestas/molcajete/index.html y propuestas/copa/index.html
# con los platillos y precios de menu/datos.py.   Uso: python generar.py
import html
import runpy
import struct
from pathlib import Path

AQUI = Path(__file__).resolve().parent
menu = {k: (t, g) for k, t, g in runpy.run_path(str(AQUI.parent / 'menu' / 'datos.py'))['menu']}
E = html.escape

MAPA = 'https://www.google.com/maps/search/?api=1&amp;query=Emiliano+Zapata+65%2C+Progreso+de+Obreg%C3%B3n%2C+Hidalgo'
FACE = 'https://www.facebook.com/search/top?q=Restaurante%20Bambu%20Progreso%20de%20Obreg%C3%B3n'


def tam(ruta):
    b = ruta.read_bytes()[:40]
    tipo = b[12:16]
    if tipo == b'VP8X':
        return int.from_bytes(b[24:27], 'little') + 1, int.from_bytes(b[27:30], 'little') + 1
    if tipo == b'VP8L':
        n = struct.unpack('<I', b[21:25])[0]
        return (n & 0x3FFF) + 1, ((n >> 14) & 0x3FFF) + 1
    w, h = struct.unpack('<HH', b[26:30])
    return w & 0x3FFF, h & 0x3FFF


def img(p, n, alt, extra='loading="lazy"'):
    w, h = tam(AQUI / p / 'img' / f'{n}.webp')
    return f'<img src="img/{n}.webp" width="{w}" height="{h}" alt="{alt}" {extra}>'


def lista(rows):
    s = '<ul class="lista">'
    for r in rows:
        d = f'<p>{E(r[2])}</p>' if len(r) > 2 else ''
        s += f'<li><div><span>{E(r[0])}</span><b>${r[1]}</b></div>{d}</li>\n'
    return s + '</ul>\n'


def grupo(g, nivel=3):
    t, rows, nota = g
    return ('<div class="grupo">' + (f'<h{nivel}>{E(t)}</h{nivel}>' if t else '')
            + (f'<p class="nota">{E(nota)}</p>' if nota else '') + lista(rows) + '</div>\n')


def plegable(k, abierto=False):
    t, gs = menu[k]
    return (f'<details{" open" if abierto else ""}><summary><h3>{E(t)}</h3></summary>\n<div class="dentro">'
            + ''.join(grupo(g, 4) for g in gs) + '</div></details>\n')


def wa(texto, msg, clase='boton'):
    return f'<a class="{clase}" href="#visita" data-whatsapp="{msg}">{texto}</a>'


def epoca(k, t, d, extra=''):
    return f'<li data-epoca="{k}"><h3>{t}</h3><p>{d}</p>{extra}</li>\n'


CENAS = ('<div id="cenas" hidden><p>Cenas por pedido: pastas, lomo, pierna y costillas de cerdo, pavo relleno, salmón, '
         'camarones y ensaladas.</p>' + wa('Pedir mi cena', 'Hola, quiero pedir una cena de Navidad o Año Nuevo.') + '</div>')
EPOCAS = ('<ul class="epocas">\n'
          + epoca('septiembre', 'Septiembre', 'Mes patrio: decoración tricolor y sabores como el chile en nogada.')
          + epoca('octubre', 'Octubre', 'Llega Halloween y el lugar se transforma para la temporada.')
          + epoca('diciembre', 'Diciembre', 'Navidad y Año Nuevo: reuniones, posadas y brindis en la mesa.', CENAS)
          + '</ul>')
DATOS = f'''<dl class="datos">
      <div><dt>Dirección</dt><dd>Emiliano Zapata #65, Col. Centro<br>Progreso de Obregón, Hgo.<br><a href="{MAPA}" target="_blank" rel="noopener">Cómo llegar</a></dd></div>
      <div><dt>Horarios</dt><dd id="dato-horarios">Por confirmar</dd></div>
      <div><dt>Reservaciones</dt><dd id="dato-telefonos">Teléfono por confirmar</dd></div>
      <div><dt>Redes</dt><dd><a href="{FACE}" target="_blank" rel="noopener">Restaurante Bambu en Facebook</a></dd></div>
    </dl>
    <div class="acciones">{wa('Reservar mesa', 'Hola, quiero reservar una mesa en Bambú.')}{wa('Preguntar por un evento', 'Hola, quiero información para un evento en Bambú.', 'boton linea')}</div>
    <p class="nota" id="aviso-whatsapp">El WhatsApp está por confirmar. Mientras tanto, búscanos en Facebook.</p>'''


def pagina(p, titulo, desc, color, fuente, cuerpo, extra=''):
    doc = f'''<!doctype html>
<html lang="es-MX" data-temporada="normal">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{titulo}</title>
<meta name="description" content="{desc}">
<!-- Quitar esta línea cuando se publique la versión final -->
<meta name="robots" content="noindex">
<meta name="theme-color" content="{color}">
<meta property="og:title" content="Bambú Restaurante Bar">
<meta property="og:description" content="{desc}">
<meta property="og:image" content="img/compartir.jpg">
<link rel="icon" href="img/icono.png">
<link rel="preload" href="fonts/{fuente}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="css/estilos.css">
</head>
<body>
<a class="saltar" href="#carta">Saltar al menú</a>
{cuerpo}
<script src="js/config.js"></script>
<script src="js/base.js"></script>
<script type="module" src="js/escena.js"></script>{extra}
</body>
</html>
'''
    (AQUI / p / 'index.html').write_text(doc, encoding='utf-8', newline='\n')


LOGO = '<a class="marca" href="#inicio"><img src="img/logo.webp" width="900" height="706" alt="Bambú Restaurante Bar, ir al inicio"></a>'
NAV = '<nav aria-label="Principal"><a href="#carta">Menú</a><a href="#temporadas">Temporadas</a><a href="#visita">Visítanos</a></nav>'
PIE = '<footer>\n  <img src="img/logo.webp" width="900" height="706" alt="Logo de Bambú Restaurante Bar" loading="lazy">\n  <p>Progreso de Obregón, Hidalgo. Espacio libre de humo. Venta de alcohol solo a mayores de 18 años. Evita el exceso.</p>\n</footer>'

# ---------------------------------------------------------------- Molcajete
esp, cortes, mar = menu['carnes'][1]
# La salsa va primero porque se sirve en la piedra vacía (mismo orden que js/escena.js)
ingredientes = ['Salsa de chipotle', 'Arrachera', 'Camarones', 'Chistorra', 'Cebollitas', 'Aguacate', 'Queso panela']
pasos = ''.join(f'<li class="paso nombre"><h2>{n}</h2></li>\n' for n in ingredientes)
otras = ''.join(f'<li><h3>{E(n)}</h3><p>{E(d)}.</p><b>${x}</b></li>\n' for n, x, d in esp[1][1:])

pagina('molcajete', 'Molcajete Bambú | Bambú Restaurante Bar, Progreso de Obregón',
       'Arrachera, camarones, chistorra y queso panela en un solo molcajete. Emiliano Zapata 65, Progreso de Obregón, Hidalgo.',
       '#A01A2E', 'dela-gothic-one-latin-400-normal.woff2', f'''
<header class="cabecera">{LOGO}{NAV}</header>
{wa('Reservar', 'Hola, quiero reservar una mesa en Bambú.', 'boton chico flota')}

<main>
<section class="acto" id="inicio" aria-label="Molcajete Bambú">
  <div class="marco">
    <ol class="pasos">
      <li class="paso inicio activo">
        <h1>Siete antojos en una sola piedra</h1>
        <div class="pie-hero">
          <p>Molcajete Bambú, <b>$350</b>. Baja para ver todo lo que trae.</p>
          <div class="acciones">{wa('Reservar mesa', 'Hola, quiero reservar una mesa en Bambú.')}<a class="boton linea" href="#carta">Ver el menú</a></div>
        </div>
      </li>
{pasos}      <li class="paso final">
        <h2>Y a la mesa</h2>
        <div class="pie-hero">
          <p>Molcajete Bambú, <b>$350</b>. Arrachera, camarones empanizados, chistorra, cebollitas, aguacate, queso panela y salsa de chipotle.</p>
          <div class="acciones">{wa('Reservar mesa', 'Hola, quiero reservar una mesa en Bambú.')}</div>
          <p class="nota">Ilustración 3D. La presentación del platillo puede variar.</p>
        </div>
      </li>
    </ol>
    <canvas id="lienzo" aria-hidden="true"></canvas>
    <span class="etiqueta" aria-hidden="true"></span>
  </div>
</section>

<section class="otras" aria-labelledby="t-otras">
  <h2 id="t-otras">También son de la casa</h2>
  <canvas id="pina" aria-hidden="true"></canvas>
  <ul>
{otras}  </ul>
</section>

<section class="carta" id="carta">
  <div class="carta-cabeza">
    <h2>El menú</h2>
    <p>Precios en pesos mexicanos, sujetos a cambio.</p>
  </div>
  <div class="carta-cuerpo">
    <div class="abierta">
{grupo(cortes)}{grupo(mar)}    </div>
    <div class="cerradas">
{plegable('entradas', True)}{plegable('desayunos')}{plegable('infantil')}{plegable('bebidas')}{plegable('bar')}    </div>
  </div>
</section>

<section class="mesa">
  <figure class="grande">{img('molcajete', 'hamburguesas', 'Dos hamburguesas con jalapeño, papas y dos bebidas')}</figure>
  <figure>{img('molcajete', 'salon', 'Mesas con mantel rojo entre troncos y helechos')}</figure>
  <figure>{img('molcajete', 'pastel', 'Pastel helado con chocolate y dos cafés')}</figure>
  <p>Hay desayunos con refil de café, menú infantil y pastel helado para la sobremesa.</p>
</section>

<section class="temporadas" id="temporadas">
  <h2>Temporadas</h2>
  <p>Bambú cambia con las temporadas y saca cosas nuevas. Pregunta qué hay ahora.</p>
  {EPOCAS}
</section>

<section class="visita" id="visita">
  <figure>{img('molcajete', 'entrada', 'Entrada de Bambú con su letrero y un bambú alto junto a la puerta')}</figure>
  <div>
    <h2>Visítanos</h2>
    <p>Cumpleaños, comidas de trabajo, presentaciones o una tarde cualquiera. Cuéntanos la fecha y cuántos serán.</p>
    {DATOS}
  </div>
</section>
</main>
{PIE}''', '\n<script type="module" src="js/pina.js"></script>')

# ---------------------------------------------------------------- Copa
precios = {r[0]: (r[1], g[0]) for g in menu['bar'][1] for r in g[1]}
base = ['Margarita', 'Paloma', 'Tequila sunrise', 'Mojito', 'Vampiro']
fichas = ''.join(f'<li class="ficha{" activa" if i == 0 else ""}"><h2>{n}</h2><p><b>${precios[n][0]}</b></p></li>\n' for i, n in enumerate(base))
indice = ''.join(f'<li><button type="button"{" aria-current=true" if i == 0 else ""}>{n}</button></li>' for i, n in enumerate(base))

pagina('copa', 'La barra de Bambú | Restaurante Bar en Progreso de Obregón',
       'Margaritas, palomas, mojitos y cerveza en la barra de Bambú. Emiliano Zapata 65, Progreso de Obregón, Hidalgo.',
       '#17503B', 'shrikhand-latin-400-normal.woff2', f'''
<header class="cabecera">{LOGO}{NAV}</header>
{wa('Reservar', 'Hola, quiero reservar una mesa en Bambú.', 'boton chico flota')}

<main>
<section class="acto" id="inicio" aria-label="Tragos de la barra">
  <div class="marco">
    <canvas id="lienzo" aria-hidden="true"></canvas>
    <div class="capa">
      <div class="saludo">
        <h1>¿Qué te servimos?</h1>
        <ol class="fichas">
{fichas}        </ol>
        <div class="acciones">{wa('Reservar mesa', 'Hola, quiero reservar una mesa en Bambú.')}<a class="boton linea" href="#carta">Ver la barra</a></div>
      </div>
      <ol class="indice" aria-label="Cambiar de trago">{indice}</ol>
    </div>
  </div>
</section>

<section class="barra" id="carta">
  <div class="barra-cabeza">
    <h2>Toda la barra</h2>
    <p>Precios en pesos mexicanos, sujetos a cambio. Las copas de arriba son ilustraciones 3D; la presentación puede variar.</p>
  </div>
  <div class="barra-lista">
{''.join(grupo(g) for g in menu['bar'][1])}  </div>
  <div class="vitrina" aria-hidden="true"><p></p></div>
</section>

<section class="foto-barra">
  <figure>{img('copa', 'barra', 'Barra de madera con el letrero de Bambú Restaurante Bar y repisas de botellas')}</figure>
  <figure>{img('copa', 'tequila', 'Tequila y un trago tricolor frente al menú de Bambú')}</figure>
</section>

<section class="cocina">
  <h2>Y para acompañar</h2>
  <div>
{plegable('entradas', True)}{plegable('carnes')}{plegable('desayunos')}{plegable('infantil')}{plegable('bebidas')}  </div>
</section>

<section class="temporadas" id="temporadas">
  <h2>Temporadas</h2>
  <p>Bambú cambia con las temporadas y saca cosas nuevas. Pregunta qué hay ahora.</p>
  {EPOCAS}
</section>

<section class="visita" id="visita">
  <div>
    <h2>Te guardamos lugar</h2>
    <p>Cumpleaños, comidas de trabajo, presentaciones o una noche cualquiera. Cuéntanos la fecha y cuántos serán.</p>
    {DATOS}
  </div>
</section>
</main>
{PIE}''')
print('listo')
