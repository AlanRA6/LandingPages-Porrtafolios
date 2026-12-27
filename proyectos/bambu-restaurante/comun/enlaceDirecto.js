// React dibuja la página después de que el navegador busca a dónde bajar. Aquí se hace ese salto:
// a la sección de un enlace como /#visita, o a donde estaba el visitante si recargó o regresó.
const tipo = performance.getEntriesByType("navigation")[0]?.type;
const clave = `bajado:${location.pathname}`;
let seccion = "", altura = 0, puesto = null;
try {
  if (tipo === "navigate") seccion = decodeURIComponent(location.hash.slice(1));
  else altura = Number(sessionStorage.getItem(clave)) || 0;
  addEventListener("pagehide", () => sessionStorage.setItem(clave, Math.round(scrollY)));
} catch { /* sin almacenamiento, la página abre desde arriba */ }

// Se llama al dibujar y otra vez cuando carga el 3D, salvo que ya hayan movido la página
export function irAlEnlace() {
  if (puesto !== null && Math.abs(scrollY - puesto) > 2) return;
  const destino = seccion && document.getElementById(seccion);
  if (destino) destino.scrollIntoView({ behavior: "instant" });
  else if (altura) scrollTo({ top: altura, behavior: "instant" });
  else return;
  puesto = scrollY;
}
