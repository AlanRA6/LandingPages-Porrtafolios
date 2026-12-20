// Piña rellena en 3D. Gira con el scroll y se abre al pasar el puntero o tocarla.
import { T, anillos, tubo, cerrar, piel, malla, ruido, col, mezcla, suave, azar, tactil, quieto } from "./escena.js";

const lienzo = document.querySelector("#pina");
const { lerp, clamp } = T.MathUtils;

if (lienzo && document.documentElement.classList.contains("con3d")) {
  // Se arma hasta que está cerca de verse
  const ob = new IntersectionObserver(([x]) => {
    if (!x.isIntersecting) return;
    ob.disconnect();
    try { montar(); } catch (e) { lienzo.hidden = true; console.warn("Sin piña 3D:", e.message); }
  }, { rootMargin: "700px" });
  ob.observe(lienzo);
}

function montar() {
  const render = new T.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true });
  render.toneMapping = T.ACESFilmicToneMapping;
  render.toneMappingExposure = 1.15;
  render.shadowMap.enabled = true;
  render.shadowMap.type = T.PCFShadowMap;
  const mundo = new T.Scene();
  mundo.environment = new T.PMREMGenerator(render).fromScene(new T.RoomEnvironment(), 0.04).texture;
  mundo.environmentIntensity = 0.5;
  const camara = new T.PerspectiveCamera(28, 1, 0.1, 60);
  const sol = new T.DirectionalLight("#ffe2b8", 4);
  sol.position.set(-4, 8, 5);
  sol.castShadow = true;
  sol.shadow.mapSize.setScalar(1024);
  sol.shadow.normalBias = 0.03;
  sol.shadow.radius = 5;
  Object.assign(sol.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 20 });
  const contra = new T.DirectionalLight("#ff9a6b", 1.4);
  contra.position.set(5, 2, -5);
  mundo.add(sol, contra);

  const fruta = new T.Group();
  mundo.add(fruta);

  // Media piña: abajo la cáscara con sus ojos, arriba la pulpa ahuecada
  const L = 1.75, ANCHO = 1.12;
  const radio = (u) => ANCHO * Math.pow(Math.max(0, Math.sin(Math.PI * clamp(u, 0, 1))), 0.48);
  const oro = col("#b9701c"), verde = col("#59692a"), pico = col("#4a2a10"), pulpa = col("#f3c02f"), clara = col("#f9dc6b");
  const ojo = (u, a) => { const x = u * 11, y = (a / Math.PI) * 7; return Math.abs(Math.sin((x + y) * Math.PI * 0.5) * Math.sin((x - y) * Math.PI * 0.5)); };
  const cascara = malla(anillos(tactil ? 90 : 150, tactil ? 110 : 180, (u, a) => {
    const R = radio(u), c = Math.cos(a), s = Math.sin(a), x = lerp(-L, L, u);
    if (s >= 0) {
      const borde = 1 - suave(Math.max(Math.abs(c), Math.abs(u - 0.5) * 2.15), 0.62, 0.86);
      return new T.Vector3(x, -borde * 0.5 + ruido(x * 7, 1, c * R * 7) * 0.015, c * R);
    }
    const b = ojo(u, a), k = 1 + (b * 0.11 - 0.03) * suave(-s, 0, 0.2) * suave(Math.min(u, 1 - u), 0, 0.1);
    return new T.Vector3(x, s * R * 0.95 * k, c * R * k);
  }, (u, a) => {
    const s = Math.sin(a), c = Math.abs(Math.cos(a));
    if (s >= 0) return c > 0.95 ? mezcla(pulpa, oro, (c - 0.95) * 18) : mezcla(clara, pulpa, ruido(u * 30, c * 12, 2) * 0.6 + 0.5);
    const b = ojo(u, a);
    return mezcla(mezcla(verde, oro, suave(b, 0.15, 0.6)), pico, suave(b, 0.86, 0.98) * 0.8);
  }), piel({ roughness: 0.6, clearcoat: 0.15 }));
  fruta.add(cascara);

  // Penacho
  const hoja = col("#2f5a2a"), tierna = col("#86a64a"), mh = piel({ roughness: 0.55 });
  for (let i = 0; i < 30; i++) {
    const a = i * 2.4, n = i / 29, ab = lerp(0.12, 0.85, n), largo = lerp(1.5, 0.75, n), y = Math.sin(a), z = Math.cos(a), x0 = L - 0.12 - n * 0.1;
    fruta.add(malla(tubo([[x0, y * 0.1 - 0.2, z * 0.14], [x0 + largo * 0.4, y * ab * 0.4 - 0.16, z * ab * 0.45], [x0 + largo * 0.8, y * ab * 0.95 - 0.1, z * ab], [x0 + largo * 0.98, y * ab * 1.45 - 0.12, z * ab * 1.5]], 22, 10,
      (u) => [0.022 * (1 - u * 0.7), 0.15 * Math.pow(1 - u, 0.7) + 0.002], (u) => mezcla(hoja, tierna, u * 0.5 + ruido(i, u * 5, 1) * 0.25)), mh));
  }

  // Relleno gratinado
  const relleno = new T.Group();
  fruta.add(relleno);
  const queso = col("#e79a2c"), tostado = col("#8c420f"), diabla = col("#a82a0c");
  relleno.add(malla(anillos(90, 110, (u, a) => {
    const f = Math.sin(u * Math.PI), x = lerp(-1.22, 1.22, u), c = Math.cos(a), s = Math.sin(a), n = ruido(x * 3.4, s * 2.4, c * 2.4) + ruido(x * 9, s * 6, c * 6) * 0.35;
    return new T.Vector3(x, -0.22 + s * (0.38 + n * 0.13) * Math.pow(f, 0.5), c * (0.72 + n * 0.05) * Math.pow(f, 0.5));
  }, (u, a, p) => {
    const n = ruido(p.x * 4, p.y * 4, p.z * 4), m = ruido(p.x * 11, p.y * 11, p.z * 11);
    return mezcla(mezcla(queso, diabla, suave(n, 0.05, 0.45) * 0.85), tostado, suave(m, 0, 0.55) * 0.8);
  }), piel({ roughness: 0.38, clearcoat: 0.45, clearcoatRoughness: 0.35 })));

  // Camarones sobre el gratinado
  const rosa = col("#f08a62"), blanco = col("#ffe3cf"), rojo = col("#c8401f"), mc = piel({ roughness: 0.32, clearcoat: 0.6 });
  const camarones = [[-0.85, 0.12, 0.4], [-0.3, -0.2, 2.2], [0.2, 0.2, 0.9], [0.8, -0.08, 2.8]].map(([x, z, g], i) => {
    const o = new T.Group(), arco = [];
    for (let k = 0; k <= 8; k++) { const a = -0.4 + (k / 8) * 3.7, R = lerp(0.29, 0.33, k / 8); arco.push([Math.cos(a) * R, Math.sin(a) * R, 0]); }
    o.add(malla(tubo(arco, 70, 24, (u) => { const r = lerp(0.135, 0.055, u * u) * cerrar(u, 0.12) * (1 + 0.05 * Math.sin(u * 44)); return [r, r]; },
      (u, a) => mezcla(mezcla(rosa, blanco, suave(Math.sin(u * 44), 0, 0.9) * 0.75), rojo, suave(Math.cos(a), 0.5, 1) * 0.6)), mc));
    const f = arco[8], d = -0.4 + 3.7 + Math.PI / 2;
    [-0.35, 0.35].forEach((s) => o.add(malla(tubo([[f[0], f[1], 0], [f[0] + Math.cos(d + s) * 0.1, f[1] + Math.sin(d + s) * 0.1, 0], [f[0] + Math.cos(d + s) * 0.25, f[1] + Math.sin(d + s) * 0.25, 0]], 12, 10,
      (u) => { const r = Math.sin(clamp(u, 0, 1) * Math.PI) * 0.08; return [r, r * 0.4]; }, () => rojo), mc)));
    o.rotation.set(-1.0, g * 0.25 - 0.3, g);
    o.userData = { x, z, i };
    relleno.add(o);
    return o;
  });

  // Vapor
  const tela = document.createElement("canvas");
  tela.width = tela.height = 64;
  const x2 = tela.getContext("2d"), gr = x2.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, "rgba(255,255,255,.5)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  x2.fillStyle = gr; x2.fillRect(0, 0, 64, 64);
  const tx = new T.CanvasTexture(tela);
  const vapor = Array.from({ length: 8 }, (_, i) => {
    const s = new T.Sprite(new T.SpriteMaterial({ map: tx, transparent: true, depthWrite: false }));
    s.userData = { f: i / 8, x: (azar() - 0.5) * 2 };
    fruta.add(s);
    return s;
  });

  let ancho = 1, alto = 1, visible = true, meta = 0, p = -1, t = 0, sobre = 0, abre = 0, px = 0, py = 0, gx = 0, gy = 0, sucio = true, tq = 0;
  const medir = () => {
    ancho = lienzo.clientWidth; alto = lienzo.clientHeight;
    if (!ancho || !alto) return;
    render.setPixelRatio(Math.min(devicePixelRatio, tactil ? 1.5 : 1.6));
    render.setSize(ancho, alto, false);
    camara.aspect = ancho / alto;
    const d = Math.max(8.6, 5.1 / (0.4987 * camara.aspect));
    camara.position.set(0, d * 0.6, d * 0.8);
    camara.lookAt(0.1, 0.1, 0);
    camara.updateProjectionMatrix();
    sucio = true;
  };
  lienzo.addEventListener("pointermove", (e) => {
    const r = lienzo.getBoundingClientRect();
    px = ((e.clientX - r.left) / r.width) * 2 - 1; py = ((e.clientY - r.top) / r.height) * 2 - 1; sobre = 1;
    clearTimeout(tq);
  }, { passive: true });
  lienzo.addEventListener("pointerdown", () => { sobre = 1; clearTimeout(tq); }, { passive: true });
  lienzo.addEventListener("pointerleave", (e) => { clearTimeout(tq); tq = setTimeout(() => { sobre = px = py = 0; }, e.pointerType === "touch" ? 1800 : 0); });

  let antes = performance.now();
  function cuadro(ahora) {
    requestAnimationFrame(cuadro);
    const dt = Math.min((ahora - antes) / 1000, 0.05);
    antes = ahora;
    if (!visible || ancho < 2) return;
    const r = lienzo.getBoundingClientRect();
    meta = clamp((innerHeight - r.top) / (innerHeight + r.height), 0, 1);
    const pausa = quieto || document.documentElement.classList.contains("quieto"), previo = p;
    if (!pausa) t += dt;
    p = quieto ? 0.5 : p < 0 ? meta : p + (meta - p) * (1 - Math.exp(-dt * 7));
    if (pausa && Math.abs(p - previo) < 0.0002 && !sucio && Math.abs(sobre - abre) < 0.002) return;
    sucio = false;
    const s = 1 - Math.exp(-dt * 6);
    abre += (sobre - abre) * s; gx += ((pausa ? 0 : py * 0.25) - gx) * s; gy += ((pausa ? 0 : px * 0.5) - gy) * s;
    fruta.rotation.set(gx + 0.1, lerp(-1.5, 1.1, p) + gy, 0.12 + Math.sin(t * 0.7) * 0.03);
    fruta.position.set(-0.6, lerp(-0.5, 0.15, suave(p, 0.1, 0.5)) + Math.sin(t) * 0.05, 0);
    fruta.scale.setScalar(lerp(0.75, 1, suave(p, 0.08, 0.42)));
    relleno.position.y = abre * 0.28;
    camarones.forEach((o) => {
      const { x, z, i } = o.userData, b = Math.sin(t * 2 + i * 1.6);
      o.position.set(x * (1 + abre * 0.12), 0.26 + abre * (0.34 + b * 0.08), z);
      o.rotation.y = i * 0.5 - 0.6 + abre * Math.sin(t * 1.3 + i) * 0.9;
    });
    vapor.forEach((v) => {
      const f = (t * 0.2 + v.userData.f) % 1;
      v.position.set(v.userData.x, 0.3 + f * 1.8, Math.sin(t + v.userData.f * 9) * 0.2);
      v.scale.setScalar(0.5 + f * 1.4);
      v.material.opacity = Math.sin(f * Math.PI) * (0.1 + abre * 0.12);
    });
    render.render(mundo, camara);
  }
  new ResizeObserver(medir).observe(lienzo);
  new IntersectionObserver(([x]) => (visible = x.isIntersecting)).observe(lienzo);
  medir();
  requestAnimationFrame(cuadro);
}
