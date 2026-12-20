(() => {
  const cfg = window.BAMBU || {};
  const root = document.documentElement;
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const mov = root.classList.contains("mov");

  // Temporada: ?temporada= para previsualizar, luego config.js, luego el mes.
  const porMes = { 8: "septiembre", 9: "octubre", 11: "diciembre" };
  const validas = ["septiembre", "octubre", "diciembre", "normal"];
  const pedida = new URLSearchParams(location.search).get("temporada") || cfg.temporada;
  const temporada = validas.includes(pedida) ? pedida : porMes[new Date().getMonth()] || "normal";
  root.dataset.temporada = temporada;
  const actual = $(`[data-epoca="${temporada}"]`);
  actual?.classList.add("es-actual");

  if (cfg.cenasNavidad && temporada === "diciembre") $("#cenas").hidden = false;
  if (cfg.telefonos) $("#dato-telefonos").textContent = cfg.telefonos;
  if (cfg.horarios) $("#dato-horarios").textContent = cfg.horarios;
  if (cfg.whatsapp) {
    $$("[data-whatsapp]").forEach((a) => {
      a.href = `https://wa.me/52${cfg.whatsapp}?text=${encodeURIComponent(a.dataset.whatsapp)}`;
      a.target = "_blank";
      a.rel = "noopener";
    });
    $("#aviso-whatsapp").hidden = true;
  }

  // Menú en pestañas. Sin JavaScript se ve completo.
  const lista = $(".pestanas");
  const tabs = $$(".pestanas button");
  const paneles = tabs.map((t) => document.getElementById(t.getAttribute("aria-controls")));
  const marcador = document.createElement("span");
  marcador.className = "marcador";
  marcador.setAttribute("aria-hidden", "true");
  lista.prepend(marcador);
  lista.hidden = false;
  $(".paneles").classList.add("con-js");
  let elegida = 0;
  // Fotos del menú: al entrar solo baja la de la pestaña abierta
  const traer = (img) => {
    if (!img?.dataset.src) return;
    if (img.dataset.srcset) img.srcset = img.dataset.srcset;
    img.src = img.dataset.src;
    delete img.dataset.src;
    delete img.dataset.srcset;
  };
  const colocar = () => {
    const t = tabs[elegida];
    marcador.style.width = `${t.offsetWidth}px`;
    marcador.style.transform = `translateX(${t.offsetLeft - marcador.offsetLeft}px)`;
  };
  const elegir = (i, { foco = false, guardar = true, animar = false } = {}) => {
    elegida = i;
    const clave = tabs[i].id.slice(4);
    tabs.forEach((t, j) => {
      t.setAttribute("aria-selected", i === j);
      t.tabIndex = i === j ? 0 : -1;
      paneles[j].hidden = i !== j;
      paneles[j].classList.remove("entra");
    });
    $$("[data-vista]").forEach((v) => {
      v.classList.toggle("activa", v.dataset.vista === clave);
      if (v.dataset.vista === clave) traer(v.querySelector("img"));
    });
    if (animar) {
      paneles[i].querySelectorAll("li").forEach((li, n) => li.style.setProperty("--i", Math.min(n, 9)));
      paneles[i].classList.add("entra");
    }
    colocar();
    if (foco) tabs[i].focus();
    lista.scrollTo({ left: tabs[i].offsetLeft - (lista.clientWidth - tabs[i].clientWidth) / 2 });
    if (guardar) {
      const url = new URL(location.href);
      url.searchParams.set("menu", clave);
      history.replaceState(null, "", url);
    }
  };
  tabs.forEach((t, i) => {
    paneles[i].setAttribute("role", "tabpanel");
    paneles[i].setAttribute("aria-labelledby", t.id);
    // e.detail es 0 con teclado: en ese caso no se anima.
    t.addEventListener("click", (e) => elegir(i, { animar: e.detail > 0 }));
    t.addEventListener("keydown", (e) => {
      const paso = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (paso === undefined) return;
      e.preventDefault();
      elegir((paso + tabs.length) % tabs.length, { foco: true });
    });
  });
  const enEnlace = tabs.findIndex((t) => t.id === `tab-${new URLSearchParams(location.search).get("menu")}`);
  elegir(enEnlace >= 0 ? enEnlace : new Date().getHours() < 12 ? 0 : 1, { guardar: false });
  // Las fotos del menú las aparta un script en index.html; elegir() trae la de la pestaña abierta.
  // Las demás bajan en cuanto alguien se acerca a las pestañas
  const traerTodas = () => $$("[data-vista] img").forEach(traer);
  ["pointerenter", "focusin", "touchstart"].forEach((e) => lista.addEventListener(e, traerTodas, { once: true, passive: true }));
  document.fonts.ready.then(colocar);
  addEventListener("resize", colocar);

  // Palabras sueltas para que entren una tras otra
  const partir = (nodo, cuenta) => {
    [...nodo.childNodes].forEach((h) => {
      if (h.nodeType === 1) return partir(h, cuenta);
      const trozos = document.createDocumentFragment();
      h.textContent.split(/(\s+)/).forEach((w) => {
        if (!w.trim()) return trozos.append(w);
        const s = document.createElement("span");
        s.className = "pal";
        s.textContent = w;
        s.style.setProperty("--i", cuenta.n++);
        trozos.append(s);
      });
      h.replaceWith(trozos);
    });
  };
  if (mov) $$('[data-rev="palabras"]').forEach((n) => partir(n, { n: 0 }));

  // Revelado al bajar
  const ojo = new IntersectionObserver((entradas) => {
    entradas.forEach((x) => {
      if (!x.isIntersecting && x.boundingClientRect.top > 0) return;
      x.target.classList.add("ver");
      ojo.unobserve(x.target);
    });
  }, { rootMargin: "0px 0px -10% 0px" });
  $$("[data-rev]").forEach((el) => {
    const hermanos = [...el.parentElement.children].filter((c) => c.hasAttribute("data-rev"));
    el.style.setProperty("--i", Math.min(hermanos.indexOf(el), 4));
    ojo.observe(el);
  });

  // Barra de avance y profundidad
  const avance = $(".avance");
  const capas = $$("[data-par]");
  let pendiente = false;
  const alMover = () => {
    pendiente = false;
    const max = root.scrollHeight - innerHeight;
    avance.style.transform = `scaleX(${max ? scrollY / max : 0})`;
    if (!mov || root.classList.contains("quieto")) return;
    capas.forEach((c) => {
      const r = c.parentElement.getBoundingClientRect();
      c.style.transform = `translateY(${(r.top + r.height / 2 - innerHeight / 2) * -c.dataset.par}px)`;
    });
  };
  addEventListener("scroll", () => {
    if (pendiente) return;
    pendiente = true;
    requestAnimationFrame(alMover);
  }, { passive: true });
  alMover();

  // Lo que no se ve no se anima
  const lejos = new IntersectionObserver((l) => l.forEach((x) => x.target.classList.toggle("lejos", !x.isIntersecting)), { rootMargin: "120px 0px" });
  $$("main>section, footer").forEach((s) => lejos.observe(s));

  // Partículas de temporada y botón de pausa
  if (!mov) return;
  const colores = {
    diciembre: ["#FFFFFF", "#D9B369", "#FBF5DC"],
    septiembre: ["#3FA36B", "#FBF5DC", "#D9364C"],
    octubre: ["#E47B2B", "#D9B369", "#F0A640"],
  }[temporada];
  if (colores && actual) {
    const capa = document.createElement("div");
    capa.className = "lluvia";
    capa.setAttribute("aria-hidden", "true");
    for (let i = 0; i < 24; i++) {
      const p = document.createElement("i");
      const s = 7 + Math.random() * 7;
      p.style.cssText = `left:${Math.random() * 100}%;--t:${4 + Math.random() * 6}px;--c:${colores[i % 3]};--s:${s}s;--r:${-Math.random() * s}s;--x:${Math.random() * 90 - 45}px`;
      capa.append(p);
    }
    actual.append(capa);
  }
  const PAUSA = '<svg viewBox="0 0 16 16"><path d="M3 2h4v12H3zM9 2h4v12H9z"/></svg>';
  const SEGUIR = '<svg viewBox="0 0 16 16"><path d="M4 2l10 6-10 6z"/></svg>';
  const b = document.createElement("button");
  b.type = "button";
  b.className = "pausa";
  b.innerHTML = PAUSA;
  b.setAttribute("aria-label", "Pausar animaciones");
  b.addEventListener("click", () => {
    const parado = root.classList.toggle("quieto");
    b.innerHTML = parado ? SEGUIR : PAUSA;
    b.setAttribute("aria-label", parado ? "Reanudar animaciones" : "Pausar animaciones");
  });
  document.body.append(b);
})();
