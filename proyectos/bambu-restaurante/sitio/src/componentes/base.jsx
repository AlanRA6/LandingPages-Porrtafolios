// Piezas propias de esta página: secciones, revelado al bajar y fotos.
import { useEffect, useRef, useState } from "react";
import { Follaje } from "./bosque.jsx";

// La clase `mov` se pone en index.html si el visitante acepta movimiento
export const mov = document.documentElement.classList.contains("mov");

export const Flecha = () => (
  <span className="flecha" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M3 8h10M9 4l4 4-4 4" /></svg></span>
);

// Sección con su bosque. Lo que no se ve no se anima (clase `lejos`).
export function Seccion({ as: E = "section", className, zona, children, ...resto }) {
  const ref = useRef(null);
  const [lejos, setLejos] = useState(false);
  useEffect(() => {
    const ob = new IntersectionObserver((l) => setLejos(!l.at(-1).isIntersecting), { rootMargin: "120px 0px" });
    ob.observe(ref.current);
    return () => ob.disconnect();
  }, []);
  const clases = [className, lejos && "lejos"].filter(Boolean).join(" ") || undefined;
  return <E ref={ref} className={clases} {...resto}>{zona && <Follaje zona={zona} />}{children}</E>;
}

// Aparece al bajar. `modo`: "foto", "palabras" o vacío. `orden`: turno entre sus vecinos.
export function Revelar({ as: E = "div", modo = "", orden = 0, className, children, ...resto }) {
  const ref = useRef(null);
  const [visto, setVisto] = useState(false);
  useEffect(() => {
    const ojo = new IntersectionObserver((l) => {
      const x = l.at(-1);
      if (!x.isIntersecting && x.boundingClientRect.top > 0) return;
      setVisto(true);
      ojo.disconnect();
    }, { rootMargin: "0px 0px -10% 0px" });
    ojo.observe(ref.current);
    return () => ojo.disconnect();
  }, []);
  const clases = [className, visto && "ver"].filter(Boolean).join(" ") || undefined;
  return <E ref={ref} className={clases} data-rev={modo} style={{ "--i": orden }} {...resto}>{children}</E>;
}

// Medidas de cada foto; `chica` = también hay versión de 800 px
const fotos = {
  barra: { w: 875, h: 1095 },
  cafe: { w: 1200, h: 1330, chica: true },
  "chile-nogada": { w: 1080, h: 1060, chica: true },
  "club-sandwich": { w: 700, h: 510 },
  entrada: { w: 965, h: 1385, chica: true },
  hamburguesas: { w: 1400, h: 915, chica: true },
  malteada: { w: 480, h: 760 },
  pastel: { w: 792, h: 866 },
  salon: { w: 1190, h: 850, chica: true },
  tequila: { w: 1080, h: 1350, chica: true },
};

// `ancho`: cuánto ocupa en computadora. `pedir` en falso aparta la foto sin descargarla.
export function Foto({ nombre, alt, ancho, pedir = true }) {
  const { w, h, chica } = fotos[nombre];
  const varias = chica && {
    sizes: ancho === "100vw" ? ancho : `(max-width:1000px) 92vw, ${ancho}`,
    srcSet: pedir ? `img/${nombre}-800.webp 800w, img/${nombre}.webp ${w}w` : undefined,
  };
  return <img loading="lazy" {...varias} src={pedir ? `img/${nombre}.webp` : undefined} width={w} height={h} alt={alt} />;
}

// Llama a `fn` al hacer scroll, a lo más una vez por cuadro
export function useAlMover(fn) {
  useEffect(() => {
    let pendiente = 0;
    const correr = () => { pendiente = 0; fn(); };
    const pedir = () => { pendiente ||= requestAnimationFrame(correr); };
    addEventListener("scroll", pedir, { passive: true });
    fn();
    return () => { removeEventListener("scroll", pedir); cancelAnimationFrame(pendiente); };
  }, []);
}
