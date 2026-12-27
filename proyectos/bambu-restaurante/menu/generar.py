"""Genera menu.html (una .pagina por hoja, 1240x1754) a partir de comun/menu.json."""
import html
import runpy
from pathlib import Path

aqui = Path(__file__).parent
ns = runpy.run_path(str(aqui / 'datos.py'))
g = {t or k: (t, r, n) for k, _, grupos in ns['menu'] for t, r, n in grupos}
por_clave = {k: grupos for k, _, grupos in ns['menu']}
e = html.escape
IMG = '../sitio/public/img/'

def bloque(titulo, rows, nota='', clase=''):
    out = [f'<section class="grupo {clase}">']
    if titulo: out.append(f'<h3>{e(titulo)}</h3>')
    if nota: out.append(f'<p class="nota">{e(nota)}</p>')
    out.append('<ul>')
    for r in rows:
        n, p, d = (list(r) + [''])[:3]
        desc = f'<p>{e(d)}</p>' if d else ''
        out.append(f'<li><div><span class="nombre">{e(n)}</span><i></i><span class="precio">${p}</span></div>{desc}</li>')
    out.append('</ul></section>')
    return ''.join(out)

def pagina(t1, t2, foto, cuerpo, pos='50% 50%', clase='', alto=520):
    return f'''<article class="pagina {clase}">
  <header style="height:{alto}px">
    <img class="foto" src="{IMG}{foto}.webp" style="object-position:{pos}" alt="">
    <img class="sello" src="{IMG}logo.webp" alt="Bambú Restaurante Bar">
    <h2>{t1} <em>{t2}</em></h2>
  </header>
  <div class="cuerpo">{cuerpo}</div>
  <footer>Emiliano Zapata #65, Colonia Centro, Progreso de Obregón, Hidalgo</footer>
</article>'''

des = por_clave['desayunos']
cortes, mar = g['Cortes y carnes'], g['Mariscos']
bar = por_clave['bar']

paginas = [
 f'''<article class="pagina portada">
  <img class="foto" src="{IMG}entrada.webp" alt="">
  <div><img src="{IMG}logo.webp" alt="Bambú Restaurante Bar"><h1>Nuestro <em>menú</em></h1><p>Desayunos, comida y barra</p></div>
  <footer>Emiliano Zapata #65, Colonia Centro, Progreso de Obregón, Hidalgo</footer>
</article>''',
 pagina('Para', 'desayunar.', 'cafe', bloque('', des[0][1], des[0][2]), '50% 62%'),
 pagina('Más', 'desayunos.', 'club-sandwich', bloque('', des[1][1], des[0][2]), '50% 65%'),
 pagina('Para', 'empezar.', 'salon', bloque('', g['Para empezar'][1]), '50% 60%', alto=440),
 pagina('Pastas, sopas', 'y caldos.', 'entrada', bloque('', g['Pastas, sopas y caldos'][1]), '50% 30%', alto=480),
 pagina('Las', 'especialidades.', 'barra', bloque('', g['Especialidades'][1], clase='grande'), '50% 30%', alto=600),
 pagina('Cortes', 'y carnes.', 'salon', bloque('', cortes[1], clase='grande'), '50% 30%', alto=520),
 pagina('Del', 'mar.', 'entrada', bloque('', mar[1], clase='grande') + f'<p class="aviso">{e(mar[2])}</p>', '50% 55%', alto=480),
 pagina('Postres', 'e infantil.', 'pastel', '<div class="dos">' + bloque(*g['Postres']) + bloque(*g['Menú infantil']) + '</div>', '50% 68%', alto=760),
 pagina('Algo', 'fresco.', 'malteada', '<div class="dos">' + bloque(*g['Frías y preparadas']) + bloque(*g['Refrescos y aguas']) + '</div>', '50% 22%', clase='densa', alto=500),
 pagina('De la', 'barra.', 'tequila', '<div class="col">' + ''.join(bloque(*x) for x in bar) + '</div><p class="aviso">Venta solo a mayores de 18 años. Evita el exceso.</p>', '50% 45%', clase='densa barra', alto=330),
]

