// Una copa en 3D que cambia de forma, líquido y color con cada trago.
import * as T from "./vendor/three.js";

const acto = document.querySelector(".acto");
const lienzo = document.querySelector("#lienzo");
const marco = lienzo.parentElement;
const raiz = document.documentElement;
const fichas = [...document.querySelectorAll(".ficha")];
const indice = [...document.querySelectorAll(".indice button")];
const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
const { lerp, clamp, smoothstep } = T.MathUtils;

const azar = (() => { let s = 11; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();

/* ---------- formas de la copa: [radio, altura] ---------- */
const formas = {
  margarita: {
    fuera: [[0, 0], [0.8, 0.02], [0.84, 0.07], [0.2, 0.15], [0.085, 0.35], [0.075, 0.95], [0.14, 1.2], [0.42, 1.3], [0.57, 1.5], [0.64, 1.72], [1.15, 1.9], [1.36, 2.2], [1.42, 2.55]],
    dentro: [[1.37, 2.55], [1.31, 2.22], [1.1, 1.97], [0.58, 1.78], [0.5, 1.52], [0.36, 1.38], [0, 1.34]],
  },
  alto: {
    fuera: [[0, 0], [0.6, 0], [0.68, 0.05], [0.7, 0.4], [0.73, 1.1], [0.76, 1.9], [0.8, 2.8]],
    dentro: [[0.75, 2.8], [0.71, 1.9], [0.68, 1.1], [0.65, 0.5], [0.58, 0.27], [0, 0.24]],
  },
  huracan: {
    fuera: [[0, 0], [0.62, 0.02], [0.66, 0.07], [0.18, 0.16], [0.1, 0.3], [0.22, 0.46], [0.56, 0.75], [0.68, 1.15], [0.58, 1.7], [0.56, 2.1], [0.7, 2.6], [0.8, 2.95]],
    dentro: [[0.75, 2.95], [0.65, 2.6], [0.51, 2.1], [0.53, 1.7], [0.63, 1.15], [0.5, 0.8], [0, 0.56]],
  },
  bajo: {
    fuera: [[0, 0], [0.8, 0], [0.92, 0.06], [0.97, 0.5], [1.02, 1.2], [1.06, 1.95]],
    dentro: [[1.0, 1.95], [0.96, 1.2], [0.91, 0.5], [0.82, 0.3], [0, 0.26]],
  },
};
const NF = 54, ND = 40, SEG = 72;
const muestrear = (pts, n) => new T.CatmullRomCurve3(pts.map(([x, y]) => new T.Vector3(x, y, 0)), false, "centripetal").getSpacedPoints(n - 1).map((p) => [Math.max(0, p.x), p.y]);
for (const k in formas) formas[k] = [...muestrear(formas[k].fuera, NF), ...muestrear(formas[k].dentro, ND)];

/* ---------- tragos ---------- */
const tragos = [
  { nombre: ["Margarita"], forma: "margarita", abajo: "#b9d23a", arriba: "#e3ee86", fondo: "#17503b", tinta: "#dcec7d", orilla: "#ffffff", claro: 0.85, brillo: 0.22, adorno: "limon" },
  { nombre: ["Paloma"], forma: "alto", abajo: "#ef5f74", arriba: "#ffb3a6", fondo: "#f9bda8", tinta: "#8a1730", orilla: "#8a1730", claro: 0.82, brillo: 0.1, adorno: "toronja" },
  { nombre: ["Tequila", "sunrise"], forma: "huracan", abajo: "#d3121f", arriba: "#ffb21c", fondo: "#f9c74a", tinta: "#8f1f12", orilla: "#8f1f12", claro: 0.72, brillo: 0.14, adorno: "naranja" },
  { nombre: ["Mojito"], forma: "alto", abajo: "#dcebb0", arriba: "#f3f8de", fondo: "#a9dcc0", tinta: "#0e4a33", orilla: "#0e4a33", claro: 0.92, brillo: 0.06, adorno: "menta" },
  { nombre: ["Vampiro"], forma: "bajo", abajo: "#a30d18", arriba: "#e2362a", fondo: "#260d19", tinta: "#ff715c", orilla: "#ffc9bd", claro: 0.45, brillo: 0.42, adorno: "chile" },
];
tragos.forEach((d) => ["abajo", "arriba", "fondo", "tinta", "orilla"].forEach((k) => { d[k + "Css"] = d[k]; d[k] = new T.Color(d[k]); }));
const N = tragos.length;

try { montar(); } catch (e) { console.warn("Sin 3D:", e.message); }

function montar() {
  const render = new T.WebGLRenderer({ canvas: lienzo, antialias: true });
  raiz.classList.add("con3d");
  render.toneMapping = T.NeutralToneMapping;
  const mundo = new T.Scene();
  const pm = new T.PMREMGenerator(render);
  mundo.environment = pm.fromScene(new T.RoomEnvironment(), 0.03).texture;
  mundo.environmentIntensity = 0.9;
  const camara = new T.PerspectiveCamera(30, 1, 0.1, 60);
  camara.position.z = 9;
  const luz = new T.DirectionalLight("#fff3dc", 2.4);
  luz.position.set(-4, 6, 5);
  mundo.add(luz);

  /* Fondo: color y nombre gigante. Es opaco para que el líquido lo refracte. */
  const uF = { a: { value: null }, b: { value: null }, k: { value: 0 }, fA: { value: null }, fB: { value: null }, tA: { value: null }, tB: { value: null }, t: { value: 0 }, fP: { value: new T.Color() }, pv: { value: 0 }, lz: { value: 0.12 } };
  const fondo = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({
    uniforms: uF, depthWrite: false,
    vertexShader: "varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `uniform sampler2D a,b;uniform float k,t,pv,lz;uniform vec3 fA,fB,tA,tB,fP;varying vec2 vUv;
      float m(sampler2D s,vec2 u){return step(0.,u.y)*step(u.y,1.)*texture2D(s,u).r;}
      void main(){float luzC=1.+lz*(1.-smoothstep(0.,.75,distance(vUv,vec2(.5,.52))));
      // el color siguiente sube como si se sirviera
      float ola=(sin(vUv.x*7.+t*2.)*.022+sin(vUv.x*13.-t*3.)*.01)*sin(k*3.1416);
      float y=k*1.08-.04+ola,e=fwidth(vUv.y);
      vec3 c=mix(mix(fB*luzC,tB,m(b,vUv+vec2(0.,1.-k))),mix(fA*luzC,tA,m(a,vUv-vec2(0.,k))),smoothstep(y-e,y+e,vUv.y));
      float yp=pv*.062-.03+sin(vUv.x*8.+t*2.4)*.014+sin(vUv.x*15.-t*3.)*.007;c=mix(fP,c,smoothstep(yp-e,yp+e,vUv.y));gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`,
  }));
  fondo.position.z = -4;
  fondo.renderOrder = -10;
  mundo.add(fondo);

  const copa = new T.Group(), cuerpo = new T.Group();
  copa.add(cuerpo);
  mundo.add(copa);

  /* Superficie de revolución que se puede deformar */
  const revolver = (filas) => {
    const g = new T.BufferGeometry(), n = filas * (SEG + 1), idx = [];
    for (let i = 0; i < filas - 1; i++) for (let j = 0; j < SEG; j++) { const A = i * (SEG + 1) + j, B = A + SEG + 1; idx.push(A, B, A + 1, A + 1, B, B + 1); }
    g.setAttribute("position", new T.BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute("normal", new T.BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute("color", new T.BufferAttribute(new Float32Array(n * 3).fill(1), 3));
    g.setIndex(idx);
    return g;
  };
  const CO = Array.from({ length: SEG + 1 }, (_, j) => [Math.cos((j / SEG) * Math.PI * 2), Math.sin((j / SEG) * Math.PI * 2)]);
  const llenar = (g, perfil, { onda, tinte, limite } = {}) => {
    const P = g.attributes.position.array, M = g.attributes.normal.array, C = g.attributes.color.array, n = perfil.length;
    for (let i = 0, o = 0; i < n; i++) {
      const [r, y] = perfil[i], a = perfil[Math.max(0, i - 1)], b = perfil[Math.min(n - 1, i + 1)];
      let nx = b[1] - a[1], ny = -(b[0] - a[0]);
      const L = Math.hypot(nx, ny) || 1; nx /= L; ny /= L;
      const c = tinte && tinte(i / (n - 1));
      for (let j = 0; j <= SEG; j++, o += 3) {
        const [co, se] = CO[j], Y = y + (onda ? onda(r * co, r * se, i / (n - 1), y) : 0);
        // El líquido nunca sale de la pared del vidrio
        const q = limite && r > 0.01 ? Math.min(r, limite(Y)) : r;
        P[o] = q * co; P[o + 1] = Y; P[o + 2] = q * se;
        M[o] = nx * co; M[o + 1] = ny; M[o + 2] = nx * se;
        if (c) { C[o] = c.r; C[o + 1] = c.g; C[o + 2] = c.b; }
      }
    }
    g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true;
    if (tinte) g.attributes.color.needsUpdate = true;
  };

  // Vidrio: casi invisible de frente, marcado en las orillas y en los reflejos
  const uOrilla = { value: new T.Color("#fff") };
  const vidrio = new T.MeshPhysicalMaterial({ color: "#ffffff", roughness: 0.02, transparent: true, depthWrite: false, side: T.DoubleSide, envMapIntensity: 1.4 });
  vidrio.onBeforeCompile = (s) => {
    s.uniforms.uOrilla = uOrilla;
    s.fragmentShader = s.fragmentShader.replace("void main() {", "uniform vec3 uOrilla;\nvoid main() {").replace("#include <opaque_fragment>", `
      float fr=pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),2.6);
      vec3 br=reflectedLight.directSpecular+reflectedLight.indirectSpecular;
      float lu=clamp((dot(br,vec3(.333))-.045)*1.9,0.,1.);
      outgoingLight=mix(uOrilla,vec3(1.),clamp(lu*1.4,0.,1.));
      diffuseColor.a=clamp(max(fr*.62,lu*.9)+.035,0.,.95);
      #include <opaque_fragment>`);
  };
  const gVidrio = revolver(NF + ND), mVidrio = new T.Mesh(gVidrio, vidrio);
  mVidrio.renderOrder = 5;
  cuerpo.add(mVidrio);

  // Líquido: deja pasar la luz y deforma lo que hay detrás
  const FL = 34;
  const liquido = new T.MeshPhysicalMaterial({ vertexColors: true, transmission: 1, roughness: 0.05, ior: 1.1, thickness: 0.35, envMapIntensity: 0.7 });
  const gLiq = revolver(FL), mLiq = new T.Mesh(gLiq, liquido);
  cuerpo.add(mLiq);
  const gTapa = revolver(2);
  const tapa = new T.MeshPhysicalMaterial({ transparent: true, opacity: 0.62, roughness: 0.08, side: T.DoubleSide, depthWrite: false });
  const mTapa = new T.Mesh(gTapa, tapa);
  mTapa.renderOrder = 3;
  cuerpo.add(mTapa);

  // Hielo
  // El centro toma el color de la bebida; solo brillan orillas y reflejos
  const uAgua = { value: new T.Color("#fff") };
  const hielo = new T.MeshPhysicalMaterial({ color: "#ffffff", roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.2 });
  hielo.onBeforeCompile = (s) => {
    s.uniforms.uAgua = uAgua;
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vP;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvP=position;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vP;uniform vec3 uAgua;").replace("#include <opaque_fragment>", `
      float fr=pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),1.7);
      vec3 ap=abs(vP);
      float ar=smoothstep(.17,.235,max(min(ap.x,ap.y),max(min(ap.y,ap.z),min(ap.x,ap.z))));
      float nu=(1.-smoothstep(0.,.5,length(vP+.05*sin(vP.yzx*19.))*1.9))*(.6+.4*sin(vP.x*31.+sin(vP.y*27.)*2.));
      vec3 es=reflectedLight.directSpecular+reflectedLight.indirectSpecular;
      outgoingLight=mix(uAgua*(.8+.24*normal.y),vec3(1.),clamp(fr*.5+ar*.42+nu*.28,0.,.85))+es*.55;
      #include <opaque_fragment>`);
  };
  const cubos = Array.from({ length: 6 }, (_, i) => {
    const geo = new T.RoundedBoxGeometry(0.47, 0.47, 0.47, 6, 0.06), P = geo.attributes.position;
    for (let k = 0; k < P.count; k++) { const x = P.getX(k), y = P.getY(k), z = P.getZ(k), d = 1 + 0.05 * Math.sin(x * 9 + i) * Math.sin(y * 11 + i * 2) + 0.04 * Math.sin(z * 13 + i); P.setXYZ(k, x * d, y * d, z * d); }
    const m = new T.Mesh(geo, hielo);
    m.userData = { a: i * 2.4, r: i % 3 === 0 ? 0.12 : 0.62, h: i, g: azar() * 6 };
    cuerpo.add(m);
    return m;
  });

  /* ---------- adornos ---------- */
  const rodaja = (cas, carne, claro, R) => {
    const c = document.createElement("canvas"); c.width = c.height = 512;
    const x = c.getContext("2d"), d = (r, f) => { x.fillStyle = f; x.beginPath(); x.arc(256, 256, r, 0, 7); x.fill(); };
    d(256, cas); d(236, claro);
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2, b = a + (Math.PI * 2) / 10;
      x.fillStyle = carne; x.beginPath();
      const g = 0.06; x.moveTo(256 + Math.cos((a + b) / 2) * 26, 256 + Math.sin((a + b) / 2) * 26);
      x.arc(256, 256, 212, a + g, b - g); x.closePath(); x.fill();
      // Gotitas de pulpa alargadas hacia el centro
      for (let k = 0; k < 46; k++) {
        const z = lerp(a + 0.11, b - 0.11, azar()), q = 70 + azar() * 128, l = q + 14 + azar() * 16;
        x.strokeStyle = azar() > 0.5 ? `rgba(255,255,255,${0.1 + azar() * 0.22})` : `rgba(90,20,0,${0.05 + azar() * 0.1})`; x.lineWidth = 3 + azar() * 5; x.lineCap = "round";
        x.beginPath(); x.moveTo(256 + Math.cos(z) * q, 256 + Math.sin(z) * q); x.lineTo(256 + Math.cos(z) * l, 256 + Math.sin(z) * l); x.stroke();
      }
    }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
    const cara = new T.MeshPhysicalMaterial({ map: t, bumpMap: t, bumpScale: 5, emissiveMap: t, emissive: "#ffffff", emissiveIntensity: 0.12, roughness: 0.35, clearcoat: 0.7, clearcoatRoughness: 0.2 });
    const borde = new T.MeshPhysicalMaterial({ color: cas, roughness: 0.5, clearcoat: 0.3 });
    const m = new T.Mesh(new T.CylinderGeometry(R, R, 0.1, 72, 1, false, 0.07, Math.PI * 2 - 0.14), [borde, cara, cara]);
    m.rotation.x = Math.PI / 2;
    const g = new T.Group(); g.add(m);
    return g;
  };
  // Escarchado: banda fina de granos. Deja libre el lugar de la rodaja.
  const GRANO = new T.IcosahedronGeometry(0.0105, 0), RODAJA = 0.5;
  const escarcha = (colores, r) => {
    const n = 2600, m = new T.InstancedMesh(GRANO, new T.MeshStandardMaterial({ roughness: 0.55 }), n), o = new T.Object3D(), c = new T.Color();
    for (let i = 0; i < n; i++) {
      let a = azar() * 6.283;
      if (Math.abs(a - RODAJA) < 0.09) a += 0.2;
      const baja = Math.pow(azar(), 1.7) * 0.1 * (1 + 0.35 * Math.sin(a * 5) + 0.2 * Math.sin(a * 13));
      const fuera = baja < 0.012 ? (azar() - 0.6) * 0.05 : 0.008 + azar() * 0.01;
      o.position.set(Math.cos(a) * (r + fuera), 0.012 - baja + azar() * 0.012, Math.sin(a) * (r + fuera));
      o.rotation.set(azar() * 6, azar() * 6, 0); o.scale.setScalar(0.6 + azar() * 1.1); o.updateMatrix();
      m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.set(colores[i % colores.length]));
    }
    m.frustumCulled = false;
    return m;
  };
  // El popote llega hasta el fondo: cuánto baja, de dónde sale y cuánto se inclina
  const popote = (color, hondo, x0, giro) => {
    const L = hondo + 0.85, m = new T.Mesh(new T.CylinderGeometry(0.055, 0.055, L, 20), new T.MeshPhysicalMaterial({ color, roughness: 0.3, clearcoat: 0.5 }));
    m.position.set(x0 + Math.sin(giro) * L / 2, -hondo + Math.cos(giro) * L / 2, -0.12); m.rotation.z = -giro;
    const g = new T.Group(); g.add(m);
    return g;
  };
  const enOrilla = (obj, a = 0.35, sube = 0.18, giro = 0.35) => { obj.userData.orilla = [a, sube, giro]; return obj; };
  // Rodaja con un corte, montada en la orilla y apuntando al centro de la copa
  const citrico = (cas, carne, claro, R) => { const o = enOrilla(rodaja(cas, carne, claro, R), RODAJA, R * 0.42, 0.16); o.userData.fruta = true; return o; };
  const armar = {
    limon: () => [escarcha(["#ffffff", "#dfe8e6"], 1.4), citrico("#4c8a1f", "#a9c93f", "#e6efbd", 0.46)],
    toronja: () => [escarcha(["#ffffff", "#f0e2de"], 0.78), citrico("#f0873c", "#ea5358", "#ffd9c2", 0.52), popote("#ffffff", 2.46, -0.36, 0.2)],
    naranja: () => {
      const cereza = new T.Group();
      cereza.add(new T.Mesh(new T.SphereGeometry(0.2, 32, 24), new T.MeshPhysicalMaterial({ color: "#b3071b", roughness: 0.12, clearcoat: 1 })));
      const rabo = new T.Mesh(new T.CylinderGeometry(0.014, 0.018, 0.5, 8), new T.MeshStandardMaterial({ color: "#5b3b1a" }));
      rabo.position.set(0.06, 0.4, 0); rabo.rotation.z = -0.25; cereza.add(rabo);
      return [citrico("#ee7d0c", "#fb9a1c", "#ffe2a3", 0.5), enOrilla(cereza, 2.7, 0.14, 0), popote("#b3261e", 2.1, -0.2, 0.16)];
    },
    menta: () => {
      const g = new T.Group(), mat = new T.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.5, side: T.DoubleSide });
      const hoja = new T.Color("#3f9a3c"), vena = new T.Color("#a5d477"), base = new T.Color("#2a7431"), c = new T.Color();
      for (let i = 0; i < 8; i++) {
        const geo = new T.PlaneGeometry(0.5, 0.72, 18, 26), P = geo.attributes.position, C = [];
        for (let k = 0; k < P.count; k++) {
          const y = P.getY(k) / 0.72 + 0.5, x = P.getX(k), an = Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(clamp(y, 0, 1), 0.8))), 0.7) * (1 + 0.06 * Math.sin(y * 70));
          const v = clamp(Math.max(1 - Math.abs(x) * 28, (Math.sin((y - Math.abs(x) * 1.5) * 46) - 0.72) * 2.6), 0, 1);
          P.setXYZ(k, x * an, y * 0.72, Math.abs(x) * 0.42 - y * y * 0.24 - v * 0.012);
          c.copy(base).lerp(hoja, 0.35 + y * 0.65).lerp(vena, v * 0.65); C.push(c.r, c.g, c.b);
        }
        geo.setAttribute("color", new T.BufferAttribute(new Float32Array(C), 3));
        geo.computeVertexNormals();
        const h = new T.Mesh(geo, mat), piv = new T.Group(), arriba = i > 4;
        h.rotation.x = arriba ? -0.3 : -0.95; piv.rotation.y = i * (arriba ? 2.1 : 1.257) + 0.4; piv.position.y = arriba ? 0.12 : 0; piv.scale.setScalar(arriba ? 0.72 : 0.95); piv.add(h); g.add(piv);
      }
      return [enOrilla(g, 2.7, 0.02, -0.2), citrico("#4c8a1f", "#a9c93f", "#e6efbd", 0.42), popote("#0e4a33", 2.46, -0.3, 0.16)];
    },
    chile: () => [escarcha(["#c2260f", "#8f1408", "#e8512c", "#f6e6da"], 1.04), citrico("#4c8a1f", "#a9c93f", "#e6efbd", 0.44)],
  };
  const adornos = tragos.map((d) => { const g = new T.Group(); g.add(...armar[d.adorno]()); cuerpo.add(g); return g; });

  // Gotas que saltan en cada cambio
  const mSale = new T.MeshPhysicalMaterial({ roughness: 0.06, clearcoat: 1, transparent: true, opacity: 0.86 }), mEntra = mSale.clone();
  const ARRIBA = new T.Vector3(0, 1, 0), dir = new T.Vector3();
  const gotas = Array.from({ length: 18 }, (_, i) => {
    const m = new T.Mesh(new T.SphereGeometry(0.06, 16, 12), i % 2 ? mSale : mEntra);
    m.userData = { a: azar() * 6.28, v: 0.5 + azar() * 1.3, h: 2.2 + azar() * 2.6, s: 0.5 + azar() * 0.9, entra: i % 2 === 0 };
    mundo.add(m);
    return m;
  });
  // Chorros: uno sale de la copa inclinada y otro la vuelve a llenar
  const CF = 40, CN = 14;
  const crearChorro = (mat) => {
    const g = new T.BufferGeometry(), idx = [];
    for (let i = 0; i < CF; i++) for (let j = 0; j < CN; j++) { const A = i * CN + j, B = i * CN + (j + 1) % CN; idx.push(A, B, A + CN, B, B + CN, A + CN); }
    g.setAttribute("position", new T.BufferAttribute(new Float32Array((CF + 1) * CN * 3), 3));
    g.setAttribute("normal", new T.BufferAttribute(new Float32Array((CF + 1) * CN * 3), 3));
    g.setIndex(idx);
    const m = new T.Mesh(g, mat); m.frustumCulled = false; m.visible = false; m.renderOrder = 2; mundo.add(m);
    return m;
  };
  mSale.side = mEntra.side = T.DoubleSide;
  const sale = crearChorro(mSale), entra = crearChorro(mEntra);
  // centro(u) -> [x, y]; grosor(u) -> radio
  const trazar = (m, centro, grosor) => {
    const P = m.geometry.attributes.position, M = m.geometry.attributes.normal;
    for (let i = 0, n = 0; i <= CF; i++) {
      const u = i / CF, [x, y] = centro(u), [x1, y1] = centro(Math.min(1, u + 0.02)), [x0, y0] = centro(Math.max(0, u - 0.02));
      const L = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / L, ny = (x1 - x0) / L, g = grosor(u) * (1 + 0.16 * Math.sin(u * 22 - t * 14));
      for (let j = 0; j < CN; j++, n++) { const a = (j / CN) * Math.PI * 2, c = Math.cos(a), z = Math.sin(a); P.setXYZ(n, x + nx * c * g, y + ny * c * g, z * g); M.setXYZ(n, nx * c, ny * c, z); }
    }
    P.needsUpdate = M.needsUpdate = true;
  };

  /* ---------- nombre gigante ---------- */
  let ancho = 1, alto = 1, angosto = false, vistaW = 4;
  const texturas = [];
  const rotular = () => {
    const W = Math.min(2048, Math.round(ancho * Math.min(devicePixelRatio, 1.6))), H = Math.round((W * alto) / ancho);
    const HH = Math.min(H, 4096), WW = Math.round((HH * ancho) / alto);
    tragos.forEach((d, i) => {
      const c = document.createElement("canvas"); c.width = WW; c.height = HH;
      const x = c.getContext("2d");
      x.fillStyle = "#000"; x.fillRect(0, 0, WW, HH);
      x.fillStyle = "#fff"; x.textAlign = "center"; x.textBaseline = "middle";
      let t = 400; x.font = `${t}px Shrikhand`;
      const maxA = Math.max(...d.nombre.map((s) => x.measureText(s).width));
      const filas = d.nombre.length;
      t = Math.min((t * WW * (angosto ? 0.9 : 0.86)) / maxA, (HH * (angosto ? 0.2 : 0.62)) / filas);
      x.font = `${t}px Shrikhand`;
      const cy = HH * (angosto ? 0.195 : 0.44);
      d.nombre.forEach((s, k) => x.fillText(s, WW / 2, cy + (k - (filas - 1) / 2) * t * 0.92));
      const tex = new T.CanvasTexture(c); tex.anisotropy = 4;
      texturas[i]?.dispose(); texturas[i] = tex; render.initTexture(tex);
    });
  };
  const medir = () => {
    const caja = lienzo.parentElement;
    if (!caja.clientWidth || !caja.clientHeight) return;
    ancho = caja.clientWidth; alto = caja.clientHeight; angosto = ancho / alto < 0.9;
    render.setPixelRatio(Math.min(devicePixelRatio, 1.6));
    render.setSize(ancho, alto, false);
    camara.aspect = ancho / alto; camara.updateProjectionMatrix();
    const h = 2 * Math.tan(T.MathUtils.degToRad(15)) * 13;
    fondo.scale.set(h * camara.aspect, h, 1);
    vistaW = 2 * Math.tan(T.MathUtils.degToRad(15)) * 9 * camara.aspect;
    if (!barra) rotular();
    sucio = true;
  };

  /* ---------- estado ---------- */
  let meta = 0, p = -1, t = 0, sucio = true, visible = true, lleno = quieto ? 1 : 0;
  let ix = 0, iz = 0, vx = 0, vz = 0, px = 0, py = 0, gx = 0, gy = 0, pBase = 0, actual = -1;
  let salto = null, reposo = 0, ultima = 0, gz = 0, veo = -1, previa = 0, brinco = 0, mirar = false, tocando = false, parado = false;
  const perfil = Array.from({ length: NF + ND }, () => [0, 0]);
  const cA = new T.Color(), cB = new T.Color(), cT = new T.Color();

  // Radio interior a cierta altura
  const radioEn = (y) => {
    for (let i = NF; i < NF + ND - 1; i++) {
      const a = perfil[i], b = perfil[i + 1];
      if (y <= a[1] && y >= b[1]) return a[1] === b[1] ? b[0] : lerp(b[0], a[0], (y - b[1]) / (a[1] - b[1]));
    }
    return perfil[NF][0];
  };

  let barra = false;
  function poner(dt, en) {
    const s = en * (N - 1), i = salto ? salto.a : Math.min(N - 2, Math.floor(s)), j = salto ? salto.b : i + 1;
    const k = salto ? smoothstep(salto.q, 0, 1) : smoothstep(s - i, 0.22, 0.78), A = tragos[i], B = tragos[j];
    const cerca = smoothstep(k, 0.08, 0.92) < 0.5 ? i : j;
    // La copa se ladea para vaciarse y se endereza para volver a llenarse
    const ladeo = smoothstep(k, 0.06, 0.28) * (1 - smoothstep(k, 0.5, 0.64));

    // Copa
    const fa = formas[A.forma], fb = formas[B.forma], kf = smoothstep(k, 0.4, 0.6);
    for (let n = 0; n < perfil.length; n++) { perfil[n][0] = lerp(fa[n][0], fb[n][0], kf); perfil[n][1] = lerp(fa[n][1], fb[n][1], kf); }
    llenar(gVidrio, perfil);
    const yR = perfil[NF - 1][1], rR = perfil[NF - 1][0], yB = perfil[NF + ND - 1][1];

    // Líquido: baja, cambia de color y vuelve a subir
    const nivel = (1 - Math.pow(1 - lleno, 3)) * (k < 0.5 ? 1 - smoothstep(k, 0.12, 0.42) * 0.985 : 0.015 + 0.985 * smoothstep(k, 0.6, 0.93));
    const yL = lerp(yB + 0.03, yR - 0.3, nivel);
    const mc = smoothstep(k, 0.48, 0.52);
    mLiq.visible = mTapa.visible = nivel > 0.03;
    cA.copy(A.abajo).lerp(B.abajo, mc); cB.copy(A.arriba).lerp(B.arriba, mc);
    const pl = [];
    for (let n = 0; n < FL; n++) { const u = n / (FL - 1), y = lerp(yB + 0.012, yL, Math.pow(u, 1.2)); pl.push([n === 0 ? 0 : radioEn(y) * 0.985, y]); }
    const gi0 = copa.rotation.y, cg = Math.cos(gi0) * ladeo * 1.2, sg = Math.sin(gi0) * ladeo * 1.2;
    const onda = (X, Z, u, y) => clamp(((ix + cg) * X + (iz + sg) * Z + Math.sin(t * 2.4 + X * 5) * 0.008) * Math.pow(u, 6), yB + 0.02 - y, yR - 0.02 - y);
    llenar(gLiq, pl, { onda, limite: (y) => radioEn(y) * 0.985, tinte: (u) => cT.copy(cA).lerp(cB, smoothstep(u, 0.12, 0.85)) });
    llenar(gTapa, [[pl[FL - 1][0], yL], [0.001, yL]], { onda: (X, Z, u, y) => onda(X, Z, 1, y), limite: (y) => radioEn(y) * 0.985 });
    const N2 = gTapa.attributes.normal.array;
    for (let n = 0; n < N2.length; n += 3) { N2[n] = -ix; N2[n + 1] = 1; N2[n + 2] = -iz; }
    tapa.color.copy(cB).lerp(cT.set("#ffffff"), 0.12);
    liquido.transmission = lerp(A.claro, B.claro, mc);
    liquido.emissive.copy(cA).lerp(cB, 0.35); liquido.emissiveIntensity = lerp(A.brillo, B.brillo, mc);
    mSale.color.copy(A.abajo).lerp(A.arriba, 0.4); mEntra.color.copy(B.abajo).lerp(B.arriba, 0.4);
    uAgua.value.copy(cA).lerp(cB, 0.75).lerp(cT.set("#ffffff"), 0.28);

    // Hielo
    cubos.forEach((m, n) => {
      const { a, r, h, g } = m.userData, R = Math.max(0.02, radioEn(yL) - 0.34);
      const y = Math.max(yB + 0.32, yL + 0.06 - Math.floor(h / 3) * 0.5 + Math.sin(t * 1.3 + g) * 0.02 + Math.sin(brinco * Math.PI) * 0.16 * (1 + Math.sin(g)));
      const Rr = Math.min(R, Math.max(0.02, radioEn(y - 0.18) - 0.34)) * (r > 0.5 ? 1 : 0.15);
      m.position.set(Math.cos(a) * Rr, y + ix * Math.cos(a) * Rr + iz * Math.sin(a) * Rr, Math.sin(a) * Rr);
      m.rotation.set(g + Math.sin(t * 0.8 + g) * 0.08 + k * 2, g * 2, g * 0.5);
      m.scale.setScalar(Math.max(0.001, 0.92 * (n > 2 ? smoothstep(radioEn(y - 0.2), 0.56, 0.66) : 1) * smoothstep(nivel, 0.2, 0.6)));
    });

    // Adornos
    adornos.forEach((g, n) => {
      const on = n === i ? 1 - smoothstep(k, 0.02, 0.16) : n === j ? smoothstep(k, 0.82, 0.98) : 0;
      g.visible = on > 0.002;
      if (!g.visible) return;
      g.position.y = yR + (1 - on) * 0.8;
      g.children.forEach((o) => {
        o.scale.setScalar(Math.max(0.001, on * (angosto && !barra && o.userData.fruta ? 0.8 : 1)));
        if (o.userData.orilla) {
          const [a, sube, gi] = o.userData.orilla, br = o.userData.fruta ? Math.sin(brinco * Math.PI) : 0;
          o.position.set(Math.cos(a) * rR, sube + br * 0.45, Math.sin(a) * rR);
          o.rotation.set(0, -a, -gi + (1 - on) * 3 + (o.userData.fruta ? brinco * Math.PI * 2 : 0));
        }
      });
    });

    // Colocación
    cuerpo.position.y = -yR / 2;
    const escala = barra ? Math.min(1.02, (vistaW * 0.8) / (2 * rR)) : angosto ? Math.min(0.8, (vistaW * 0.74) / (2 * rR), 1.85 / yR) : 1.06;
    const esc = escala * (1 - ladeo * 0.12), yC = (barra ? 0.05 : angosto ? 0.08 : -0.2) + Math.sin(t * 0.9) * 0.05, an = -ladeo * 1.28;
    copa.scale.setScalar(esc);
    copa.position.set(-ladeo * 0.55 * esc, yC + ladeo * 0.25, 0);
    copa.rotation.order = "ZXY";
    copa.rotation.set(0.17 * (1 - ladeo * 0.6) + gx, (quieto ? 0 : smoothstep(k, 0.05, 0.95) * Math.PI * 2) - 0.35 + gy, Math.sin(t * 0.7) * 0.025 - gz + an);

    // Chorro que sale por la orilla
    const aS = smoothstep(k, 0.16, 0.24), bS = smoothstep(k, 0.4, 0.52);
    const bx = copa.position.x + esc * (Math.cos(an) * rR - Math.sin(an) * (yR / 2)), by = copa.position.y + esc * (Math.sin(an) * rR + Math.cos(an) * (yR / 2));
    sale.visible = !quieto && aS > 0.01 && bS < 0.99;
    if (sale.visible) trazar(sale, (u) => { const c = lerp(bS, aS, u) * 1.5; return [bx + c * 0.5, by + c * 0.12 - c * c * 2.4]; }, (u) => 0.1 * Math.sin(clamp(0.12 + u * 0.8, 0, 1) * Math.PI) ** 0.6 + 0.012);
    // Chorro que entra desde arriba
    const aE = smoothstep(k, 0.54, 0.64), bE = smoothstep(k, 0.86, 0.96), fondoC = yC + esc * (yL - yR / 2);
    entra.visible = !quieto && aE > 0.01 && bE < 0.99;
    if (entra.visible) trazar(entra, (u) => { const y = lerp(lerp(4.2, fondoC, bE), lerp(4.2, fondoC, aE), u); return [Math.sin(y * 1.6 + t * 4) * 0.025, y]; }, (u) => (0.085 + 0.05 * Math.pow(u, 10)) * Math.min(1, u * 9 + 0.1));

    // Gotas estiradas en la dirección en que vuelan
    gotas.forEach((m) => {
      const { a, v, h, s: ta, entra: en2 } = m.userData, kg = en2 ? (k - 0.6) / 0.34 : (k - 0.2) / 0.3;
      m.visible = !quieto && kg > 0 && kg < 1;
      if (!m.visible) return;
      const x0 = en2 ? 0 : bx, y0 = en2 ? yC + esc * yR * 0.5 : by, vx0 = Math.cos(a) * v * (en2 ? 1.5 : 0.7) + (en2 ? 0 : 0.8), g = en2 ? 4.4 : 5.5, h0 = en2 ? h : h * 0.35;
      m.position.set(x0 + vx0 * kg, y0 + h0 * kg - g * kg * kg, Math.sin(a) * v * kg);
      dir.set(vx0, h0 - 2 * g * kg, 0); const ve = dir.length();
      m.quaternion.setFromUnitVectors(ARRIBA, dir.normalize());
      m.scale.set(1 - ve * 0.05, 1 + ve * 0.17, 1 - ve * 0.05).multiplyScalar(ta * Math.min(1, kg * 8, (1 - kg) * 6) * esc);
    });

    // Fondo y textos
    uF.a.value = texturas[i]; uF.b.value = texturas[j]; uF.lz.value = barra ? 0 : 0.12; uF.k.value = smoothstep(k, 0.08, 0.92);
    const kc = smoothstep(k, 0.3, 0.7);
    if (barra) {
      uF.a.value = uF.b.value = vacia; uF.k.value = uF.pv.value = 0; uF.fA.value = uF.fB.value = AZUL; uOrilla.value.set("#cfdcff");
      if (cerca !== enBarra) {
        enBarra = cerca;
        rotulo.textContent = `${fichas[cerca].querySelector("h2").textContent} ${fichas[cerca].querySelector("b").textContent}`;
        renglones.forEach((e, n) => e?.classList.toggle("servido", n === cerca));
      }
      return;
    }
    uF.pv.value = previa * (1 - smoothstep(k, 0.02, 0.1));
    uF.fA.value = A.fondo; uF.fB.value = B.fondo; uF.tA.value = A.tinta; uF.tB.value = B.tinta; uF.t.value = t;
    uOrilla.value.copy(A.orilla).lerp(B.orilla, kc);
    marco.classList.toggle("cambia", uF.k.value > 0.02 && uF.k.value < 0.93);
    if (cerca !== actual) {
      actual = cerca;
      marco.style.setProperty("--tinta", tragos[cerca].tintaCss);
      marco.style.setProperty("--fondo", tragos[cerca].fondoCss);
      fichas.forEach((e, n) => { e.classList.toggle("activa", n === cerca); e.inert = n !== cerca; });
      indice.forEach((e, n) => (n === cerca ? e.setAttribute("aria-current", "true") : e.removeAttribute("aria-current")));
    }
  }

  const leer = () => { const r = acto.getBoundingClientRect(); meta = clamp(-r.top / Math.max(1, r.height - marco.clientHeight), 0, 1); };
  const enPausa = () => quieto || raiz.classList.contains("quieto");
  // Índice: al trago vecino se llega con el scroll; a los lejanos, en un solo cambio
  indice.forEach((b, n) => {
    b.addEventListener("click", () => {
      const r = acto.getBoundingClientRect(), lejos = Math.abs(n - actual) > 1 && !salto && !marco.classList.contains("cambia");
      if (lejos && !enPausa()) salto = { a: actual, b: n, q: 0 };
      veo = -1;
      scrollTo({ top: scrollY + r.top + (r.height - marco.clientHeight) * (n / (N - 1)), behavior: salto || enPausa() ? "instant" : "smooth" });
    });
    b.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse" && n !== actual && !enPausa()) { veo = n; uF.fP.value.copy(tragos[n].fondo); } });
    b.addEventListener("pointerleave", () => (veo = -1));
  });
  const rayo = new T.Raycaster(), pt = new T.Vector2();
  const seguir = (caja) => {
    const mover = (e) => {
      if (enPausa()) return;
      const r = caja.getBoundingClientRect(), nx = ((e.clientX - r.left) / r.width) * 2 - 1, ny = ((e.clientY - r.top) / r.height) * 2 - 1;
      if (e.pointerType === "mouse") { vx -= clamp(nx - px, -0.2, 0.2) * 1.8; vz -= clamp(ny - py, -0.2, 0.2) * 1.2; px = nx; py = ny; }
      if (e.type === "pointerdown") tocando = false;
      pt.set(nx, -ny); mirar = !e.target.closest("a,button");
    };
    caja.addEventListener("pointermove", mover, { passive: true });
    caja.addEventListener("pointerdown", mover, { passive: true });
    caja.addEventListener("pointerleave", () => { px = py = 0; tocando = false; });
  };
  // Al tocar la copa, la fruta da una vuelta y brincan los hielos
  const buscar = () => {
    mirar = false;
    if (brinco > 0) return;
    rayo.setFromCamera(pt, camara);
    gVidrio.boundingSphere = null;
    const toca = rayo.intersectObjects([mVidrio, ...adornos.filter((g) => g.visible).flatMap((g) => g.children.filter((o) => o.userData.fruta))], true).length > 0;
    if (toca && !tocando) { brinco = 0.001; vx += 1.1; }
    tocando = toca;
  };

  /* ---------- la misma copa, junto a la lista de la barra ---------- */
  const vitrina = document.querySelector(".vitrina"), seccion = document.querySelector(".barra"), rotulo = vitrina.querySelector("p");
  const renglones = fichas.map((e) => { const n = e.querySelector("h2").textContent; return [...document.querySelectorAll(".barra .lista li")].find((li) => li.querySelector("span").textContent === n); });
  // Azul de la sección, compensado por el ajuste de tono del render para que no se note la orilla
  const AZUL = new T.Color("#17233f"), x0 = Math.sqrt(Math.min(AZUL.r, AZUL.g, AZUL.b) / 6.25), sumar = x0 - 6.25 * x0 * x0;
  AZUL.setRGB(AZUL.r + sumar, AZUL.g + sumar, AZUL.b + sumar);
  const vacia = new T.CanvasTexture(Object.assign(document.createElement("canvas"), { width: 4, height: 4 }));
  let enBarra = -1, pB = 0, fijo = -1;
  renglones.forEach((li, n) => {
    li?.addEventListener("pointerenter", () => (fijo = n));
    li?.addEventListener("pointerleave", () => (fijo = -1));
  });
  seguir(marco); seguir(vitrina);
  const mudar = (a) => {
    if (a === barra) return;
    barra = a; enBarra = actual = -1; px = py = 0; salto = null;
    (a ? vitrina : marco).prepend(lienzo);
    medir();
  };

  let antes = performance.now();
  function cuadro(ahora) {
    requestAnimationFrame(cuadro);
    const dt = Math.min((ahora - antes) / 1000, 0.04);
    antes = ahora;
    // Cuando la escena grande sale de la pantalla, el lienzo pasa a la barra
    mudar(vitrina.clientWidth > 0 && marco.getBoundingClientRect().bottom < innerHeight * 0.12);
    const rS = barra && seccion.getBoundingClientRect();
    if (barra ? rS.bottom < 0 : !visible) return;
    const pausa = enPausa(), previo = barra ? pB : p;
    if (pausa !== parado) { parado = pausa; sucio = true; }
    if (pausa) lleno = 1; else { t += dt; lleno = Math.min(1, lleno + dt / 1.9); }
    if (salto && (salto.q += dt / 1.15) >= 1) salto = null;
    const paso = (x) => Math.round(x * (N - 1)) / (N - 1);
    if (barra) {
      // Cambia con el avance de la lista o con el renglón bajo el puntero
      const av = fijo >= 0 ? fijo / (N - 1) : paso(clamp((innerHeight * 0.45 - rS.top) / rS.height, 0, 1));
      pB = pausa ? av : pB + clamp(av - pB, -dt * 0.3, dt * 0.3);
    } else {
      leer();
      // Si el scroll se detiene a medio cambio, la escena termina de llegar sola
      reposo = Math.abs(meta - ultima) < 1e-5 ? reposo + dt : 0; ultima = meta;
      const destino = pausa || reposo > 0.3 ? paso(meta) : meta;
      if (salto) p = meta;
      else p = p < 0 || quieto || Math.abs(destino - p) < 0.0002 ? destino : p + (destino - p) * (1 - Math.exp(-dt * (reposo > 0.3 ? 4 : 7)));
    }
    const en = barra ? pB : p;
    if (pausa && en === previo && !sucio) return;
    sucio = false;
    if (mirar) buscar();
    if (brinco > 0) { brinco += dt / 0.95; if (brinco >= 1) brinco = 0; }
    previa += ((veo >= 0 && veo !== actual ? 1 : 0) - previa) * (1 - Math.exp(-dt * 9));
    // El líquido se inclina con el puntero y con el scroll, y regresa solo
    if (!salto) vx += clamp((en - pBase) * 14, -0.5, 0.5);
    pBase = en;
    vx += (-ix * 70 - vx * 3.2) * dt; vz += (-iz * 70 - vz * 3.2) * dt;
    ix += vx * dt; iz += vz * dt;
    if (Math.abs(ix) > 0.2) { ix = Math.sign(ix) * 0.2; vx *= -0.3; }
    if (Math.abs(iz) > 0.15) { iz = Math.sign(iz) * 0.15; vz *= -0.3; }
    if (pausa) ix = iz = vx = vz = 0;
    const s5 = 1 - Math.exp(-dt * 5);
    gy += ((pausa ? 0 : px * 0.6) - gy) * s5;
    gx += ((pausa ? 0 : py * 0.2) - gx) * s5;
    gz += ((pausa ? 0 : px * 0.2) - gz) * s5;
    poner(dt, en);
    render.render(mundo, camara);
  }
  new IntersectionObserver(([x]) => (visible = x.isIntersecting)).observe(marco);
  document.fonts.load("400px Shrikhand", "Margarita").finally(() => {
    leer(); p = pBase = meta;
    medir();
    const ro = new ResizeObserver(() => { const c = lienzo.parentElement; if (c.clientWidth !== ancho || c.clientHeight !== alto) medir(); });
    ro.observe(marco); ro.observe(vitrina);
    requestAnimationFrame(cuadro);
  });
}
