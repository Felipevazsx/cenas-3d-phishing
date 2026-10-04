// Kit das telas fotorrealistas (Three.js, render deterministico por tempo):
// materiais fisicos, ambiente PMREM proprio de cada cena, profundidade de campo,
// bloom, grao e vinheta. A isca-envelope com anzol e o objeto recorrente.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { BokehPass } from "three/addons/postprocessing/BokehPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
export { THREE, RoundedBoxGeometry };

export const W = 1080, H = 960;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const sm = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
export const seg = (t, a, b) => sm((t - a) / (b - a));           // 0 -> 1 suave entre a e b
export const lerp = (a, b, k) => a + (b - a) * k;
export const hash = (n) => { const s = Math.sin(n * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s); };
const h2 = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
function vnoise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  return lerp(lerp(h2(xi, yi), h2(xi + 1, yi), u), lerp(h2(xi, yi + 1), h2(xi + 1, yi + 1), u), v);
}
export function fbm(x, y, oct = 5) {
  let a = 0.5, s = 0, n = 0;
  for (let i = 0; i < oct; i++) { s += a * vnoise(x, y); n += a; x *= 2.03; y *= 2.03; a *= 0.5; }
  return s / n;
}
// oscilacao amortecida depois de t0
export const ring = (t, t0, f = 9, d = 2.2) => (t < t0 ? 0 : Math.exp(-(t - t0) * d) * Math.sin((t - t0) * f));

// ---------- texturas procedurais ----------
export function canvasTex(w, h, draw, srgb = true) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const ctx = c.getContext("2d"); draw(ctx, w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
export function noiseTex(size, fn, srgb = true) {
  return canvasTex(size, size, (ctx) => {
    const im = ctx.createImageData(size, size);
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const [r, g, b] = fn(x / size, y / size);
      const i = (y * size + x) * 4;
      im.data[i] = r; im.data[i + 1] = g; im.data[i + 2] = b; im.data[i + 3] = 255;
    }
    ctx.putImageData(im, 0, 0);
  }, srgb);
}
export const woodTex = (c0, c1) => noiseTex(512, (u, v) => {
  const g = fbm(u * 3, v * 46, 5), k = 0.5 + 0.5 * Math.sin((g * 9 + u * 2) * 6.283);
  const m = 0.55 * g + 0.45 * k;
  return [lerp(c0[0], c1[0], m), lerp(c0[1], c1[1], m), lerp(c0[2], c1[2], m)];
});
export const grainBump = (sc = 60) => noiseTex(256, (u, v) => { const g = fbm(u * sc, v * sc, 3) * 255; return [g, g, g]; }, false);

// ---------- palco ----------
const FinalShader = {
  uniforms: { tDiffuse: { value: null }, time: { value: 0 }, grain: { value: 0.05 }, vig: { value: 0.55 },
              tint: { value: new THREE.Vector3(1, 1, 1) }, ca: { value: 0.0012 } },
  vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
  fragmentShader: `uniform sampler2D tDiffuse; uniform float time, grain, vig, ca; uniform vec3 tint; varying vec2 vUv;
    float rnd(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + time*37.0) * 43758.5453); }
    void main(){
      vec2 d = vUv - 0.5; float r2 = dot(d,d);
      vec3 c = vec3(texture2D(tDiffuse, vUv + d*ca*r2*4.).r, texture2D(tDiffuse, vUv).g, texture2D(tDiffuse, vUv - d*ca*r2*4.).b);
      c *= tint;
      c *= mix(1.0, smoothstep(0.75, 0.12, r2*1.6), vig);
      float g = (rnd(floor(vUv*vec2(1080.,960.)/1.5)) - 0.5);
      c += g * grain * (0.6 + 0.4*(1.0 - dot(c, vec3(.33))));
      gl_FragColor = vec4(c, 1.0);
    }`,
};

