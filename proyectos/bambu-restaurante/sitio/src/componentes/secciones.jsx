import { useRef, useState } from "react";
import { hayCenas, mensajes, platillo, temporada } from "../../../comun/datos.js";
import { AvisoWhatsapp, DatosContacto, EnlaceWhatsapp } from "../../../comun/piezas.jsx";
import { Flecha, Foto, mov, Revelar, Seccion, useAlMover } from "./base.jsx";
import { Brotes } from "./bosque.jsx";

export function Cabecera() {
  return (
    <header className="cabecera">
      <a className="marca" href="#inicio" translate="no"><img src="img/logo-240.webp" width="240" height="188" alt="Bambú Restaurante Bar, ir al inicio" /></a>
      <nav aria-label="Principal">
        <a href="#historia">El lugar</a>
        <a href="#carta">Menú</a>
        <a href="#casa">De la casa</a>
        <a href="#temporadas">Temporadas</a>
        <a href="#visita">Visítanos</a>
      </nav>
      <EnlaceWhatsapp className="boton claro chico" mensaje={mensajes.mesa}>Reservar<Flecha /></EnlaceWhatsapp>
    </header>
  );
}

// Barra delgada de arriba que marca cuánto se ha bajado
export function Avance() {
  const barra = useRef(null);
  useAlMover(() => {
    const max = document.documentElement.scrollHeight - innerHeight;
    barra.current.style.transform = `scaleX(${max ? scrollY / max : 0})`;
  });
  return <div className="avance" aria-hidden="true" ref={barra} />;
}

export function Historia() {
  return (
    <Seccion className="historia" id="historia" zona="historia">
      <Revelar as="figure" modo="foto" className="historia-foto">
        <Foto nombre="entrada" ancho="44vw" alt="Entrada de Bambú con su letrero y un bambú alto junto a la puerta" />
        <blockquote>Se entra entre bambú.</blockquote>
      </Revelar>
      <div>
        <Revelar as="h2">Un jardín de bambú en el centro de Progreso.<Brotes n={1} /></Revelar>
        <Revelar as="p" orden={1} className="capitular">Muro de troncos cubierto de hojas, lámparas tejidas y mesas con mantel rojo. Un espacio abierto para desayunar con calma, comer en familia y quedarse a la copa.</Revelar>
      </div>
    </Seccion>
  );
}

function Plato({ inv, foto, alt, pie, titulo, children }) {
  return (
    <article className={`plato${inv ? " inv" : ""}`}>
      <Revelar as="figure" modo="foto"><Foto nombre={foto} ancho="52vw" alt={alt} /><figcaption>{pie}</figcaption></Revelar>
      <Revelar orden={1}><h3>{titulo}</h3><p>{children}</p></Revelar>
    </article>
  );
}

const especiales = [
  ["Molcajete Bambú", "Arrachera, camarones empanizados, chistorra, cebollitas, aguacate, queso panela y salsa de chipotle."],
  ["Piña rellena estilo Nayarit", "Mariscos en salsa diabla, gratinados con la mezcla de la casa."],
  ["Trilogía del Bambú", "Costilla de cerdo, arrachera y pechuga, con guacamole y papas."],
  ["Aguachile de rib eye", "Rib eye al grill en salsa de aguachile de la casa, pepino, cebolla morada y aguacate."],
];

export function Casa() {
  return (
    <Seccion className="casa" id="casa" zona="casa">
      <Revelar className="titular">
        <h2>De la casa<Brotes n={3} /></h2>
        <p>Para compartir, para celebrar la temporada y para la sobremesa.</p>
      </Revelar>
      <Plato foto="hamburguesas" alt="Dos hamburguesas con jalapeño, papas y dos bebidas" pie="La mesa de dos" titulo="Hamburguesas con todo y papas.">
        Pan con ajonjolí, jalapeño arriba y papas en la tabla, con sus bebidas al lado.
      </Plato>
      <Plato inv foto="chile-nogada" alt="Chile en nogada con granada, nuez y plátano frito" pie="Septiembre" titulo="Chile en nogada, sabor de mes patrio.">
        Bañado en nogada y servido con granada, nuez y rodajas de plátano frito.
      </Plato>
      <Plato foto="pastel" alt="Pastel helado con chocolate y dos cafés junto al menú de Bambú" pie="Postre" titulo="Pastel helado y un café sin prisa.">
        El final de la comida, con chocolate, crema y cereza. El pastel helado cuesta {`$${platillo("infantil", "Pastel helado").precio}.`}
      </Plato>
      <dl className="especiales">
        {especiales.map(([nombre, texto], i) => (
          <Revelar key={nombre} orden={i}><dt>{nombre} <span className="precio">{`$${platillo("carnes", nombre).precio}`}</span></dt><dd>{texto}</dd></Revelar>
        ))}
      </dl>
    </Seccion>
  );
}

const frase = "Sombra de bambú, mesas sin prisa y luces de mimbre.";
// Con movimiento, las palabras entran una tras otra
const enPalabras = frase.split(" ").flatMap((w, n) => [n > 0 && " ", <span key={n} className="pal" style={{ "--i": n }}>{w}</span>]);