CSS = '''
@font-face{font-family:Titulo;src:url(../sitio/src/fonts/instrument-serif-400-latin.woff2)}
@font-face{font-family:Titulo;font-style:italic;src:url(../sitio/src/fonts/instrument-serif-400-italic-latin.woff2)}
@font-face{font-family:Figtree;font-weight:400 700;src:url(../sitio/src/fonts/figtree-latin.woff2)}
*{box-sizing:border-box;margin:0;padding:0}
body{background:#333;font-family:Figtree,sans-serif}
.pagina{position:relative;width:1240px;height:1754px;overflow:hidden;background:#0E0D09;color:#FBF5DC;display:flex;flex-direction:column;margin:0 auto 24px}
.pagina>header{position:relative;flex:none}
.foto{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
header::after{content:"";position:absolute;inset:0;background:linear-gradient(rgb(14 13 9/.15) 35%,#0E0D09)}
.sello{position:absolute;z-index:1;top:36px;right:44px;width:210px;filter:drop-shadow(0 2px 3px rgba(0,0,0,.85)) drop-shadow(0 0 22px rgba(0,0,0,.85))}
h1,h2,h3,.nombre{font-family:Titulo,serif;font-weight:400}
em{font-style:italic;color:#D9B369}
h2{position:absolute;z-index:1;left:88px;right:88px;bottom:6px;font-size:112px;line-height:1}
.cuerpo{flex:1;min-height:0;padding:40px 88px 0;display:flex;flex-direction:column;justify-content:space-evenly}
ul{list-style:none}
h3{font-size:52px;font-style:italic;color:#A9BD8E;margin-bottom:14px}
li{padding:13px 0}
li div{display:flex;align-items:baseline;gap:14px}
li i{flex:1;border-bottom:2px dotted rgb(251 245 220/.25)}
.nombre{font-size:44px;line-height:1.1}
.precio{font-size:30px;font-weight:600;color:#D9B369;font-variant-numeric:tabular-nums}
li p{font-size:23px;line-height:1.4;color:rgb(251 245 220/.7);max-width:820px;margin-top:2px}
.nota,.aviso{font-size:24px;color:#D9B369;margin-bottom:10px}
.grande li{padding:20px 0}
.grande .nombre{font-size:54px}
.grande li p{font-size:27px;max-width:860px}
.dos{display:grid;grid-template-columns:1fr 1fr;gap:72px}
.col{columns:2;column-gap:72px}
.col .grupo{break-inside:avoid;margin-bottom:26px}
.densa li{padding:7px 0}
.densa .nombre{font-size:33px;white-space:nowrap}
.densa .precio{font-size:25px}
.densa li p{font-size:19px}
.densa h3{font-size:42px;margin-bottom:6px}
.pagina>footer{flex:none;text-align:center;font-size:21px;letter-spacing:.06em;color:rgb(251 245 220/.55);padding:26px 40px 34px}
.portada{justify-content:flex-end;text-align:center}
.portada .foto{filter:brightness(.55)}
.portada::after{content:"";position:absolute;inset:0;background:linear-gradient(transparent 30%,#0E0D09 82%)}
.portada>div,.portada>footer{position:relative;z-index:1}
.portada div img{width:620px;margin:0 auto 24px;filter:drop-shadow(0 3px 6px rgba(0,0,0,.75)) drop-shadow(0 0 40px rgba(0,0,0,.8))}
h1{font-size:170px;line-height:1}
.portada div p{font-size:30px;letter-spacing:.2em;text-transform:uppercase;margin:22px 0 90px}
'''

doc = f'<!doctype html><html lang="es-MX"><head><meta charset="utf-8"><title>Menú Bambú</title><style>{CSS}</style></head><body>{"".join(paginas)}</body></html>'
(aqui / 'menu.html').write_text(doc, encoding='utf-8')
print(len(paginas), 'páginas')
