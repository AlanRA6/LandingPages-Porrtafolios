import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { categoria, mensajes, menu, platillo } from "../../../comun/datos.js";
import { irAlEnlace } from "../../../comun/enlaceDirecto.js";
import { EnlaceWhatsapp } from "../../../comun/piezas.jsx";
import { conMovimiento, Contacto, Grupo, Temporadas } from "../../../comun/propuestas.jsx";
import Splash from "./Splash.jsx";

// `clave` es la pestaña de la carta que abre cada momento del día
const momentos = [
  { clave: "desayunos", nombre: "Desayunos", texto: "Chilaquiles, omelettes y molletes, con refil de café.", foto: "cafe", w: 1000, h: 1108, alt: "Taza de café sobre un mantel rojo, con el salón al fondo" },
  { clave: "carnes", nombre: "Comida", texto: "Cortes al grill, mariscos y platos para compartir.", foto: "hamburguesas", w: 1200, h: 784, alt: "Dos hamburguesas con jalapeño, papas y dos bebidas" },
  { clave: "infantil", nombre: "Postres", texto: "Pastel helado, flan napolitano y plátanos machos.", foto: "pastel", w: 792, h: 866, alt: "Pastel helado con chocolate y dos cafés" },
  { clave: "bar", nombre: "Barra", texto: "Margaritas, palomas, mezcal y cerveza preparada.", foto: "bebida", w: 712, h: 840, alt: "Bebida verde escarchada en copa de vidrio" },
];

const servidos = [
  { foto: "club-sandwich", w: 700, h: 510, nombre: "Club sándwich", precio: platillo("desayunos", "Club sándwich").precio, alt: "Club sándwich con papas a la francesa y café" },
  { foto: "chile-nogada", w: 1000, h: 981, nombre: "Chile en nogada", dato: "Septiembre", alt: "Chile en nogada con granada, nuez y plátano frito" },
  { foto: "malteada", w: 480, h: 760, nombre: "Malteada", precio: platillo("bebidas", "Malteada").precio, alt: "Malteada de fresa con jarabe de chocolate" },
];

const especialidades = categoria("carnes").grupos[0].platillos;
const deLaBarra = ["Bambú & Beer", "Bambú Dance", "Margarita", "Paloma", "Piña colada", "Mojito", "Vampiro", "Camaronchela"].map((n) => platillo("bar", n));

const Flecha = () => <svg className="flecha" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 10 10 2M3.5 2H10v6.5" /></svg>;

const Foto = ({ foto, w, h, alt, ...mas }) => <img loading="lazy" src={`img/${foto}.webp`} width={w} height={h} alt={alt} {...mas} />;

// Las fotos con data-abre se abren en círculo la primera vez que se ven
function useAbrirFotos() {
  useEffect(() => {
    if (!conMovimiento) return;
    document.documentElement.classList.add("mov");
    const ob = new IntersectionObserver((xs) => xs.forEach((x) => {
      if (!x.isIntersecting) return;
      x.target.classList.add("abierta");
      ob.unobserve(x.target);
    }), { threshold: 0.2 });
    document.querySelectorAll("[data-abre]").forEach((f) => ob.observe(f));
    return () => ob.disconnect();
  }, []);
}

function Cabecera() {
  const [solida, setSolida] = useState(false);
  useEffect(() => {
    const ver = () => setSolida(scrollY > 40);
    ver();
    addEventListener("scroll", ver, { passive: true });
    return () => removeEventListener("scroll", ver);
  }, []);
  return (
    <header className={`cabecera${solida ? " solida" : ""}`}>
      <a className="marca" href="#inicio"><img src="img/logo-600.webp" width="600" height="471" alt="Bambú Restaurante Bar, ir al inicio" /></a>
      <nav aria-label="Principal">
        <a className="solo-ancho" href="#lugar">El lugar</a>
        <a href="#carta">Menú</a>
        <a className="solo-ancho" href="#temporadas">Temporadas</a>
        <a href="#visita">Visítanos</a>
      </nav>
      <EnlaceWhatsapp className="enlace" mensaje={mensajes.mesa}>Reservar <Flecha /></EnlaceWhatsapp>
    </header>
  );
}

