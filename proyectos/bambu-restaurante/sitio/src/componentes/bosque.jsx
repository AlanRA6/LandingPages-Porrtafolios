// Bosque de bambú: decoración pura, el contenido no depende de esto.
const fondo = (n) => ({ backgroundImage: `url(img/${n}.svg)` });

// Cañas lejanas, detrás de toda la página: [posición %, alto %, opacidad, desenfoque px, caña]
const lejanas = [[3, 100, 0.34, 2, 3], [13, 82, 0.2, 4, 2], [24, 94, 0.13, 5, 3], [39, 76, 0.1, 6, 2], [58, 88, 0.11, 6, 3], [72, 96, 0.15, 5, 2], [86, 84, 0.22, 3, 3], [97, 100, 0.34, 2, 2]];

export function Selva() {
  return (
    <div className="selva" aria-hidden="true">
      {lejanas.map(([x, h, o, b, n], i) => (
        <i key={x} style={{ ...fondo(`cana-${n}`), "--x": `${x}%`, "--h": `${h}%`, "--o": o, "--b": `${b}px`, "--s": `${8 + (i % 4) * 2}s`, "--r": `${-i * 1.7}s` }} />
      ))}
    </div>
  );
}

// Cañas cercanas de cada sección ([caña, posición, opacidad]) y ramas colgantes.
// `z` desfasa el viento para que las secciones no se muevan a la vez.
const zonas = {
  portada: { z: 0, canas: [[1, "2%", 0.85], [3, "11%", 0.5], [2, "91%", 0.55], [1, "99%", 0.85]], ramas: ["izq", "der"] },
  historia: { z: 1, canas: [[2, "0%", 0.6], [1, "101%", 0.5]], ramas: ["der"] },
  carta: { z: 2, canas: [[3, "1%", 0.5], [2, "99%", 0.45]], ramas: ["izq"] },
  casa: { z: 3, canas: [[1, "-1%", 0.45], [3, "100%", 0.55]], ramas: ["der"] },
  inmersiva: { z: 4, canas: [[1, "4%", 0.9], [2, "96%", 0.9]], ramas: ["izq", "der"] },
  galeria: { z: 5, canas: [[2, "0%", 0.55], [3, "100%", 0.5]], ramas: ["izq"] },
  visita: { z: 6, canas: [[1, "100%", 0.5], [3, "1%", 0.5]], ramas: ["der"] },
  pie: { z: 7, canas: [[3, "6%", 0.6], [1, "17%", 0.35], [2, "36%", 0.2], [3, "63%", 0.2], [1, "83%", 0.35], [2, "95%", 0.65]], ramas: [] },
};

export function Follaje({ zona }) {
  const { z, canas, ramas } = zonas[zona];
  return (
    <div className="follaje" aria-hidden="true">
      {canas.map(([n, x, o], i) => (
        <i key={x} className="cana" style={{ ...fondo(`cana-${n}`), "--x": x, "--o": o, "--s": `${8 + ((z + i) % 4)}s`, "--r": `${-(z + i * 2)}s` }} />
      ))}
      {ramas.map((lado, i) => (
        <i key={lado} className={`rama ${lado}`} style={{ ...fondo("rama"), "--s": `${5 + i}s`, "--r": `${-(z + i)}s` }} />
      ))}
    </div>
  );
}

// Brotes por delante de un título. `n` es el lugar del título en la página: los pares llevan dos.
export function Brotes({ n }) {
  const estilo = { ...fondo("rama"), "--s": `${4 + (n % 3)}s`, "--r": `${-n}s` };
  return (
    <>
      <i className="brote a" aria-hidden="true" style={estilo} />
      {n % 2 === 0 && <i className="brote b" aria-hidden="true" style={estilo} />}
    </>
  );
}