export function stage({ fov = 30, exposure = 1.0, bg = 0x000000, fog, bloom = [0.35, 0.6, 0.82], grain = 0.05, vig = 0.55, tint = [1, 1, 1] }) {
  const canvas = document.getElementById("c");
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(1);
  renderer.setSize(W, H, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = exposure;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(bg);
  if (fog) scene.fog = new THREE.FogExp2(fog[0], fog[1]);
  const camera = new THREE.PerspectiveCamera(fov, W / H, 0.1, 90);

  const rt = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType });
  const composer = new EffectComposer(renderer, rt);
  composer.setPixelRatio(1); composer.setSize(W, H);
  composer.addPass(new RenderPass(scene, camera));
  const dof = new BokehPass(scene, camera, { focus: 3, aperture: 0.02, maxblur: 0.014 });
  composer.addPass(dof);
  composer.addPass(new UnrealBloomPass(new THREE.Vector2(W, H), bloom[0], bloom[1], bloom[2]));
  composer.addPass(new OutputPass());
  const fin = new ShaderPass(FinalShader);
  fin.uniforms.grain.value = grain; fin.uniforms.vig.value = vig; fin.uniforms.tint.value.set(...tint);
  composer.addPass(fin);

  // ambiente proprio: paineis emissivos numa caixa escura -> reflexos coerentes no metal
  function env(panels, base = 0x050506) {
    const es = new THREE.Scene();
    es.add(new THREE.Mesh(new THREE.BoxGeometry(40, 40, 40), new THREE.MeshBasicMaterial({ color: base, side: THREE.BackSide })));
    for (const [color, inten, x, y, z, w, h] of panels) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(inten), side: THREE.DoubleSide }));
      m.position.set(x, y, z); m.lookAt(0, 0, 0); es.add(m);
    }
    const pm = new THREE.PMREMGenerator(renderer);
    scene.environment = pm.fromScene(es, 0.03).texture;
  }
  const P = new THREE.Vector3();
  // focus = ponto (Vector3) que fica nitido
  function render(t, focusPoint, aperture = 0.02, maxblur = 0.014) {
    camera.updateMatrixWorld();
    const d = P.copy(focusPoint).applyMatrix4(camera.matrixWorldInverse).z;
    dof.uniforms.focus.value = -d;
    dof.uniforms.aperture.value = aperture;
    dof.uniforms.maxblur.value = maxblur;
    fin.uniforms.time.value = Math.round(t * 60);
    composer.render();
  }
  return { renderer, scene, camera, env, render, fin };
}

// ---------- primitivas ----------
function sh(m) { m.castShadow = true; m.receiveShadow = true; return m; }
export const phys = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.5, metalness: 0, ...o });
export const glow = (color, k = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k) });
export const box = (w, h, d, r, m, s = 4) => sh(new THREE.Mesh(new RoundedBoxGeometry(w, h, d, s, Math.min(r, Math.min(w, h, d) / 2 - 0.0005)), m));
export const ball = (r, m, a = 48, b = 32) => sh(new THREE.Mesh(new THREE.SphereGeometry(r, a, b), m));
export const cap = (r, len, m) => sh(new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 12, 28), m));
export const cyl = (rt, rb, h, m, n = 48, open = false) => sh(new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, n, 1, open), m));
export const plane = (w, h, m) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.receiveShadow = true; return p; };
export const floor = (w, d, m) => { const p = plane(w, d, m); p.rotation.x = -Math.PI / 2; return p; };
export function at(o, x, y, z) { o.position.set(x, y, z); return o; }
const UP = new THREE.Vector3(0, 1, 0);
export function limb(r, m) {
  const mesh = cyl(r, r, 1, m, 12);
  mesh.span = (a, b) => {
    const d = new THREE.Vector3().subVectors(b, a); const len = d.length();
    mesh.position.copy(a).addScaledVector(d, 0.5); mesh.scale.set(1, len, 1);
    mesh.quaternion.setFromUnitVectors(UP, d.normalize());
  };
  return mesh;
}
export function spot(scene, color, inten, pos, target, { angle = 0.5, pen = 0.4, dist = 30, shadow = true, map = 2048, decay = 1.4 } = {}) {
  const s = new THREE.SpotLight(color, inten, dist, angle, pen, decay);
  s.position.set(...pos); s.target.position.set(...target);
  if (shadow) { s.castShadow = true; s.shadow.mapSize.set(map, map); s.shadow.bias = -0.0003; s.shadow.normalBias = 0.02; s.shadow.radius = 5; s.shadow.camera.near = 0.3; s.shadow.camera.far = dist; }
  scene.add(s, s.target); return s;
}
export function point(scene, color, inten, x, y, z, dist = 8) {
  const p = new THREE.PointLight(color, inten, dist, 1.8); p.position.set(x, y, z); scene.add(p); return p;
}
// luzes distantes desfocadas (cidade, corredor): discos aditivos
export function bokeh(scene, n, { x = [-8, 8], y = [0, 6], z = [-16, -12], colors = [0xffffff], size = [0.12, 0.4], seed = 1, k = 2.2 }) {
  const g = new THREE.Group(), geo = new THREE.CircleGeometry(1, 28);
  for (let i = 0; i < n; i++) {
    const r = (j) => hash(seed * 31 + i * 7 + j);
    const c = new THREE.Color(colors[Math.floor(r(1) * colors.length)]).multiplyScalar(k * (0.35 + r(2)));
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
    m.position.set(lerp(x[0], x[1], r(3)), lerp(y[0], y[1], r(4)), lerp(z[0], z[1], r(5)));
    m.scale.setScalar(lerp(size[0], size[1], r(6)));
    g.add(m);
  }
  scene.add(g); return g;
}

