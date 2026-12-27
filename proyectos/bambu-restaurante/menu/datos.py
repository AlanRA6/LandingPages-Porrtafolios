# Lee los platillos y precios de comun/menu.json, el mismo archivo que usan las páginas.
import json
from pathlib import Path

_menu = json.loads((Path(__file__).resolve().parent.parent / 'comun' / 'menu.json').read_text(encoding='utf-8'))
menu = [
    (c['clave'], c['titulo'], [
        (g['titulo'], [tuple(p.values()) for p in g['platillos']], g['nota']) for g in c['grupos']
    ]) for c in _menu
]
