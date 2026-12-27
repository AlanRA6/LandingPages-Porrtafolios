// Piezas que comparten las propuestas molcajete y copa.
import { useEffect, useState } from "react";
import { categoria, hayCenas, mensajes, temporada } from "./datos.js";
import { AvisoWhatsapp, DatosContacto, EnlaceWhatsapp } from "./piezas.jsx";

export const conMovimiento = !matchMedia("(prefers-reduced-motion: reduce)").matches;

export function Cabecera() {
  return (
    <header className="cabecera">
      <a className="marca" href="#inicio"><img src="img/logo.webp" width="900" height="706" alt="Bambú Restaurante Bar, ir al inicio" /></a>
      <nav aria-label="Principal"><a href="#carta">Menú</a><a href="#temporadas">Temporadas</a><a href="#visita">Visítanos</a></nav>
    </header>
  );
}

// Botón fijo. Se quita donde taparía precios y donde ya hay un botón para reservar.
export function ReservarFlotante() {
  const [fuera, setFuera] = useState(false);
  useEffect(() => {
    const tapa = new Set();
    const ver = (sel, rootMargin) => {
      const ob = new IntersectionObserver((xs) => {
        xs.forEach((x) => tapa[x.isIntersecting ? "add" : "delete"](x.target));
        setFuera(tapa.size > 0);
      }, { rootMargin });
      document.querySelectorAll(sel).forEach((s) => ob.observe(s));
      return ob;
    };
    const obs = [ver(".otras, .carta, .barra, .cocina", "0px 0px -88% 0px"), ver("#visita", "0px 0px -35% 0px")];
    return () => obs.forEach((o) => o.disconnect());
  }, []);
  return <EnlaceWhatsapp className={`boton chico flota${fuera ? " fuera" : ""}`} mensaje={mensajes.mesa}>Reservar</EnlaceWhatsapp>;
}

// `renglon(platillo)` permite añadir clase y eventos a un platillo de la lista
export function Grupo({ grupo, nivel = 3, renglon }) {
  const H = `h${nivel}`;
  return (
    <div className="grupo">
      {grupo.titulo && <H>{grupo.titulo}</H>}
      {grupo.nota && <p className="nota">{grupo.nota}</p>}
      <ul className="lista">
        {grupo.platillos.map((p) => (
          <li key={p.nombre} {...renglon?.(p)}>
            <div><span>{p.nombre}</span><b>{`$${p.precio}`}</b></div>
            {p.detalle && <p>{p.detalle}</p>}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Plegable({ clave, abierto = false }) {
  const { titulo, grupos } = categoria(clave);
  return (
    <details open={abierto}>
      <summary><h3>{titulo}</h3></summary>
      <div className="dentro">{grupos.map((g, i) => <Grupo key={i} grupo={g} nivel={4} />)}</div>
    </details>
  );
}

const epocas = [
  ["septiembre", "Septiembre", "Mes patrio: decoración tricolor y sabores como el chile en nogada."],
  ["octubre", "Octubre", "Llega Halloween y el lugar se transforma para la temporada."],
  ["diciembre", "Diciembre", "Navidad y Año Nuevo: reuniones, posadas y brindis en la mesa."],
];

export function Temporadas() {
  return (
    <section className="temporadas" id="temporadas">
      <h2>Temporadas</h2>
      <p>Bambú cambia con las temporadas y saca cosas nuevas. Pregunta qué hay ahora.</p>
      <ul className="epocas">
        {epocas.map(([clave, titulo, texto]) => (
          <li key={clave} data-epoca={clave} className={clave === temporada ? "es-actual" : undefined}>
            <h3>{titulo}{clave === temporada && <span>, ahora</span>}</h3>
            <p>{texto}</p>
            {clave === "diciembre" && hayCenas && (
              <div id="cenas">
                <p>Cenas por pedido: pastas, lomo, pierna y costillas de cerdo, pavo relleno, salmón, camarones y ensaladas.</p>
                <EnlaceWhatsapp mensaje={mensajes.cena}>Pedir mi cena</EnlaceWhatsapp>
              </div>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Contacto() {
  return (
    <>
      <dl className="datos"><DatosContacto /></dl>
      <div className="acciones">
        <EnlaceWhatsapp mensaje={mensajes.mesa}>Reservar mesa</EnlaceWhatsapp>
        <EnlaceWhatsapp className="boton linea" mensaje={mensajes.evento}>Preguntar por un evento</EnlaceWhatsapp>
      </div>
      <AvisoWhatsapp />
    </>
  );
}

export function Pie() {
  return (
    <footer>
      <img loading="lazy" src="img/logo.webp" width="900" height="706" alt="Logo de Bambú Restaurante Bar" />
      <p>Progreso de Obregón, Hidalgo. Espacio libre de humo. Venta de alcohol solo a mayores de 18 años. Evita el exceso.</p>
    </footer>
  );
}