// Los aros nacen del letrero redondo de la barra: comparten sus coordenadas dentro de la foto
function Portada({ splash }) {
  return (
    <section className={`portada${splash ? " tras-splash" : ""}${splash === "arma" ? " en-pausa" : ""}`} id="inicio">
      <div className="escena">
        <img src="img/barra.webp" srcSet="img/barra-1000.webp 1000w, img/barra.webp 1600w" sizes="max(100vw, 134vh)" width="1600" height="1200" fetchPriority="high" alt="La barra de Bambú, con su letrero redondo, copas colgadas y repisas de botellas" />
        <svg className="aros" viewBox="0 0 1600 1200" aria-hidden="true">
          {[236, 392, 610, 900].map((r, n) => <circle key={r} style={{ "--n": n }} cx="818" cy="937" r={r} pathLength="1" />)}
        </svg>
      </div>
      <div className="portada-texto">
        <div>
          <h1>La <span>sobremesa</span> es aquí</h1>
          <p className="letra">Bambú, restaurante bar</p>
        </div>
        <div className="portada-lado">
          <p>Desayunos, cortes, mariscos y coctelería en el centro de Progreso de Obregón, Hidalgo.</p>
          <a className="enlace" href="#carta">Ver el menú <Flecha /></a>
        </div>
      </div>
    </section>
  );
}

function Lugar() {
  return (
    <section className="lugar" id="lugar">
      <figure className="lugar-alta" data-abre><Foto foto="entrada" w="900" h="1292" alt="Pasillo de entrada junto a un muro de bambú alto" /></figure>
      <div className="lugar-texto">
        <h2>Se entra por el bambú</h2>
        <p className="letra">y se queda uno en la mesa</p>
        <p>El pasillo corre junto al bambú hasta la puerta. Adentro te esperan muros de madera, lámparas tejidas y una barra con el letrero de la casa.</p>
        <p>Ven a desayunar, a comer con la familia o a brindar. También recibimos eventos.</p>
        <EnlaceWhatsapp className="enlace" mensaje={mensajes.evento}>Preguntar por un evento <Flecha /></EnlaceWhatsapp>
      </div>
      <figure className="lugar-baja" data-abre><Foto foto="mesa" w="1000" h="1100" alt="Mesa de madera con chile en nogada, flores, cerveza y tequila" /></figure>
    </section>
  );
}

