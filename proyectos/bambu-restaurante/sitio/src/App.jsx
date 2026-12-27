import { useLayoutEffect } from "react";
import { irAlEnlace } from "../../comun/enlaceDirecto.js";
import { BotonPausa } from "../../comun/piezas.jsx";
import { mov } from "./componentes/base.jsx";
import { Selva } from "./componentes/bosque.jsx";
import { Carta } from "./componentes/Carta.jsx";
import { Portada } from "./componentes/Portada.jsx";
import { Avance, Cabecera, Casa, Historia, Inmersiva, Pie, Temporadas, Visita } from "./componentes/secciones.jsx";

export default function App() {
  useLayoutEffect(irAlEnlace, []);
  return (
    <>
      <Selva />
      <a className="saltar" href="#contenido">Saltar al contenido</a>
      <Avance />
      <Cabecera />
      <main id="contenido">
        <Portada />
        <Historia />
        <Carta />
        <Casa />
        <Inmersiva />
        <Temporadas />
        <Visita />
      </main>
      <Pie />
      {mov && <BotonPausa />}
    </>
  );
}
