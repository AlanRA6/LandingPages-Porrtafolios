// Temporada, datos de config.js y botón de pausa.
(() => {
  const cfg = window.BAMBU || {};
  const raiz = document.documentElement;
  const $ = (s) => document.querySelector(s);

  const porMes = { 8: "septiembre", 9: "octubre", 11: "diciembre" };
  const validas = ["septiembre", "octubre", "diciembre", "normal"];
  const pedida = new URLSearchParams(location.search).get("temporada") || cfg.temporada;
  const temporada = validas.includes(pedida) ? pedida : porMes[new Date().getMonth()] || "normal";
  raiz.dataset.temporada = temporada;
  const actual = $(`[data-epoca="${temporada}"]`);
  if (actual) {
    actual.classList.add("es-actual");
    const ahora = document.createElement("span");
    ahora.textContent = ", ahora";
    actual.querySelector("h3").append(ahora);
  }

  if (cfg.cenasNavidad && temporada === "diciembre") $("#cenas").hidden = false;
  if (cfg.telefonos) $("#dato-telefonos").textContent = cfg.telefonos;
  if (cfg.horarios) $("#dato-horarios").textContent = cfg.horarios;
  if (cfg.whatsapp) {
    document.querySelectorAll("[data-whatsapp]").forEach((a) => {
      a.href = `https://wa.me/52${cfg.whatsapp}?text=${encodeURIComponent(a.dataset.whatsapp)}`;
      a.target = "_blank";
      a.rel = "noopener";
    });
    $("#aviso-whatsapp").hidden = true;
  }

  const flota = $(".flota");
  // Se quita donde taparía precios y donde ya hay un botón para reservar
  const tapa = new Set();
  const ver = (sel, margen) => {
    const ob = new IntersectionObserver((xs) => {
      xs.forEach((x) => tapa[x.isIntersecting ? "add" : "delete"](x.target));
      flota.classList.toggle("fuera", tapa.size > 0);
    }, { rootMargin: margen });
    document.querySelectorAll(sel).forEach((s) => ob.observe(s));
  };
  ver(".otras, .carta, .barra, .cocina", "0px 0px -88% 0px");
  ver("#visita", "0px 0px -35% 0px");

  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const PAUSA = '<svg viewBox="0 0 16 16"><path d="M3 2h4v12H3zM9 2h4v12H9z"/></svg>';
  const SEGUIR = '<svg viewBox="0 0 16 16"><path d="M4 2l10 6-10 6z"/></svg>';
  const b = document.createElement("button");
  b.type = "button";
  b.className = "pausa";
  b.innerHTML = PAUSA;
  b.setAttribute("aria-label", "Pausar animaciones");
  b.addEventListener("click", () => {
    const parado = raiz.classList.toggle("quieto");
    b.innerHTML = parado ? SEGUIR : PAUSA;
    b.setAttribute("aria-label", parado ? "Reanudar animaciones" : "Pausar animaciones");
  });
  $(".marco").append(b);
})();