// ---------- a isca-envelope ----------
function envelopeBump() {
  return canvasTex(512, 350, (ctx, w, h) => {
    ctx.fillStyle = "#808080"; ctx.fillRect(0, 0, w, h);
    ctx.lineJoin = "round"; ctx.lineCap = "round";
    const stroke = (lw, col) => {
      ctx.lineWidth = lw; ctx.strokeStyle = col;
      ctx.beginPath(); ctx.moveTo(10, 10); ctx.lineTo(256, 205); ctx.lineTo(502, 10); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(10, 340); ctx.lineTo(205, 165); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(502, 340); ctx.lineTo(307, 165); ctx.stroke();
      ctx.strokeRect(9, 9, w - 18, h - 18);
    };
    ctx.filter = "blur(2px)"; stroke(11, "#303030"); stroke(4, "#101010");
  }, false);
}
function hookGeo(m, tipM) {
  const g = new THREE.Group();
  const pts = [[0, 0.01], [0, -0.2], [0.012, -0.29], [0.07, -0.345], [0.135, -0.32], [0.16, -0.25], [0.155, -0.185]].map(([x, y]) => new THREE.Vector3(x, y, 0));
  g.add(sh(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 64, 0.0105, 12), m)));
  const tip = sh(new THREE.Mesh(new THREE.ConeGeometry(0.0105, 0.06, 12), tipM || m)); tip.position.set(0.153, -0.156, 0); tip.rotation.z = 0.06; g.add(tip);
  const barb = sh(new THREE.Mesh(new THREE.ConeGeometry(0.008, 0.05, 10), tipM || m)); barb.position.set(0.14, -0.2, 0); barb.rotation.z = Math.PI - 0.55; g.add(barb);
  const eye = sh(new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.0065, 10, 28), m)); eye.position.y = 0.03; g.add(eye);
  return g;
}
// kind: "steel" | "gold" | "paper". Origem do grupo = olhal de cima (onde a linha prende).
export function lure(kind = "steel", { line = true } = {}) {
  const g = new THREE.Group();
  const metal = kind === "gold"
    ? phys(0xffc46a, { metalness: 1, roughness: 0.1, clearcoat: 0.4, clearcoatRoughness: 0.05 })
    : phys(0xdfe4ea, { metalness: 1, roughness: 0.17 });
  let body, hookM = metal, fit = metal;
  if (kind === "paper") {
    const pt = canvasTex(512, 350, (ctx, w, h) => {
      ctx.fillStyle = "#e6dfcc"; ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 2600; i++) { ctx.fillStyle = `rgba(${90 + hash(i) * 60},${80 + hash(i + 9) * 50},60,${0.05 + hash(i + 3) * 0.07})`; ctx.fillRect(hash(i * 3) * w, hash(i * 5) * h, 1 + hash(i * 7) * 3, 1 + hash(i * 11) * 3); }
      for (let i = 0; i < 16; i++) {   // vincos
        ctx.strokeStyle = `rgba(70,60,45,${0.12 + hash(i * 17) * 0.2})`; ctx.lineWidth = 1 + hash(i) * 2.5;
        ctx.beginPath(); ctx.moveTo(hash(i * 2.1) * w, hash(i * 3.3) * h); ctx.lineTo(hash(i * 4.7) * w, hash(i * 5.9) * h); ctx.stroke();
      }
      ctx.strokeStyle = "rgba(60,50,40,.75)"; ctx.lineWidth = 4; ctx.lineJoin = "round";   // aba torta a lapis
      ctx.beginPath(); ctx.moveTo(8, 14); ctx.lineTo(236, 212); ctx.lineTo(506, 6); ctx.stroke();
      ctx.fillStyle = "rgba(110,70,40,.35)"; ctx.beginPath(); ctx.ellipse(400, 270, 60, 40, 0.4, 0, 7); ctx.fill();  // mancha
      ctx.fillStyle = "rgba(190,180,150,.9)"; ctx.fillRect(210, 150, 90, 34);  // fita adesiva
    });
    const geo = new THREE.PlaneGeometry(0.58, 0.4, 56, 40);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i);
      const r = Math.abs(fbm(x * 9 + 3, y * 9 + 7, 4) - 0.5) * 2;       // cristas de papel amassado
      p.setZ(i, (0.5 - r) * 0.07 + (fbm(x * 3, y * 3, 2) - 0.5) * 0.09);
      p.setX(i, x + (fbm(x * 5 + 11, y * 5, 2) - 0.5) * 0.035); p.setY(i, y + (fbm(x * 5, y * 5 + 19, 2) - 0.5) * 0.035);
    }
    geo.computeVertexNormals();
    body = sh(new THREE.Mesh(geo, phys(0xffffff, { map: pt, roughness: 0.96, side: THREE.DoubleSide, flatShading: false })));
    const rust = noiseTex(256, (u, v) => { const n = fbm(u * 14, v * 14, 5), s = fbm(u * 50, v * 50, 2); const k = n * 0.7 + s * 0.3; return [70 + 120 * k, 28 + 52 * k, 12 + 18 * k]; });
    hookM = phys(0xffffff, { map: rust, metalness: 0.35, roughness: 0.93, bumpMap: grainBump(40), bumpScale: 3 });
    fit = hookM;
  } else {
    const bump = envelopeBump();
    metal.bumpMap = bump; metal.bumpScale = 2.2;
    body = box(0.56, 0.38, 0.034, 0.016, metal, 5);
    fit = kind === "gold" ? phys(0xffc46a, { metalness: 1, roughness: 0.12 }) : phys(0xdfe4ea, { metalness: 1, roughness: 0.2 });
    hookM = fit;
  }
  body.position.y = -0.255; g.add(body);
  const top = sh(new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.008, 12, 32), fit)); top.position.y = -0.04; g.add(top);
  const bot = sh(new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.007, 12, 28), fit)); bot.position.y = -0.462; bot.rotation.y = Math.PI / 2; g.add(bot);
  const hk = hookGeo(hookM, kind === "paper" ? hookM : phys(0xf4f6f8, { metalness: 1, roughness: 0.08 }));
  hk.position.y = -0.515; g.add(hk);
  const out = { g, body, hook: hk, metal };
  if (line) {
    out.line = limb(0.0045, phys(0xdfe8ee, { roughness: 0.25, transparent: true, opacity: 0.55, transmission: 0 }));
    out.line.castShadow = false;
    const A = new THREE.Vector3(), B = new THREE.Vector3();
    out.hang = (ax, ay, az) => { A.copy(g.position); B.set(ax, ay, az); out.line.span(A, B); };
  }
  return out;
}

export function run(renderAt) {
  window.addEventListener("hf-seek", (e) => renderAt(e.detail.time));
  renderAt(window.__hfThreeTime || 0);
}
