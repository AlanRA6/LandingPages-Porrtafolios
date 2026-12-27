import { useRef, useState } from "react";
import { mensajes, temporada, tragos } from "../../../comun/datos.js";
import { EnlaceWhatsapp } from "../../../comun/piezas.jsx";
import { useEscena } from "../../../comun/useEscena.js";
import { Flecha, Seccion } from "./base.jsx";
import { Brotes, Follaje } from "./bosque.jsx";

const escena = import("../escenas/copa.js");

const insignias = {
  normal: "Restaurante bar en Progreso de Obregón",
  septiembre: "Septiembre mexicano en Bambú",
  octubre: "Octubre de Halloween en Bambú",
  diciembre: "Ya es Navidad en Bambú",
};

export function Portada() {
  const marco = useRef(null), lienzo = useRef(null), centro = useRef(null);
  const [elegido, setElegido] = useState(0); // el que se tocó en la lista
  const [servido, setServido] = useState(0); // el que ya está en la copa
  const [oculto, setOculto] = useState(false); // el nombre se esconde a medio cambio
  const [lista, setLista] = useState(false);
  const pendiente = useRef(0);

  const controles = useEscena(async (signal) => {
    const { montar } = await escena;
    const c = await montar({
      marco: marco.current, lienzo: lienzo.current, centro: centro.current, signal,
      alCambiar: setServido, alOcultar: setOculto, alListo: () => setLista(true),
    });
    // Si tocaron un trago antes de que cargara la copa, se sirve ahora
    if (pendiente.current) c.servir(pendiente.current);
    return c;
  });
  const elegir = (n) => {
    setElegido(n);
    pendiente.current = n;
    controles.current?.servir(n);
  };

  return (
    <Seccion className="portada" id="inicio">
      <div className={`portada-marco${oculto ? " cambia" : ""}${lista ? " copa-lista" : ""}`} ref={marco}>
        <Follaje zona="portada" />
        <div className="portada-centro" ref={centro}>
          <p className="insignia"><span data-para={temporada}>{insignias[temporada]}</span></p>
          <h1>Del primer café a la última copa<Brotes n={0} /></h1>
          <p className="bajada">Desayunos con refil, cortes, mariscos y coctelería bajo lámparas de mimbre, en el centro de Progreso de Obregón.</p>
          <div className="acciones">
            <EnlaceWhatsapp className="boton claro" mensaje={mensajes.mesa}>Reservar mesa<Flecha /></EnlaceWhatsapp>
            <a className="boton linea" href="#carta">Ver el menú</a>
          </div>
        </div>
        <div className="copa-caja">
          <canvas id="copa" aria-hidden="true" ref={lienzo} />
          <div className="copa-pie">
            <p className="trago"><span>{tragos[servido].nombre}</span> <b className="precio">{`$${tragos[servido].precio}`}</b></p>
            <ol className="tragos" aria-label="Cambiar de trago">
              {tragos.map((d, n) => (
                <li key={d.nombre}><button type="button" aria-current={n === elegido ? "true" : undefined} onClick={() => elegir(n)}>{d.nombre}</button></li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </Seccion>
  );
}
