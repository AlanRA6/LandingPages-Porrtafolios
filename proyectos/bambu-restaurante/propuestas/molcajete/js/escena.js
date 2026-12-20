// Molcajete en 3D, modelado por código. El avance lo marca el scroll de .acto.
import * as T from "./vendor/three.js";

const acto = document.querySelector(".acto");
const lienzo = document.querySelector("#lienzo");
const etiqueta = document.querySelector(".etiqueta");
const pasos = [...document.querySelectorAll(".paso")];
const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
const { lerp, clamp, smoothstep } = T.MathUtils;
const suave = (x, a, b) => smoothstep(x, a, b);
const tactil = matchMedia("(pointer: coarse)").matches;

/* ---------- ruido ---------- */
const azar = (() => { let s = 7; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();
const h3 = (x, y, z) => {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1274126177);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
};
const ruido = (x, y, z) => {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z);
  const f = (t) => t * t * (3 - 2 * t);
  const u = f(x - X), v = f(y - Y), w = f(z - Z);
  const c = (a, b, d) => h3(X + a, Y + b, Z + d);
  return lerp(
    lerp(lerp(c(0, 0, 0), c(1, 0, 0), u), lerp(c(0, 1, 0), c(1, 1, 0), u), v),
    lerp(lerp(c(0, 0, 1), c(1, 0, 1), u), lerp(c(0, 1, 1), c(1, 1, 1), u), v), w) * 2 - 1;
};

/* ---------- geometría ---------- */
const col = (h) => new T.Color(h);
const mezcla = (a, b, t) => a.clone().lerp(b, clamp(t, 0, 1));

