// Bosque de bambú: decoración pura, el contenido no depende de esto.
(() => {
  const nuevo = (clase, estilo, imagen) => {
    const i = document.createElement("i");
    i.className = clase;
    i.style.cssText = `background-image:url(img/${imagen}.svg);${estilo}`;
    return i;
  };
  const capa = (clase, hijos) => {
    const d = document.createElement("div");
    d.className = clase;
    d.setAttribute("aria-hidden", "true");
    d.append(...hijos);
    return d;
  };

  // Fondo: [posición %, alto %, opacidad, desenfoque px, caña]
  const lejanas = [[3, 100, .34, 2, 3], [13, 82, .2, 4, 2], [24, 94, .13, 5, 3], [39, 76, .1, 6, 2], [58, 88, .11, 6, 3], [72, 96, .15, 5, 2], [86, 84, .22, 3, 3], [97, 100, .34, 2, 2]];
  const selva = capa("selva", lejanas.map(([x, h, o, b, n], i) =>
    nuevo("", `--x:${x}%;--h:${h}%;--o:${o};--b:${b}px;--s:${8 + (i % 4) * 2}s;--r:${-i * 1.7}s`, `cana-${n}`)));
  document.body.prepend(selva);

  // Cada sección: cañas [clase de caña, posición, opacidad] y ramas colgantes
  const zonas = {
    ".portada-marco": [[[1, "2%", .85], [3, "11%", .5], [2, "91%", .55], [1, "99%", .85]], ["izq", "der"]],
    ".historia": [[[2, "0%", .6], [1, "101%", .5]], ["der"]],
    ".carta": [[[3, "1%", .5], [2, "99%", .45]], ["izq"]],
    ".casa": [[[1, "-1%", .45], [3, "100%", .55]], ["der"]],
    ".inmersiva": [[[1, "4%", .9], [2, "96%", .9]], ["izq", "der"]],
    ".galeria": [[[2, "0%", .55], [3, "100%", .5]], ["izq"]],
    ".visita": [[[1, "100%", .5], [3, "1%", .5]], ["der"]],
    "footer": [[[3, "6%", .6], [1, "17%", .35], [2, "36%", .2], [3, "63%", .2], [1, "83%", .35], [2, "95%", .65]], []],
  };
  Object.entries(zonas).forEach(([sel, [canas, ramas]], z) => {
    const s = document.querySelector(sel);
    if (!s) return;
    s.prepend(capa("follaje", [
      ...canas.map(([n, x, o], i) => nuevo("cana", `--x:${x};--o:${o};--s:${8 + ((z + i) % 4)}s;--r:${-(z + i * 2)}s`, `cana-${n}`)),
      ...ramas.map((lado, i) => nuevo(`rama ${lado}`, `--s:${5 + i}s;--r:${-(z + i)}s`, "rama")),
    ]));
  });

  // Brotes por delante de los títulos
  document.querySelectorAll("main h1, main h2, .gigante").forEach((h, n) => {
    const brote = (lado) => {
      const i = nuevo(`brote ${lado}`, `--s:${4 + (n % 3)}s;--r:${-n}s`, "rama");
      i.setAttribute("aria-hidden", "true");
      h.append(i);
    };
    brote("a");
    if (n % 2 === 0) brote("b");
  });
})();
