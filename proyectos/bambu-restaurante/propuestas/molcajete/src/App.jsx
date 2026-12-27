import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { categoria, mensajes, platillo } from "../../../comun/datos.js";
import { irAlEnlace } from "../../../comun/enlaceDirecto.js";
import { BotonPausa, EnlaceWhatsapp } from "../../../comun/piezas.jsx";
import { Cabecera, conMovimiento, Contacto, Grupo, Pie, Plegable, ReservarFlotante, Temporadas } from "../../../comun/propuestas.jsx";
import { useEscena } from "../../../comun/useEscena.js";

const escena = import("./escenas/molcajete.js");

const molcajete = platillo("carnes", "Molcajete Bambú");
const [especialidades, cortes, mariscos] = categoria("carnes").grupos;
const otras = especialidades.platillos.filter((p) => p !== molcajete);

// La salsa va primero porque se sirve en la piedra vacía (mismo orden que escenas/molcajete.js)
const ingredientes = ["Salsa de chipotle", "Arrachera", "Camarones", "Chistorra", "Cebollitas", "Aguacate", "Queso panela"];
const FINAL = ingredientes.length + 1;

function Acto() {
  const acto = useRef(null), marco = useRef(null), lienzo = useRef(null), etiqueta = useRef(null);
  // Paso visible; la escena lo cambia con el scroll (-1 = ninguno)
  const [paso, setPaso] = useState(0);
  useEscena(async (signal) => {
    const { montar } = await escena;
    signal.throwIfAborted();
    return montar({ acto: acto.current, marco: marco.current, lienzo: lienzo.current, etiqueta: etiqueta.current, signal, alPaso: setPaso });
  });
  // Antes de que la escena mueva los pasos, todos se pueden leer y enfocar
  const movido = useRef(false);
  if (paso !== 0) movido.current = true;
  const de = (i, clase) => ({ className: `paso ${clase}${i === paso ? " activo" : ""}`, inert: movido.current && i !== paso });

  return (
    <section className="acto" id="inicio" aria-label="Molcajete Bambú" ref={acto}>
      <div className="marco" ref={marco}>
        <ol className="pasos">
          <li {...de(0, "inicio")}>
            <h1>Siete antojos en una sola piedra</h1>
            <div className="pie-hero">
              <p>Molcajete Bambú, <b>{`$${molcajete.precio}`}</b>. Baja para ver todo lo que trae.</p>
              <div className="acciones">
                <EnlaceWhatsapp mensaje={mensajes.mesa}>Reservar mesa</EnlaceWhatsapp>
                <a className="boton linea" href="#carta">Ver el menú</a>
              </div>
            </div>
          </li>
          {ingredientes.map((n, i) => <li key={n} {...de(i + 1, "nombre")}><h2>{n}</h2></li>)}
          <li {...de(FINAL, "final")}>
            <h2>Y a la mesa</h2>
            <div className="pie-hero">
              <p>Molcajete Bambú, <b>{`$${molcajete.precio}`}</b>{`. ${molcajete.detalle}.`}</p>
              <div className="acciones"><EnlaceWhatsapp mensaje={mensajes.mesa}>Reservar mesa</EnlaceWhatsapp></div>
              <p className="nota">Ilustración 3D. La presentación del platillo puede variar.</p>
            </div>
          </li>
        </ol>
        <canvas id="lienzo" aria-hidden="true" ref={lienzo} />
        <span className="etiqueta" aria-hidden="true" ref={etiqueta} />
        {conMovimiento && <BotonPausa />}
      </div>
    </section>
  );
}

// La piña se arma hasta que está cerca de verse
function Pina() {
  const lienzo = useRef(null);
  const [falla, setFalla] = useState(false);
  const [cerca, setCerca] = useState(false);
  useEffect(() => {
    const ob = new IntersectionObserver(([x]) => { if (x.isIntersecting) { ob.disconnect(); setCerca(true); } }, { rootMargin: "700px" });
    ob.observe(lienzo.current);
    return () => ob.disconnect();
  }, []);
  return (
    <>
      <canvas id="pina" aria-hidden="true" hidden={falla} ref={lienzo} />
      {cerca && <PinaEscena lienzo={lienzo} alFallar={() => setFalla(true)} />}
    </>
  );
}

function PinaEscena({ lienzo, alFallar }) {
  useEscena(async (signal) => {
    const { montar } = await import("./escenas/pina.js");
    signal.throwIfAborted();
    return montar({ lienzo: lienzo.current, signal });
  }, alFallar);
  return null;
}

export default function App() {
  useLayoutEffect(irAlEnlace, []);
  return (
    <>
      <a className="saltar" href="#carta">Saltar al menú</a>
      <Cabecera />
      <ReservarFlotante />
      <main>
        <Acto />

        <section className="otras" aria-labelledby="t-otras">
          <h2 id="t-otras">También son de la casa</h2>
          <Pina />
          <ul>{otras.map((p) => <li key={p.nombre}><h3>{p.nombre}</h3><p>{`${p.detalle}.`}</p><b>{`$${p.precio}`}</b></li>)}</ul>
        </section>

        <section className="carta" id="carta">
          <div className="carta-cabeza">
            <h2>El menú</h2>
            <p>Precios en pesos mexicanos, sujetos a cambio.</p>
          </div>
          <div className="carta-cuerpo">
            <div className="abierta"><Grupo grupo={cortes} /><Grupo grupo={mariscos} /></div>
            <div className="cerradas">
              <Plegable clave="entradas" abierto />
              {["desayunos", "infantil", "bebidas", "bar"].map((c) => <Plegable key={c} clave={c} />)}
            </div>
          </div>
        </section>

        <section className="mesa">
          <figure className="grande"><img loading="lazy" src="img/hamburguesas.webp" width="1400" height="915" alt="Dos hamburguesas con jalapeño, papas y dos bebidas" /></figure>
          <figure><img loading="lazy" src="img/salon.webp" width="1190" height="850" alt="Mesas con mantel rojo entre troncos y helechos" /></figure>
          <figure><img loading="lazy" src="img/pastel.webp" width="792" height="866" alt="Pastel helado con chocolate y dos cafés" /></figure>
          <p>Hay desayunos con refil de café, menú infantil y pastel helado para la sobremesa.</p>
        </section>

        <Temporadas />

        <section className="visita" id="visita">
          <figure><img loading="lazy" src="img/entrada.webp" width="965" height="1385" alt="Entrada de Bambú con su letrero y un bambú alto junto a la puerta" /></figure>
          <div>
            <h2>Visítanos</h2>
            <p>Cumpleaños, comidas de trabajo, presentaciones o una tarde cualquiera. Cuéntanos la fecha y cuántos serán.</p>
            <Contacto />
          </div>
        </section>
      </main>
      <Pie />
    </>
  );
}
