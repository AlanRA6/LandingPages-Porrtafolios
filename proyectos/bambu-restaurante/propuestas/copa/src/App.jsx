import { useLayoutEffect, useRef, useState } from "react";
import { categoria, mensajes, tragos } from "../../../comun/datos.js";
import { irAlEnlace } from "../../../comun/enlaceDirecto.js";
import { BotonPausa, EnlaceWhatsapp } from "../../../comun/piezas.jsx";
import { Cabecera, conMovimiento, Contacto, Grupo, Pie, Plegable, ReservarFlotante, Temporadas } from "../../../comun/propuestas.jsx";
import { useEscena } from "../../../comun/useEscena.js";

const escena = import("./escenas/copa.js");

export default function App() {
  useLayoutEffect(irAlEnlace, []);
  const acto = useRef(null), marco = useRef(null), lienzo = useRef(null), vitrina = useRef(null), seccion = useRef(null);
  const [activo, setActivo] = useState(0);
  // Mientras una copa se transforma en otra, los textos se esconden
  const [oculto, setOculto] = useState(false);
  // Trago servido junto a la lista de la barra (-1 = la copa sigue arriba)
  const [enBarra, setEnBarra] = useState(-1);
  const [lista3d, setLista3d] = useState(false);

  const controles = useEscena(async (signal) => {
    const { montar } = await escena;
    signal.throwIfAborted();
    const c = montar({
      acto: acto.current, marco: marco.current, lienzo: lienzo.current, vitrina: vitrina.current, seccion: seccion.current, signal,
      alCambiar: setActivo, alOcultar: setOculto, alServirEnBarra: setEnBarra,
    });
    setLista3d(true);
    return c;
  });

  // Los tragos en 3D también responden desde su renglón en la lista
  const renglon = (p) => {
    const n = tragos.indexOf(p);
    if (n < 0) return {};
    return {
      className: n === enBarra ? "servido" : undefined,
      onPointerEnter: () => controles.current?.fijar(n),
      onPointerLeave: () => controles.current?.fijar(-1),
    };
  };
  const servido = tragos[enBarra];

  return (
    <>
      <a className="saltar" href="#carta">Saltar al menú</a>
      <Cabecera />
      <ReservarFlotante />
      <main>
        <section className="acto" id="inicio" aria-label="Tragos de la barra" ref={acto}>
          <div className={`marco${oculto ? " cambia" : ""}`} ref={marco}>
            <canvas id="lienzo" aria-hidden="true" ref={lienzo} />
            <div className="capa">
              <div className="saludo">
                <h1>¿Qué te servimos?</h1>
                <ol className="fichas">
                  {tragos.map((d, n) => (
                    <li key={d.nombre} className={`ficha${n === activo ? " activa" : ""}`} inert={lista3d && n !== activo}>
                      <h2>{d.nombre}</h2><p><b>{`$${d.precio}`}</b></p>
                    </li>
                  ))}
                </ol>
                <div className="acciones">
                  <EnlaceWhatsapp mensaje={mensajes.mesa}>Reservar mesa</EnlaceWhatsapp>
                  <a className="boton linea" href="#carta">Ver la barra</a>
                </div>
              </div>
              <ol className="indice" aria-label="Cambiar de trago">
                {tragos.map((d, n) => (
                  <li key={d.nombre}>
                    <button
                      type="button"
                      aria-current={n === activo ? "true" : undefined}
                      onClick={() => controles.current?.ir(n)}
                      onPointerEnter={(e) => { if (e.pointerType === "mouse") controles.current?.asomar(n); }}
                      onPointerLeave={() => controles.current?.asomar(-1)}
                    >{d.nombre}</button>
                  </li>
                ))}
              </ol>
            </div>
            {conMovimiento && <BotonPausa />}
          </div>
        </section>

        <section className="barra" id="carta" ref={seccion}>
          <div className="barra-cabeza">
            <h2>Toda la barra</h2>
            <p>Precios en pesos mexicanos, sujetos a cambio. Las copas de arriba son ilustraciones 3D; la presentación puede variar.</p>
          </div>
          <div className="barra-lista">
            {categoria("bar").grupos.map((g) => <Grupo key={g.titulo} grupo={g} renglon={renglon} />)}
          </div>
          <div className="vitrina" aria-hidden="true" ref={vitrina}><p>{servido && `${servido.nombre} $${servido.precio}`}</p></div>
        </section>

        <section className="foto-barra">
          <figure><img loading="lazy" src="img/barra.webp" width="875" height="1095" alt="Barra de madera con el letrero de Bambú Restaurante Bar y repisas de botellas" /></figure>
          <figure><img loading="lazy" src="img/tequila.webp" width="1080" height="1350" alt="Tequila y un trago tricolor frente al menú de Bambú" /></figure>
        </section>

        <section className="cocina">
          <h2>Y para acompañar</h2>
          <div>
            <Plegable clave="entradas" abierto />
            {["carnes", "desayunos", "infantil", "bebidas"].map((c) => <Plegable key={c} clave={c} />)}
          </div>
        </section>

        <Temporadas />

        <section className="visita" id="visita">
          <div>
            <h2>Te guardamos lugar</h2>
            <p>Cumpleaños, comidas de trabajo, presentaciones o una noche cualquiera. Cuéntanos la fecha y cuántos serán.</p>
            <Contacto />
          </div>
        </section>
      </main>
      <Pie />
    </>
  );
}
