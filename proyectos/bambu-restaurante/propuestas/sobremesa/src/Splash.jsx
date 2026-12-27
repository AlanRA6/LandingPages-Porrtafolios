import { useEffect, useRef } from "react";
import { hoja, piezas } from "./logoPiezas.js";

// Dónde está el letrero dentro de la foto de la barra (1600 x 1200) y cómo cae ahí el logo
const LETRERO = { x: 818, y: 937, ancho: 211, alto: 223, logoX: 819, logoY: 920.5, escala: 0.3723, estira: 1.045, giro: 0.8 };
const ARMADO = 2900; // lo que tarda en armarse el logo antes de cerrarse

// nombre: [animación, segundo en que empieza]
const guion = {
  cana2a: ["crece", 0], cana1a: ["crece", 0.1], cana3a: ["crece", 0.18],
  cana2b: ["crece", 0.24], cana1b: ["crece", 0.34], cana3b: ["crece", 0.42],
  cana2c: ["crece", 0.5], cana1c: ["crece", 0.6], cana3c: ["crece", 0.68],
  raiz3: ["baja", 1.1], raiz4: ["baja", 1.18], raiz2: ["baja", 1.24], raiz1: ["baja", 1.32], raiz5: ["baja", 1.42],
  tallo: ["crece", 0.55], hoja1: ["brota", 0.75], hoja3: ["brota", 0.85], hoja2: ["brota", 0.95], hoja4: ["brota", 0.8],
  copa: ["crece", 0.75], liquido: ["llena", 1.68],
  B1: ["sube", 1.2], A: ["sube", 1.26], M: ["sube", 1.32], B2: ["sube", 1.38], U: ["sube", 1.44], acento: ["brota", 1.85],
  giro: ["asoma", 1.85],
  linea1: ["tiende", 1.5], linea2: ["tiende", 1.5], linea3: ["tiende", 1.65], linea4: ["tiende", 1.65], linea5: ["tiende", 1.8], linea6: ["tiende", 1.8],
};

const pct = (n) => `${n * 100}%`;

function Pieza({ nombre }) {
  const [x, y, w, h, hx, hy] = piezas[nombre];
  const [animacion, inicio] = guion[nombre];
  return (
    <i
      className={`pieza ${animacion} p-${nombre}`}
      style={{
        left: pct(x / 900), top: pct(y / 706), width: pct(w / 900), height: pct(h / 706),
        backgroundSize: `${pct(hoja[0] / w)} ${pct(hoja[1] / h)}`,
        backgroundPosition: `${pct(hx / (hoja[0] - w))} ${pct(hy / (hoja[1] - h))}`,
        animationDelay: `${inicio}s`,
      }}
    />
  );
}

const lista = (img) => (img.complete ? Promise.resolve() : new Promise((r) => { img.onload = img.onerror = r; }));

// El logo se arma con sus propias piezas; luego el fondo se cierra en círculo hasta ser el letrero de la barra.
// `alCerrar` avisa cuando empieza el cierre y `alTerminar` cuando ya se puede quitar.
export default function Splash({ alCerrar, alTerminar }) {
  const fondo = useRef(null), logo = useRef(null);

  useEffect(() => {
    let vivo = true, saltar;
    const salto = new Promise((r) => { saltar = r; });
    const espera = (ms) => new Promise((r) => setTimeout(r, ms));
    const frenar = (e) => { e.preventDefault(); saltar(); };
    const el = fondo.current;
    el.addEventListener("pointerdown", saltar);
    el.addEventListener("wheel", frenar, { passive: false });
    addEventListener("keydown", saltar);

    (async () => {
      const hojaImg = new Image();
      hojaImg.src = "img/logo-piezas.webp";
      await Promise.race([lista(hojaImg), espera(2500)]);
      if (!vivo) return;
      el.classList.add("anda");
      const foto = document.querySelector(".escena img");
      await Promise.race([Promise.all([espera(ARMADO), Promise.race([lista(foto), espera(ARMADO + 2500)])]), salto]);
      if (!vivo) return;
      alCerrar();

      // Si la página abrió más abajo, el letrero no se ve: solo se desvanece
      if (scrollY > 40) await el.animate({ opacity: 0 }, { duration: 500, easing: "ease-out", fill: "forwards" }).finished;
      else {
        const e = document.querySelector(".escena").getBoundingClientRect(), k = e.width / 1600;
        const l = logo.current.getBoundingClientRect(), W = innerWidth, H = innerHeight;
        const opciones = { duration: 1050, easing: "cubic-bezier(.76, 0, .2, 1)", fill: "forwards" };
        const dx = e.left + LETRERO.logoX * k - (l.left + l.width / 2), dy = e.top + LETRERO.logoY * k - (l.top + l.height / 2);
        const tam = (900 * LETRERO.escala * k) / l.width, r = Math.hypot(W, H) / 2;
        logo.current.animate({ transform: ["none", `translate(${dx}px, ${dy}px) rotate(${LETRERO.giro}deg) scale(${tam}, ${tam * LETRERO.estira})`] }, opciones);
        await el.animate({ clipPath: [
          `ellipse(${r}px ${r}px at ${W / 2}px ${H / 2}px)`,
          `ellipse(${LETRERO.ancho * k}px ${LETRERO.alto * k}px at ${e.left + LETRERO.x * k}px ${e.top + LETRERO.y * k}px)`,
        ] }, opciones).finished;
        await el.animate({ opacity: 0 }, { duration: 350, easing: "ease-out", fill: "forwards" }).finished;
      }
      if (vivo) alTerminar();
    })();

    return () => {
      vivo = false;
      el.removeEventListener("pointerdown", saltar);
      el.removeEventListener("wheel", frenar);
      removeEventListener("keydown", saltar);
      el.classList.remove("anda");
    };
  }, []);

  return (
    <div className="splash" ref={fondo} aria-hidden="true">
      <div className="splash-logo" ref={logo}>
        <div className="camara">
          {Object.keys(piezas).map((n) => <Pieza key={n} nombre={n} />)}
          <i className="gota" />
        </div>
      </div>
    </div>
  );
}