export function Inmersiva() {
  const fondo = useRef(null);
  // La foto de fondo se mueve más despacio que la página
  useAlMover(() => {
    if (!mov || document.documentElement.classList.contains("quieto")) return;
    const r = fondo.current.parentElement.getBoundingClientRect();
    fondo.current.style.transform = `translateY(${(r.top + r.height / 2 - innerHeight / 2) * -0.18}px)`;
  });
  return (
    <Seccion className="inmersiva" zona="inmersiva">
      <div className="fondo" ref={fondo}><Foto nombre="entrada" ancho="100vw" alt="" /></div>
      <div className="inmersiva-texto">
        <Revelar as="h2" modo="palabras">{mov ? enPalabras : frase}<Brotes n={4} /></Revelar>
        <Revelar as="p" orden={1}>Desayunos con refil, menú infantil, eventos y espacio libre de humo.</Revelar>
      </div>
    </Seccion>
  );
}

const colores = {
  diciembre: ["#FFFFFF", "#D9B369", "#FBF5DC"],
  septiembre: ["#3FA36B", "#FBF5DC", "#D9364C"],
  octubre: ["#E47B2B", "#D9B369", "#F0A640"],
}[temporada];

// Partículas que caen sobre la temporada actual
function Lluvia() {
  const [gotas] = useState(() => Array.from({ length: 24 }, (_, i) => {
    const s = 7 + Math.random() * 7;
    return { left: `${Math.random() * 100}%`, "--t": `${4 + Math.random() * 6}px`, "--c": colores[i % 3], "--s": `${s}s`, "--r": `${-Math.random() * s}s`, "--x": `${Math.random() * 90 - 45}px` };
  }));
  return <div className="lluvia" aria-hidden="true">{gotas.map((g, i) => <i key={i} style={g} />)}</div>;
}

function Epoca({ clave, orden, className = "", children }) {
  const actual = clave === temporada;
  return (
    <Revelar as="article" orden={orden} data-epoca={clave} className={`epoca${className}${actual ? " es-actual" : ""}`}>
      {children}
      {actual && mov && <Lluvia />}
    </Revelar>
  );
}

export function Temporadas() {
  return (
    <Seccion className="galeria" id="temporadas" zona="galeria">
      <Revelar className="titular">
        <h2>Temporadas<Brotes n={5} /></h2>
        <p>Bambú cambia con las temporadas y saca cosas nuevas. Pregunta qué hay ahora.</p>
      </Revelar>
      <div className="epocas">
        <Epoca clave="septiembre" orden={0}>
          <Foto nombre="tequila" ancho="46vw" alt="Tequila y un trago verde, blanco y rojo frente al menú de Bambú" />
          <div><h3>Septiembre</h3><p>Mes patrio: decoración tricolor y sabores como el chile en nogada.</p></div>
        </Epoca>
        <Epoca clave="octubre" orden={1} className=" sin-foto">
          <svg className="luna" viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="90" r="58" /><path className="m" d="M42 64q12-10 20 2 6-8 10 0 8-12 20-2-10 2-12 10-8-6-8 4-6-8-14-2 0-10-16-12zM120 118q8-7 14 1 4-5 7 0 5-8 14-1-7 1-8 7-5-4-6 3-4-6-10-1 0-7-11-9z" /></svg>
          <div><h3>Octubre</h3><p>Llega Halloween y el lugar se transforma para la temporada.</p></div>
        </Epoca>
        <Epoca clave="diciembre" orden={2}>
          <Foto nombre="cafe" ancho="46vw" alt="Taza sobre mantel rojo con las lámparas del salón encendidas" />
          <div>
            <h3>Diciembre</h3><p>Navidad y Año Nuevo: reuniones, posadas y brindis en la mesa.</p>
            {hayCenas && (
              <div id="cenas">
                <p>Cenas por pedido: pastas, lomo, pierna y costillas de cerdo, pavo relleno, salmón, camarones y ensaladas.</p>
                <EnlaceWhatsapp className="boton claro chico" mensaje={mensajes.cena}>Pedir mi cena<Flecha /></EnlaceWhatsapp>
              </div>
            )}
          </div>
        </Epoca>
      </div>
    </Seccion>
  );
}

export function Visita() {
  return (
    <Seccion className="visita" id="visita" zona="visita">
      <div>
        <Revelar as="h2">Visítanos<Brotes n={6} /></Revelar>
        <Revelar as="p" orden={1}>Cumpleaños, comidas de trabajo, presentaciones o una tarde cualquiera. Cuéntanos la fecha y cuántos serán.</Revelar>
        <Revelar as="dl" orden={2} className="datos"><DatosContacto /></Revelar>
        <Revelar orden={3} className="acciones">
          <EnlaceWhatsapp className="boton claro" mensaje={mensajes.mesa}>Reservar mesa<Flecha /></EnlaceWhatsapp>
          <EnlaceWhatsapp className="boton linea" mensaje={mensajes.evento}>Preguntar por un evento</EnlaceWhatsapp>
        </Revelar>
        <AvisoWhatsapp />
      </div>
      <Revelar as="figure" modo="foto"><Foto nombre="barra" alt="Barra de madera con el letrero de Bambú Restaurante Bar y repisas de botellas" /></Revelar>
    </Seccion>
  );
}

export function Pie() {
  return (
    <Seccion as="footer" zona="pie">
      <div className="pie"><img loading="lazy" src="img/logo-600.webp" width="600" height="471" alt="Logo de Bambú Restaurante Bar" /></div>
      <p className="nota">La copa de la portada es una ilustración 3D; la presentación puede variar.</p>
      <p className="nota">Progreso de Obregón, Hidalgo. Venta de alcohol solo a mayores de 18 años. Evita el exceso.</p>
    </Seccion>
  );
}
