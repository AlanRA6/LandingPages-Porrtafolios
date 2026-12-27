// Menú en pestañas.
import { useLayoutEffect, useRef, useState } from "react";
import { menu } from "../../../comun/datos.js";
import { Foto, Revelar, Seccion } from "./base.jsx";
import { Brotes } from "./bosque.jsx";

const vistas = {
  desayunos: ["club-sandwich", "Club sándwich con papas y café", "Desayunos con refil de café"],
  entradas: ["salon", "Mesas del salón entre troncos y helechos", "Para compartir al centro"],
  carnes: ["hamburguesas", "Hamburguesas con papas sobre tabla", "Del grill y del mar"],
  infantil: ["pastel", "Pastel helado con dos cafés", "El final dulce"],
  bebidas: ["malteada", "Malteada de fresa", "Frías y preparadas"],
  bar: ["tequila", "Tequila y trago tricolor", "De la barra"],
};

// ?menu= abre esa pestaña; si no, desayunos por la mañana y entradas después
const inicial = () => {
  const n = menu.findIndex((c) => c.clave === new URLSearchParams(location.search).get("menu"));
  return n >= 0 ? n : new Date().getHours() < 12 ? 0 : 1;
};

function Panel({ categoria, abierto, entra }) {
  let turno = 0; // los primeros diez platillos entran uno tras otro
  return (
    <div className={`panel${entra ? " entra" : ""}`} id={`m-${categoria.clave}`} role="tabpanel" aria-labelledby={`tab-${categoria.clave}`} hidden={!abierto}>
      <h3 className="panel-titulo">{categoria.titulo}</h3>
      {categoria.grupos.map((g, i) => [
        g.titulo && <h3 key={`t${i}`}>{g.titulo}</h3>,
        g.nota && <p key={`n${i}`} className="nota">{g.nota}</p>,
        <ul key={`l${i}`}>
          {g.platillos.map((p) => (
            <li key={p.nombre} style={{ "--i": Math.min(turno++, 9) }}>
              <div><h4>{p.nombre}</h4><span className="precio">{`$${p.precio}`}</span></div>
              {p.detalle && <p>{p.detalle}</p>}
            </li>
          ))}
        </ul>,
      ])}
    </div>
  );
}

export function Carta() {
  const [elegida, setElegida] = useState(inicial);
  const [entra, setEntra] = useState(false);
  // Al entrar solo baja la foto de la pestaña abierta; las demás, cuando alguien se acerca a las pestañas
  const [todas, setTodas] = useState(false);
  const [pedidas, setPedidas] = useState(() => [elegida]);
  const lista = useRef(null), marcador = useRef(null), botones = useRef([]);

  const colocar = () => {
    const t = botones.current[elegida], m = marcador.current;
    m.style.width = `${t.offsetWidth}px`;
    m.style.transform = `translateX(${t.offsetLeft - m.offsetLeft}px)`;
  };
  // Marca la pestaña abierta y la centra en la fila
  const centrar = () => {
    colocar();
    const l = lista.current, t = botones.current[elegida];
    l.scrollTo({ left: t.offsetLeft - (l.clientWidth - t.clientWidth) / 2 });
  };
  useLayoutEffect(() => {
    let vivo = true;
    centrar();
    // El ancho de las pestañas cambia cuando llega la tipografía
    document.fonts.ready.then(() => { if (vivo) centrar(); });
    addEventListener("resize", colocar);
    return () => { vivo = false; removeEventListener("resize", colocar); };
  }, [elegida]);

  const elegir = (i, animar) => {
    setElegida(i);
    setEntra(animar);
    setPedidas((p) => (p.includes(i) ? p : [...p, i]));
    const url = new URL(location.href);
    url.searchParams.set("menu", menu[i].clave);
    history.replaceState(null, "", url);
  };
  const conTeclas = (e, i) => {
    const paso = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: menu.length - 1 }[e.key];
    if (paso === undefined) return;
    e.preventDefault();
    const n = (paso + menu.length) % menu.length;
    elegir(n, false);
    botones.current[n].focus();
  };
  const acercarse = () => setTodas(true);

  return (
    <Seccion className="carta" id="carta" zona="carta">
      <Revelar className="titular">
        <h2>El menú<Brotes n={2} /></h2>
        <p>De los chilaquiles de la mañana al molcajete de la tarde. Precios en pesos mexicanos.</p>
      </Revelar>
      <div className="pestanas" role="tablist" aria-label="Categorías del menú" ref={lista} onPointerEnter={acercarse} onFocus={acercarse} onTouchStart={acercarse}>
        <span className="marcador" aria-hidden="true" ref={marcador} />
        {menu.map((c, i) => (
          <button
            key={c.clave} type="button" role="tab" id={`tab-${c.clave}`} aria-controls={`m-${c.clave}`}
            aria-selected={i === elegida} tabIndex={i === elegida ? 0 : -1} ref={(b) => { botones.current[i] = b; }}
            // detail es 0 con teclado: en ese caso no se anima
            onClick={(e) => elegir(i, e.detail > 0)} onKeyDown={(e) => conTeclas(e, i)}
          >{c.titulo}</button>
        ))}
      </div>
      <div className="carta-cuerpo">
        <div className="vistas">
          {menu.map((c, i) => {
            const [nombre, alt, pie] = vistas[c.clave];
            return (
              <figure key={c.clave} className={i === elegida ? "activa" : undefined}>
                <Foto nombre={nombre} alt={alt} ancho="36vw" pedir={todas || pedidas.includes(i)} />
                <figcaption>{pie}</figcaption>
              </figure>
            );
          })}
        </div>
        <div className="paneles con-js">
          {menu.map((c, i) => <Panel key={c.clave} categoria={c} abierto={i === elegida} entra={entra && i === elegida} />)}
          <p className="nota">Precios sujetos a cambio. Cualquier alimento en crudo es responsabilidad del comensal que lo solicite.</p>
        </div>
      </div>
    </Seccion>
  );
}
