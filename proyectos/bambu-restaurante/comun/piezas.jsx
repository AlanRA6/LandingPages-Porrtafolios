// Piezas que usan las tres páginas.
import { useEffect, useState } from "react";
import { config, FACEBOOK, MAPA } from "./datos.js";

// Abre WhatsApp si hay número en config.js; si no, lleva a "Visítanos"
export function EnlaceWhatsapp({ mensaje, className = "boton", children }) {
  const wa = config.whatsapp && {
    href: `https://wa.me/52${config.whatsapp}?text=${encodeURIComponent(mensaje)}`,
    target: "_blank",
    rel: "noopener",
  };
  return <a className={className} href="#visita" {...wa}>{children}</a>;
}

export function AvisoWhatsapp() {
  if (config.whatsapp) return null;
  return <p className="nota">El WhatsApp está por confirmar. Mientras tanto, búscanos en Facebook.</p>;
}

// Contenido de la lista de datos; cada página pone su propio <dl>
export function DatosContacto() {
  return (
    <>
      <div><dt>Dirección</dt><dd>Emiliano Zapata #65, Col. Centro<br />Progreso de Obregón, Hgo.<br /><a href={MAPA} target="_blank" rel="noopener">Cómo llegar</a></dd></div>
      <div><dt>Horarios</dt><dd>{config.horarios || "Por confirmar"}</dd></div>
      <div><dt>Reservaciones</dt><dd>{config.telefonos || "Teléfono por confirmar"}</dd></div>
      <div><dt>Redes</dt><dd><a href={FACEBOOK} target="_blank" rel="noopener">Restaurante Bambu en Facebook</a></dd></div>
    </>
  );
}

// La clase `quieto` en <html> la leen el CSS y las escenas 3D
export function BotonPausa() {
  const [quieto, setQuieto] = useState(false);
  useEffect(() => { document.documentElement.classList.toggle("quieto", quieto); }, [quieto]);
  return (
    <button type="button" className="pausa" aria-label={quieto ? "Reanudar animaciones" : "Pausar animaciones"} onClick={() => setQuieto(!quieto)}>
      <svg viewBox="0 0 16 16"><path d={quieto ? "M4 2l10 6-10 6z" : "M3 2h4v12H3zM9 2h4v12H9z"} /></svg>
    </button>
  );
}