function Dia({ verCarta }) {
  const [{ activo, previo }, setFoto] = useState({ activo: 0, previo: -1 });
  // Las fotos tapadas no se descargan solas: se piden al acercarse a la sección
  const seccion = useRef(null);
  const [cerca, setCerca] = useState(false);
  useEffect(() => {
    const ob = new IntersectionObserver(([x]) => x.isIntersecting && setCerca(true), { rootMargin: "600px" });
    ob.observe(seccion.current);
    return () => ob.disconnect();
  }, []);
  const elegir = (n) => setFoto((f) => (f.activo === n ? f : { activo: n, previo: f.activo }));
  return (
    <section className="dia" ref={seccion}>
      <h2>Del primer café a la última copa</h2>
      <ul className="momentos">
        {momentos.map((m, n) => (
          <li key={m.clave} className={n === activo ? "activo" : n === previo ? "previo" : undefined}>
            <a href="#carta" onClick={() => verCarta(m.clave)} onPointerEnter={() => elegir(n)} onFocus={() => elegir(n)}>
              <h3 className="letra">{m.nombre}</h3>
              <p>{m.texto}</p>
              <Flecha />
            </a>
            <figure><Foto foto={m.foto} w={m.w} h={m.h} alt={m.alt} loading={cerca ? "eager" : "lazy"} /></figure>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Servido() {
  return (
    <section className="servido">
      <h2>Servido en Bambú</h2>
      <p className="letra">fotos de nuestra mesa</p>
      <ul>
        {servidos.map((s) => (
          <li key={s.foto} style={{ "--prop": s.w / s.h }}>
            <figure data-abre><Foto foto={s.foto} w={s.w} h={s.h} alt={s.alt} /></figure>
            <p><span>{s.nombre}</span><span>{s.precio ? `$${s.precio}` : s.dato}</span></p>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Especialidades({ verCarta }) {
  return (
    <section className="especialidades">
      <div className="especialidades-cabeza">
        <h2>Especia&shy;lidades</h2>
        <p className="letra">para pedir al centro</p>
        <a className="enlace" href="#carta" onClick={() => verCarta("carnes")}>Ver carnes y mariscos <Flecha /></a>
      </div>
      <ul>
        {especialidades.map((p) => (
          <li key={p.nombre}><h3>{p.nombre}</h3><b>{`$${p.precio}`}</b><p>{p.detalle}</p></li>
        ))}
      </ul>
    </section>
  );
}

function Barra({ verCarta }) {
  return (
    <section className="barra">
      <div className="barra-texto">
        <h2>La barra</h2>
        <p className="letra">salud por la compañía</p>
        <Grupo grupo={{ platillos: deLaBarra }} />
        <a className="enlace" href="#carta" onClick={() => verCarta("bar")}>Ver toda la barra <Flecha /></a>
      </div>
      <figure data-abre><Foto foto="tequila" w="1000" h="1250" alt="Tequila y un trago tricolor frente al menú de Bambú" /></figure>
    </section>
  );
}

function Carta({ abierta, abrir }) {
  const tira = useRef(null);
  // En el celular la tira se desliza: la pestaña abierta siempre queda a la vista
  useEffect(() => {
    const t = tira.current, b = t.querySelector('[aria-selected="true"]');
    t.scrollTo({ left: b.offsetLeft - (t.clientWidth - b.offsetWidth) / 2, behavior: conMovimiento ? "smooth" : "instant" });
  }, [abierta]);
  const teclas = (e) => {
    const n = menu.findIndex((c) => c.clave === abierta), fin = menu.length - 1;
    const a = { ArrowRight: n === fin ? 0 : n + 1, ArrowLeft: n ? n - 1 : fin, Home: 0, End: fin }[e.key];
    if (a === undefined) return;
    e.preventDefault();
    abrir(menu[a].clave);
    document.getElementById(`tab-${menu[a].clave}`).focus({ preventScroll: true });
  };
  return (
    <section className="carta" id="carta">
      <h2>El menú</h2>
      <p>Precios en pesos mexicanos, sujetos a cambio.</p>
      <div className="pestanas" role="tablist" aria-label="Secciones del menú" ref={tira} onKeyDown={teclas}>
        {menu.map((c) => (
          <button key={c.clave} type="button" role="tab" id={`tab-${c.clave}`} aria-controls={`panel-${c.clave}`} aria-selected={c.clave === abierta} tabIndex={c.clave === abierta ? 0 : -1} onClick={() => abrir(c.clave)}>{c.titulo}</button>
        ))}
      </div>
      {menu.map((c) => (
        <div key={c.clave} className="panel" role="tabpanel" id={`panel-${c.clave}`} aria-labelledby={`tab-${c.clave}`} hidden={c.clave !== abierta}>
          {c.grupos.map((g, i) => <Grupo key={i} grupo={g} />)}
        </div>
      ))}
    </section>
  );
}

export default function App() {
  useLayoutEffect(irAlEnlace, []);
  useAbrirFotos();
  const [seccion, setSeccion] = useState("desayunos");
  // "" (sin splash), "arma", "cierra" o "listo". Quien llega con un enlace como /#visita entra directo.
  const [splash, setSplash] = useState(conMovimiento && !location.hash ? "arma" : "");
  return (
    <>
      {splash && splash !== "listo" && <Splash alCerrar={() => setSplash("cierra")} alTerminar={() => setSplash("listo")} />}
      <a className="saltar" href="#carta">Saltar al menú</a>
      <Cabecera />
      <main>
        <Portada splash={splash} />
        <Lugar />
        <Dia verCarta={setSeccion} />
        <Servido />
        <Especialidades verCarta={setSeccion} />
        <Barra verCarta={setSeccion} />
        <Carta abierta={seccion} abrir={setSeccion} />
        <Temporadas />
        <section className="visita" id="visita">
          <Foto foto="salon" w="1200" h="620" alt="" />
          <div className="papel">
            <div>
              <h2>Te guardamos lugar</h2>
              <p>Cuéntanos la fecha y cuántos serán.</p>
            </div>
            <Contacto />
          </div>
          <footer>
            <img loading="lazy" src="img/logo-600.webp" width="600" height="471" alt="Logo de Bambú Restaurante Bar" />
            <p>Espacio libre de humo. Venta de alcohol solo a mayores de 18 años. Evita el exceso.</p>
          </footer>
        </section>
      </main>
    </>
  );
}