// Malla de anillos: punto(u, ang) -> Vector3, color(u, ang, p) -> Color
function anillos(nu, na, punto, color) {
  const pos = [], cols = [], idx = [];
  for (let i = 0; i <= nu; i++) for (let j = 0; j < na; j++) {
    const a = (j / na) * Math.PI * 2, p = punto(i / nu, a);
    pos.push(p.x, p.y, p.z);
    const c = color(i / nu, a, p);
    cols.push(c.r, c.g, c.b);
    if (i < nu) {
      const A = i * na + j, B = i * na + (j + 1) % na, C = A + na, D = B + na;
      idx.push(A, C, B, B, C, D);
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute("color", new T.BufferAttribute(new Float32Array(cols), 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  // En las puntas cerradas, una sola normal y un solo color
  const N = g.attributes.normal.array, C = g.attributes.color.array;
  for (const i of [0, nu]) {
    const o = i * na * 3, m = (na >> 1) * 3;
    if (Math.hypot(pos[o] - pos[o + m], pos[o + 1] - pos[o + m + 1], pos[o + 2] - pos[o + m + 2]) > 0.03) continue;
    for (const V of [N, C]) {
      const q = [0, 0, 0];
      for (let j = 0; j < na; j++) for (let k = 0; k < 3; k++) q[k] += V[o + j * 3 + k] / na;
      if (V === N) { const L = Math.hypot(...q) || 1; q.forEach((x, k) => (q[k] = x / L)); }
      for (let j = 0; j < na; j++) for (let k = 0; k < 3; k++) V[o + j * 3 + k] = q[k];
    }
  }
  return g;
}

// Tubo con sección variable. forma(u) -> [alto, ancho]; caja > 2 lo hace más cuadrado
function tubo(puntos, nu, na, forma, color, { caja = 2, rugoso = 0, grano = 6, semilla = 0, hueco = 0 } = {}) {
  const curva = new T.CatmullRomCurve3(puntos.map((p) => new T.Vector3(...p)));
  const ejeZ = new T.Vector3(0, 0, 1);
  return anillos(nu, na, (u, a) => {
    const p = curva.getPoint(u), t = curva.getTangent(u);
    const n = new T.Vector3().crossVectors(ejeZ, t).normalize();
    const c = Math.cos(a), s = Math.sin(a), [h0, w] = forma(u);
    const h = h0 * (1 - hueco * Math.max(0, -c) * Math.exp(-Math.pow((u - 0.5) / 0.15, 2)));
    const liso = suave(Math.min(u, 1 - u), 0, 0.07);
    const k = Math.pow(Math.pow(Math.abs(c), caja) + Math.pow(Math.abs(s), caja), -1 / caja);
    const q = p.clone().addScaledVector(n, c * k * h).addScaledVector(ejeZ, s * k * w).multiplyScalar(grano);
    const r = 1 + liso * rugoso * ruido(q.x + semilla, q.y, q.z) + liso * rugoso * 0.6 * ruido(q.x * 2.3, q.y * 2.3 + semilla, q.z * 2.3);
    return p.addScaledVector(n, c * k * h * r).addScaledVector(ejeZ, s * k * w * r);
  }, color);
}
const cerrar = (u, e = 0.06) => Math.sqrt(clamp(1 - Math.pow(1 - Math.min(u, 1 - u, e) / e, 2), 0, 1));

const piel = (op = {}) => new T.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.55, ...op });
const malla = (g, m) => { const x = new T.Mesh(g, m); x.castShadow = x.receiveShadow = true; return x; };

/* ---------- piedra ---------- */
function piedra() {
  const g = new T.Group();
  const perfil = new T.CatmullRomCurve3([[0.02, 0.12], [0.7, 0.12], [1.25, 0.32], [1.68, 0.75], [1.9, 1.25], [1.9, 1.42], [1.8, 1.5], [1.66, 1.46], [1.56, 1.2], [1.3, 0.82], [0.8, 0.56], [0.02, 0.5]].map(([x, y]) => new T.Vector3(x, y, 0)));
  const claro = col("#6a635d"), medio = col("#45403c");
  const tinte = (u, a, p) => mezcla(medio, claro, ruido(p.x * 3, p.y * 3, p.z * 3) * 0.5 + 0.45);
  const m = piel({ roughness: 1, envMapIntensity: 0.4, specularIntensity: 0.25 });
  // Poros finos de piedra volcánica, calculados en la tarjeta gráfica
  m.onBeforeCompile = (x) => {
    x.vertexShader = x.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vP;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvP=position;");
    x.fragmentShader = x.fragmentShader.replace("#include <common>", `#include <common>
      varying vec3 vP;
      float az(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
      float ru(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
        return mix(mix(mix(az(i),az(i+vec3(1,0,0)),f.x),mix(az(i+vec3(0,1,0)),az(i+vec3(1,1,0)),f.x),f.y),
        mix(mix(az(i+vec3(0,0,1)),az(i+vec3(1,0,1)),f.x),mix(az(i+vec3(0,1,1)),az(i+vec3(1)),f.x),f.y),f.z);}`)
      .replace("#include <color_fragment>", `#include <color_fragment>
        float po=smoothstep(.6,.74,ru(vP*13.)*.6+ru(vP*27.)*.4),gr=ru(vP*55.);
        diffuseColor.rgb*=mix(1.,.3,po)*(.78+.44*gr);`)
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
        float al=-po*.05+gr*.012;vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);
        float de=dot(sx,r1);normal=normalize(abs(de)*normal-sign(de)*(dFdx(al)*r1+dFdy(al)*r2));`);
  };
  const tosco = (p, n) => p.addScaledVector(n, ruido(p.x * 2, p.y * 2, p.z * 2) * 0.04 + ruido(p.x * 9, p.y * 9, p.z * 9) * 0.014);
  g.add(malla(anillos(...(tactil ? [90, 150] : [130, 220]), (u, a) => {
    const q = perfil.getPointAt(u), t = perfil.getTangentAt(u);
    const c = Math.cos(a), s = Math.sin(a);
    return tosco(new T.Vector3(q.x * c, q.y, q.x * s), new T.Vector3(t.y * c, -t.x, t.y * s));
  }, tinte), m));
  for (let i = 0; i < 3; i++) {
    const a = Math.PI / 2 + 0.5 + (i * Math.PI * 2) / 3, cx = Math.cos(a), cz = Math.sin(a);
    g.add(malla(anillos(40, 60, (u, b) => {
      const r = lerp(0.46, 0.24, u) * (u > 0.94 ? Math.sqrt(clamp(1 - Math.pow((u - 0.94) / 0.06, 2), 0, 1)) : 1);
      const R = lerp(1.0, 1.3, u), c = Math.cos(b), s = Math.sin(b);
      return tosco(new T.Vector3(cx * R + c * r, lerp(0.5, -0.5, u), cz * R + s * r), new T.Vector3(c, 0, s));
    }, tinte), m));
  }
  return g;
}

/* ---------- ingredientes: el eje largo de cada pieza es X ---------- */
const hechos = {
  arrachera() {
    const dorado = col("#7a3d1f"), negro = col("#1c0d08"), rosa = col("#a34a3a");
    const m = piel({ roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.4 });
    return Array.from({ length: 5 }, (_, i) => malla(tubo(
      [[-0.95, -0.05, 0], [-0.4, 0.06, 0.03 * i], [0.2, 0.09, 0], [0.75, 0.0, 0.04], [1.02, -0.12, 0]], 90, 36,
      (u) => { const c = cerrar(u, 0.05); return [0.13 * c, (0.27 + 0.04 * Math.sin(u * 7 + i)) * c]; },
      (u, a) => {
        const lado = Math.pow(Math.abs(Math.sin(a)), 5);
        const marca = suave(Math.sin(u * 34 + Math.sin(a) * 1.6 + i), 0.45, 0.8) * (1 - lado);
        const fibra = ruido(u * 60, Math.sin(a) * 9, i * 5) * 0.28;
        return mezcla(mezcla(mezcla(dorado, negro, 0.15 + fibra), rosa, lado * 0.75), negro, marca * 0.9);
      }, { caja: 3.6, rugoso: 0.07, grano: 8, semilla: i * 9 }), m));
  },
  camarones() {
    const pan = col("#d98a2b"), tost = col("#8f4812"), claro = col("#f3c069"), cola = col("#e2512b");
    const m = piel({ roughness: 0.8 }), mc = piel({ roughness: 0.3, clearcoat: 0.6 });
    return Array.from({ length: 4 }, (_, i) => {
      const g = new T.Group(), arco = [];
      for (let k = 0; k <= 8; k++) { const a = -0.5 + (k / 8) * 3.9, R = lerp(0.44, 0.5, k / 8); arco.push([Math.cos(a) * R, Math.sin(a) * R, 0]); }
      g.add(malla(tubo(arco, 110, 40,
        (u) => { const r = lerp(0.235, 0.095, u * u) * cerrar(u, 0.1); return [r, r]; },
        (u, a) => { const n = ruido(u * 55, Math.cos(a) * 6, Math.sin(a) * 6 + i * 3); return n > 0 ? mezcla(pan, claro, n * 1.5) : mezcla(pan, tost, -n * 1.5); },
        { rugoso: 0.2, grano: 15, semilla: i * 5 }), m));
      const f = arco[8], d = -0.5 + 3.9 + Math.PI / 2;
      [-0.35, 0.35].forEach((o) => {
        const dx = Math.cos(d + o), dy = Math.sin(d + o);
        g.add(malla(tubo([[f[0], f[1], 0], [f[0] + dx * 0.17, f[1] + dy * 0.17, 0], [f[0] + dx * 0.42, f[1] + dy * 0.42, 0]], 18, 14,
          (u) => { const r = Math.sin(clamp(u, 0.08, 0.97) * Math.PI) * 0.13; return [r, r * 0.4]; }, () => cola), mc));
      });
      return g;
    });
  },
  chistorra() {
    const rojo = col("#a3200f"), osc = col("#4a0c06"), graso = col("#d8552a");
    const m = piel({ roughness: 0.25, clearcoat: 0.9, clearcoatRoughness: 0.22 });
    return Array.from({ length: 3 }, (_, i) => malla(tubo(
      [[-1.05, 0.12, 0], [-0.5, -0.05, 0.06], [0.1, 0.06, -0.05], [0.65, -0.02, 0.05], [1.1, 0.16, 0]], 110, 30,
      (u) => { const r = 0.145 * cerrar(u, 0.07) * (1 + 0.04 * Math.sin(u * 40 + i)); return [r, r]; },
      (u, a) => {
        const n = ruido(u * 45, Math.cos(a) * 5, Math.sin(a) * 5 + i * 7);
        const tajo = suave(Math.sin(u * 48), 0.86, 0.96) * suave(Math.cos(a), 0.2, 0.6);
        return mezcla(mezcla(mezcla(rojo, graso, n * 0.8), osc, -n * 0.9), osc, tajo);
      }, { rugoso: 0.05, grano: 10, semilla: i * 3 }), m));
  },
  cebollitas() {
    const blanco = col("#f7f3e3"), verde = col("#b7cf7c"), hoja = col("#3e7a2b"), asado = col("#4a3820");
    const m = piel({ roughness: 0.5, clearcoat: 0.15 }), raiz = col("#cbb98c");
    return Array.from({ length: 3 }, (_, i) => {
      const g = new T.Group();
      g.add(malla(tubo([[-0.75, 0, 0], [-0.4, 0, 0], [0, 0.02, 0], [0.45, 0.05, 0]], 80, 32,
        (u) => { const r = u < 0.2 ? 0.25 * Math.sqrt(clamp(1 - Math.pow((u - 0.2) / 0.2, 2), 0, 1)) : 0.25 * (1 - suave(u, 0.2, 0.5)); const k = Math.max(r, 0.085 * suave(u, 0.1, 0.3), 0.004); return [k, k]; },
        (u, a) => { const veta = suave(Math.sin(a * 9 + i), 0.5, 1) * 0.16; const q = suave(Math.cos(a) + ruido(u * 9, a, i) * 0.5, 0.75, 1.2) * suave(u, 0.08, 0.16) * (1 - suave(u, 0.3, 0.42)); return mezcla(mezcla(mezcla(blanco, verde, suave(u, 0.3, 0.9)), verde, veta), asado, q * 0.6); }), m));
      for (let k = 0; k < 7; k++) {
        const b = (k / 7) * 6.28, y = Math.cos(b) * 0.07, z = Math.sin(b) * 0.07;
        g.add(malla(tubo([[-0.72, y * 0.5, z * 0.5], [-0.82, y, z], [-0.95 - (k % 3) * 0.04, y * 2.1, z * 2.1]], 8, 6, (u) => { const r = lerp(0.016, 0.005, u); return [r, r]; }, () => raiz), m));
      }
      for (let k = 0; k < 3; k++) {
        const y = (k - 1) * 0.2;
        g.add(malla(tubo([[0.4, 0.05, 0], [0.8, 0.07 + y * 0.6, y * 0.4], [1.25, 0.05 + y * 1.5, y], [1.6, -0.12 + y * 1.9, y * 1.5]], 30, 12,
          (u) => { const r = lerp(0.07, 0.01, u * u); return [r * 0.8, r]; }, (u) => mezcla(verde, hoja, u * 2)), m));
      }
      return g;
    });
  },
  aguacate() {
    const cas = col("#26331a"), ver = col("#7fa336"), ama = col("#eee59a");
    const m = piel({ roughness: 0.42, clearcoat: 0.25 });
    return Array.from({ length: 5 }, (_, i) => malla(tubo(
      [[-0.72, -0.3, 0], [-0.42, 0.02, 0], [0, 0.14, 0], [0.42, 0.02, 0], [0.72, -0.3, 0]], 70, 36,
      (u) => { const s = Math.pow(Math.sin(clamp(u, 0.015, 0.985) * Math.PI), 0.62); return [0.27 * s, 0.11 * s + 0.005]; },
      // cos(a) = 1 es la orilla de afuera, donde va la cáscara
      (u, a) => { const c = Math.cos(a); return c > 0.93 ? mezcla(ver, cas, (c - 0.93) * 40) : mezcla(ama, ver, suave(c, 0.1, 0.95) * 0.9 + ruido(u * 8, c * 3, i) * 0.06); },
      { caja: 2.6, rugoso: 0.02, hueco: 0.42 }), m));
  },
  panela() {
    const bl = col("#fbf6e6"), dor = col("#a8641f");
    const m = piel({ roughness: 0.5 });
    return Array.from({ length: 3 }, (_, i) => malla(tubo([[-0.62, 0, 0], [-0.2, 0, 0], [0.2, 0, 0], [0.62, 0, 0]], 80, 48,
      (u) => { const c = cerrar(u, 0.045); return [0.14 * c, 0.42 * c]; },
      (u, a) => {
        const cara = suave(Math.abs(Math.cos(a)), 0.2, 0.4), raya = suave(Math.sin(u * 30 + 0.6), 0.5, 0.85);
        return mezcla(mezcla(bl, dor, Math.max(0, ruido(u * 6, Math.sin(a) * 3, i * 4)) * 0.35), dor, raya * cara * 0.9);
      }, { caja: 7, rugoso: 0.025, semilla: i * 4 }), m));
  },
};

/* Acomodo dentro del molcajete: [ángulo°, radio, altura, inclinación, giro] */
const lugares = {
  arrachera: [[106, 1.2, 1.66, 0.12, 0.1], [84, 1.26, 1.7, 0.1, -0.1], [62, 1.22, 1.66, 0.12, 0.12], [97, 0.98, 1.93, 0.16, 0.05], [73, 0.96, 1.96, 0.16, -0.12]],
  camarones: [[166, 1.4, 1.72, 0.35, 0.9], [138, 1.42, 1.72, 0.3, 0.8], [190, 1.3, 1.76, 0.5, 1.0], [152, 0.8, 1.98, 0.4, 0.6]],
  chistorra: [[322, 1.0, 1.6, 0.42, 0], [338, 1.05, 1.55, 0.36, 0.3], [306, 0.95, 1.68, 0.5, 0.2]],
  cebollitas: [[232, 1.15, 1.9, 0.75, 0], [252, 1.1, 2.0, 0.9, 0.4], [272, 1.12, 1.95, 0.8, 0.8]],
  aguacate: [[8, 1.28, 1.6, 0.25, 0.5], [20, 1.28, 1.64, 0.25, 0.55], [32, 1.28, 1.66, 0.25, 0.6], [44, 1.25, 1.66, 0.25, 0.65], [-4, 1.28, 1.58, 0.25, 0.45]],
  panela: [[222, 0.85, 1.9, 0.95, 1.3], [292, 0.75, 1.95, 1.0, 1.5], [256, 0.4, 2.0, 1.05, 1.3]],
};
const orden = ["arrachera", "camarones", "chistorra", "cebollitas", "aguacate", "panela"];
const nombres = { arrachera: "Arrachera", camarones: "Camarones empanizados", chistorra: "Chistorra", cebollitas: "Cebollitas", aguacate: "Aguacate", panela: "Queso panela" };

/* ---------- tiempos, en fracción del scroll ---------- */
// Orden: abre, salsa, seis ingredientes, cierre (que se queda quieto al final)
const ABRE = [0.03, 0.11], INICIO = 0.11, PASO = 0.11, FIN = 0.89;
const PARADAS = [0, ...Array.from({ length: 7 }, (_, i) => INICIO + PASO * (i + 0.5)), 1];
// Cómo se muestra cada uno de cerca: separación, tamaño y giro
const FOCO = {
  arrachera: [0.98, 1.22, [0.75, -0.25, 0.95]],
  camarones: [1.62, 1.2, [0.1, -0.3, 0.35]],
  chistorra: [1.0, 1.3, [0.75, -0.25, 0.95]],
  cebollitas: [1.05, 1.25, [0.75, -0.25, 0.95]],
  aguacate: [1.05, 1.3, [0.35, -0.35, 0.75]],
  panela: [1.45, 1.15, [1.0, -0.3, 0.7]],
};

try { montar(); } catch (e) { console.warn("Sin 3D:", e.message); }

function montar() {
  const render = new T.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true });
  document.documentElement.classList.add("con3d");
  render.toneMapping = T.ACESFilmicToneMapping;
  render.toneMappingExposure = 1.15;
  render.shadowMap.enabled = true;
  render.shadowMap.type = T.PCFShadowMap;

  const mundo = new T.Scene();
  const pm = new T.PMREMGenerator(render);
  mundo.environment = pm.fromScene(new T.RoomEnvironment(), 0.04).texture;
  mundo.environmentIntensity = 0.5;
  const camara = new T.PerspectiveCamera(28, 1, 0.1, 80);

  const sol = new T.DirectionalLight("#ffe2b8", 4.2);
  sol.position.set(-5, 9, 5);
  sol.castShadow = true;
  sol.shadow.mapSize.setScalar(tactil ? 1024 : 2048);
  render.shadowMap.autoUpdate = false;
  sol.shadow.radius = 5;
  sol.shadow.bias = -0.0006;
  sol.shadow.normalBias = 0.03;
  Object.assign(sol.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 24 });
  const contra = new T.DirectionalLight("#ff9a6b", 1.6);
  contra.position.set(6, 3, -5);
  mundo.add(sol, contra);

  const rig = new T.Group();
  mundo.add(rig);
  const mantel = new T.Mesh(new T.PlaneGeometry(60, 60), new T.ShadowMaterial({ color: "#2b0209", opacity: 0.55 }));
  mantel.rotation.x = -Math.PI / 2;
  mantel.position.y = -0.5;
  mantel.receiveShadow = true;
  mundo.add(mantel);

  const plato = new T.Group();
  rig.add(plato);
  plato.add(piedra());

  // Salsa
  const salsa = new T.Group();
  const matSalsa = piel({ roughness: 0.42, clearcoat: 0.12, clearcoatRoughness: 0.3, envMapIntensity: 0.25, specularIntensity: 0.35 });
  const s1 = col("#5e1003"), s2 = col("#a32c08");
  salsa.add(malla(anillos(26, 80, (u, a) => {
    const r = Math.max(0.01, (1 - u) * 1.62), x = Math.cos(a) * r, z = Math.sin(a) * r;
    return new T.Vector3(x, ruido(x * 3, 0, z * 3) * 0.04, z);
  }, (u, a, p) => mezcla(s1, s2, ruido(p.x * 6, 3, p.z * 6) * 0.5 + 0.35)), matSalsa));
  const burbujas = Array.from({ length: 12 }, () => {
    const b = new T.Mesh(new T.SphereGeometry(0.12, 18, 12), new T.MeshPhysicalMaterial({ color: "#8c2206", roughness: 0.25, clearcoat: 0.5, envMapIntensity: 0.6 }));
    const r = Math.sqrt(azar()) * 0.95, a = azar() * 6.28;
    b.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
    b.userData = { fase: azar(), tam: 0.6 + azar() * 0.9 };
    salsa.add(b);
    return b;
  });
  plato.add(salsa);
  // Radio del hueco según la altura, para que la salsa llegue justo a la piedra
  const HUECO = [[0.4, 0.02], [0.5, 0.3], [0.56, 0.8], [0.82, 1.3], [1.2, 1.56], [1.46, 1.66]];
  const radioHueco = (y) => { for (let i = 1; i < HUECO.length; i++) if (y <= HUECO[i][0]) { const a = HUECO[i - 1], b = HUECO[i]; return lerp(a[1], b[1], clamp((y - a[0]) / (b[0] - a[0]), 0, 1)); } return 1.66; };
  // Chorro que cae del borde de la pantalla
  const CF = 48, CN = 20, chorro = malla(anillos(CF, CN, (u, a) => new T.Vector3(Math.cos(a), u, Math.sin(a)), () => col("#84200a")), piel({ roughness: 0.22, clearcoat: 0.6, clearcoatRoughness: 0.2, envMapIntensity: 0.6, emissive: "#6a0d02", emissiveIntensity: 0.3 }));
  chorro.frustumCulled = false;
  rig.add(chorro);
  const verter = (arriba, abajo) => {
    chorro.visible = arriba - abajo > 0.02;
    if (!chorro.visible) return;
    const P = chorro.geometry.attributes.position, N = chorro.geometry.attributes.normal;
    for (let i = 0, n = 0; i <= CF; i++) {
      const y = lerp(abajo, arriba, i / CF), pie = Math.exp(-(y - abajo) * 5), punta = Math.min(1, (CF - i + 0.3) / 4);
      const rr = (0.15 + 0.014 * Math.sin(y * 3 + t * 11) + 0.008 * Math.sin(y * 7 + t * 17) + pie * 0.2) * punta;
      const x = Math.sin(y * 1.3 + t * 3.2) * 0.05 * (1 - pie), z = Math.cos(y * 1.1 + t * 2.6) * 0.05;
      for (let j = 0; j < CN; j++, n++) { const a = (j / CN) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); P.setXYZ(n, x + c * rr, y, z + s * rr); N.setXYZ(n, c, 0, s); }
    }
    P.needsUpdate = N.needsUpdate = true;
  };
  // Gotas que brincan cuando algo cae
  const salpica = Array.from({ length: 16 }, () => {
    const m = malla(new T.SphereGeometry(0.055, 12, 10), matSalsa.clone());
    m.material.vertexColors = false; m.material.color.set("#8e2407"); m.visible = false;
    m.userData = { v: new T.Vector3(), vida: 0 };
    plato.add(m);
    return m;
  });
  const salpicar = (g) => salpica.forEach((m) => {
    const a = T.MathUtils.degToRad(lugares[g.clave][1][0]) + (azar() - 0.5) * 2.4, f = 0.9 + azar() * 1.6;
    m.position.set(Math.cos(a) * 0.6, 1.3, Math.sin(a) * 0.6);
    m.userData.v.set(Math.cos(a) * f, 3 + azar() * 2.6, Math.sin(a) * f);
    m.userData.vida = 1; m.scale.setScalar(0.6 + azar() * 0.9);
  });
  // Molcajete sencillo e invisible: solo tapa lo que queda detrás al apuntar
  const tope = new T.Mesh(new T.CylinderGeometry(1.85, 1.2, 1.1, 24, 1, true), new T.MeshBasicMaterial({ side: T.DoubleSide }));
  tope.position.y = 0.85; tope.visible = false;
  plato.add(tope);

  // Piezas
  const grupos = orden.map((clave, i) => {
    const piezas = hechos[clave]();
    return {
      clave, i, alza: 0, vuelta: 0, cae: 1, foco: 0,
      piezas: piezas.map((obj, k) => {
        const [g, r, y, inc, giro] = lugares[clave][k];
        const a = T.MathUtils.degToRad(g), o = new T.Object3D();
        o.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
        o.rotateY(-a); o.rotateZ(inc); o.rotateX(giro);
        obj.traverse((x) => (x.userData.grupo = i));
        plato.add(obj);
        const n = piezas.length, lado = k - (n - 1) / 2;
        return { obj, casa: o.position.clone(), qCasa: o.quaternion.clone(), lado, n, k };
      }),
    };
  });

  // Vapor
  const tela = document.createElement("canvas");
  tela.width = tela.height = 128;
  const x2 = tela.getContext("2d"), gr = x2.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, "rgba(255,255,255,.55)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  x2.fillStyle = gr; x2.fillRect(0, 0, 128, 128);
  const tx = new T.CanvasTexture(tela);
  const vapor = Array.from({ length: 14 }, (_, i) => {
    const s = new T.Sprite(new T.SpriteMaterial({ map: tx, transparent: true, depthWrite: false, opacity: 0 }));
    s.userData = { fase: i / 14, x: (azar() - 0.5) * 2, z: (azar() - 0.5) * 1.4 };
    plato.add(s);
    return s;
  });

  /* ---------- tamaño ---------- */
  let ancho = 1, alto = 1, angosto = false, dist = 12, distFoco = 12;
  const medir = () => {
    ancho = lienzo.clientWidth; alto = lienzo.clientHeight;
    angosto = ancho / alto < 0.9;
    render.setPixelRatio(Math.min(devicePixelRatio, tactil ? 1.5 : 1.6));
    render.setSize(ancho, alto, false);
    camara.aspect = ancho / alto;
    dist = Math.max(angosto ? 17.8 : 12.2, 5 / (0.4987 * camara.aspect));
    distFoco = angosto ? Math.max(12.6, 3.7 / (0.4987 * camara.aspect)) : dist;
    camara.updateProjectionMatrix();
    sucio = true;
  };

  /* ---------- avance ---------- */
  const marco = lienzo.parentElement;
  let meta = 0, p = -1, sucio = true, visible = true, t = 0, giroX = 0, giroY = 0, puntX = 0, puntY = 0, sobre = -1, mirar = false, dentro = false, tq = 0, cuadros = 0, saltoY = 0, vSalto = 0, primero = true;
  const leer = () => {
    const r = acto.getBoundingClientRect();
    meta = clamp(-r.top / Math.max(1, r.height - marco.clientHeight), 0, 1);
  };
  const v = new T.Vector3(), w = new T.Vector3(), q = new T.Quaternion(), q2 = new T.Quaternion(), e1 = new T.Object3D();

  function poner(dt, pausa) {
    const abre = suave(p, ...ABRE);
    const cierre = suave(p, 0.87, 0.95);
    const enHero = 1 - suave(p, 0.02, 0.1);
    const extremo = Math.max(enHero, cierre);
    const uS = (p - INICIO) / PASO, llena = suave(uS, 0.18, 0.85);
    const ver = suave(uS, -0.1, 0.15) * (1 - suave(uS, 0.95, 1.2));

    rig.position.x = angosto ? 0 : lerp(0, 2.15, extremo);
    const alturaMira = angosto ? lerp(lerp(2.35, 1.7, ver), 1.5, extremo) : lerp(lerp(2.35, 1.9, ver), 1.48, extremo);
    const sube = (angosto ? 0.52 : lerp(0.36, 0.5, extremo)) + ver * 0.16;
    const lejos = lerp(distFoco, dist, extremo);
    camara.position.set(0, alturaMira + lejos * Math.sin(sube), lejos * Math.cos(sube));
    camara.lookAt(0, alturaMira + (angosto ? lerp(0, 0.35, enHero) : 0), 0);

    plato.rotation.y = -0.15 + (quieto ? 0 : p * Math.PI * 2) + giroY;
    plato.rotation.x = giroX;
    vSalto = Math.max(vSalto, -2.4);
    vSalto += (-saltoY * 180 - vSalto * 14) * dt;
    saltoY += vSalto * dt;
    if (Math.abs(saltoY) + Math.abs(vSalto) < 0.0008) saltoY = vSalto = 0;
    plato.position.y = saltoY;

    // La salsa baja al abrir, se sirve de nuevo y termina llena
    const yS = p < INICIO ? lerp(1.34, 0.4, abre) : lerp(lerp(0.4, 0.95, llena), 1.34, cierre);
    const rS = (radioHueco(yS) + 0.05) / 1.62, salsaN = p < INICIO ? 1 - abre : llena;
    salsa.position.y = yS;
    salsa.scale.set(rS, 1, rS);
    salsa.visible = yS > 0.45;
    verter(quieto ? 0 : lerp(7.5, yS, suave(uS, 0.66, 0.9)), uS > 0 && uS < 0.95 ? lerp(7.5, yS, clamp(uS / 0.2, 0, 1) ** 1.6) : 99);
    salpica.forEach((m) => {
      const d = m.userData;
      m.visible = d.vida > 0;
      if (!m.visible) return;
      d.v.y -= 13 * dt; m.position.addScaledVector(d.v, dt); d.vida -= dt * 1.1;
      if (m.position.y < 0.9) d.vida = 0;
    });
    const asoma = (1 - cierre) * suave(p, 0.03, 0.06);
    burbujas.forEach((b) => {
      const f = (t * 0.55 + b.userData.fase) % 1, k = f < 0.85 ? Math.sin((f / 0.85) * Math.PI * 0.5) : 1 - (f - 0.85) / 0.15;
      b.scale.set(1, 0.75, 1).multiplyScalar(Math.max(0.001, k * b.userData.tam * salsaN * asoma));
    });
    vapor.forEach((s) => {
      const f = (t * 0.16 + s.userData.fase) % 1;
      s.position.set(s.userData.x + Math.sin(t * 0.7 + s.userData.fase * 9) * 0.3 * f, 1.7 + f * 2.8, s.userData.z);
      s.scale.setScalar(0.8 + f * 2.2);
      s.material.opacity = Math.sin(f * Math.PI) * 0.17 * salsaN;
    });

    // Lo que no gira con el plato se calcula deshaciendo su rotación
    q2.copy(plato.quaternion).invert();
    grupos.forEach((g) => {
      const ini = INICIO + PASO * (g.i + 1);
      const entra = suave(p, ini, ini + PASO * 0.34), cae = clamp((p - (ini + PASO * 0.68)) / (PASO * 0.32), 0, 1);
      const enFoco = entra * (1 - cae * cae);
      const cayendo = cae > 0, [sep0, tam0, gf] = FOCO[g.clave];
      if (cae === 1 && g.cae < 1 && !pausa && !quieto) { vSalto -= 1.8; salpicar(g); }
      g.cae = cae; g.foco = enFoco;
      g.vuelta = (g.vuelta + dt * 2.6 * g.alza) * (g.alza < 0.02 ? 0 : 1);
      g.alza += ((sobre === g.i ? 1 : 0) - g.alza) * (1 - Math.exp(-dt * 12));
      const aO = (g.i / 6) * Math.PI * 2 + 0.4 + p * 2.2 + t * 0.12;
      const R = angosto ? 1.9 : 4.3;
      g.piezas.forEach((z) => {
        // órbita: esperando su turno
        const o = aO + z.lado * (angosto ? 0.13 : 0.1);
        v.set(Math.cos(o) * R, (angosto ? 2.5 : 1.5) + Math.sin(o * 2 + g.i) * 0.45 + z.lado * 0.2, Math.sin(o) * R * 0.45 - 1.5).applyQuaternion(q2);
        const fuera = abre * (1 - cae * cae);
        z.obj.position.lerpVectors(z.casa, v, fuera);
        e1.rotation.set(Math.sin(t * 0.5 + z.k) * 0.7, Math.sin(t * 0.35 + z.k * 2) * 0.9, (z.k - 1) * 0.3);
        q.copy(z.qCasa).multiply(e1.quaternion);
        z.obj.quaternion.slerpQuaternions(z.qCasa, q, fuera);
        // Ya en el aire, cae derecho a su lugar
        if (cayendo) { z.obj.position.copy(z.casa); z.obj.quaternion.copy(z.qCasa); }
        // foco: grande y al frente
        if (entra > 0 && cae < 1) {
          // En pantallas angostas van en dos filas
          const arriba = Math.ceil(z.n / 2), dos = angosto && z.n > 3, fila = dos && z.k >= arriba ? 1 : 0;
          const cuantos = dos ? (fila ? z.n - arriba : arriba) : z.n, col0 = dos && fila ? z.k - arriba : z.k;
          const l = col0 - (cuantos - 1) / 2, sep = angosto ? sep0 * 0.74 : sep0;
          w.set(l * sep, (angosto ? (dos ? 4.75 - fila * 1.15 : 4.2) - suave(ancho / alto, 0.5, 0.75) * 0.75 : 3.15) + Math.cos(l * 1.3) * 0.22 + Math.sin(t * 1.4 + z.k) * 0.06, 2.1 + g.alza * 0.5).applyQuaternion(q2);
          z.obj.position.lerp(w, enFoco);
          e1.rotation.set(gf[0] + Math.sin(t * 0.8 + z.k) * 0.12 + g.vuelta, gf[1] + l * 0.14, gf[2] - l * 0.16);
          q.copy(q2).multiply(e1.quaternion);
          z.obj.quaternion.slerp(q, enFoco);
        }
        const esc = cayendo ? 1 : lerp(1, (angosto ? 0.32 : 0.62) * (1 + g.alza * 0.45), fuera);
        z.obj.scale.setScalar(lerp(esc, (angosto ? tam0 * 0.8 : tam0) * (1 + g.alza * 0.12), enFoco));
        if (g.alza > 0.001 && enFoco < 0.01) z.obj.position.y += g.alza * (fuera < 0.01 ? 0.75 : 0.3);
      });
    });

    // Textos
    let act = 0;
    if (p >= ABRE[0] + 0.02) act = p < INICIO ? -1 : p < FIN - 0.012 ? 1 + Math.min(6, Math.floor((p - INICIO) / PASO)) : 8;
    pasos.forEach((el, i) => {
      const si = i === act;
      if (el.classList.contains("activo") !== si) { el.classList.toggle("activo", si); el.inert = !si; }
    });
  }

  function nombrar() {
    if (sobre < 0 || grupos[sobre].foco > 0.3) { etiqueta.classList.remove("ver"); return; }
    const z = grupos[sobre].piezas[0].obj;
    z.getWorldPosition(v).project(camara);
    etiqueta.textContent = nombres[grupos[sobre].clave];
    etiqueta.style.transform = `translate(${(v.x * 0.5 + 0.5) * ancho}px,${(-v.y * 0.5 + 0.5) * alto - 70}px) translate(-50%,-100%)`;
    etiqueta.classList.add("ver");
  }

  const rayo = new T.Raycaster(), pt = new T.Vector2();
  const blancos = [tope, ...grupos.flatMap((g) => g.piezas.map((z) => z.obj))];
  const apuntar = (ev) => {
    const r = lienzo.getBoundingClientRect();
    pt.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
    if (ev.pointerType === "mouse") { puntX = pt.x; puntY = pt.y; }
    clearTimeout(tq);
    dentro = !ev.target.closest("a,button");
    mirar = true;
  };
  // Se busca a lo más una vez cada tres cuadros, también mientras la página se mueve
  const buscar = () => {
    mirar = false;
    if (!dentro) { sobre = -1; return; }
    rayo.setFromCamera(pt, camara);
    const toca = () => { const h = rayo.intersectObjects(blancos, true)[0]; return h && h.object.userData.grupo !== undefined ? h.object.userData.grupo : -1; };
    const antesDe = sobre, hit = toca();
    // Si la pieza se levantó y se salió del puntero, sigue contando
    if (hit !== antesDe && antesDe >= 0 && grupos[antesDe].alza > 0.05) { rayo.ray.origin.y += grupos[antesDe].alza * 0.75; if (toca() === antesDe) return; }
    sobre = hit;
  };
  marco.addEventListener("pointermove", apuntar, { passive: true });
  marco.addEventListener("pointerdown", apuntar, { passive: true });
  marco.addEventListener("pointerleave", (e) => {
    if (e.pointerType === "touch") { clearTimeout(tq); tq = setTimeout(() => { dentro = false; sobre = -1; }, 2200); return; }
    puntX = puntY = 0; dentro = false; sobre = -1;
  });

  let antes = performance.now();
  function cuadro(ahora) {
    requestAnimationFrame(cuadro);
    const dt = Math.min((ahora - antes) / 1000, 0.05);
    antes = ahora;
    if (!visible) return;
    leer();
    const pausa = quieto || document.documentElement.classList.contains("quieto");
    if (!pausa) t += dt;
    const previo = p;
    if (quieto) p = PARADAS.reduce((a, b) => (Math.abs(b - meta) < Math.abs(a - meta) ? b : a));
    else p = p < 0 ? meta : Math.abs(meta - p) < 0.0002 ? meta : p + (meta - p) * (1 - Math.exp(-dt * 7));
    const gy = pausa ? 0 : puntX * 0.35, gx = pausa ? 0 : -puntY * 0.1;
    giroY += (gy - giroY) * (1 - Math.exp(-dt * 5));
    giroX += (gx - giroX) * (1 - Math.exp(-dt * 5));
    if ((mirar || (dentro && p !== previo)) && ++cuadros % 3 === 0) buscar();
    const alzadas = grupos.some((g) => Math.abs((sobre === g.i ? 1 : 0) - g.alza) > 0.002);
    if (pausa && p === previo && !sucio && !alzadas && !mirar && Math.abs(gy - giroY) < 0.001) return;
    poner(dt, pausa);
    nombrar();
    // La sombra solo se vuelve a dibujar cuando algo se movió
    render.shadowMap.needsUpdate = primero || sucio || p !== previo || (p > ABRE[0] && p < FIN) || sobre >= 0 || alzadas || saltoY !== 0 || Math.abs(gy - giroY) + Math.abs(gx - giroX) > 0.0005;
    primero = sucio = false;
    render.render(mundo, camara);
  }

  new ResizeObserver(medir).observe(lienzo);
  new IntersectionObserver(([x]) => (visible = x.isIntersecting)).observe(marco);
  medir();
  requestAnimationFrame(cuadro);
}

export { T, anillos, tubo, cerrar, piel, malla, ruido, col, mezcla, suave, azar, tactil, quieto };
