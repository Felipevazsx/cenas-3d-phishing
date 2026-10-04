// Kit 3D partilhado pelas quatro telas (Three.js, render deterministico por tempo).
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
export { THREE };

export const W = 1080, H = 960;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const sm = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
export const hash = (n) => { const s = Math.sin(n * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s); };
// entrada elastica 0 -> 1 a partir de t0
export const pop = (t, t0, d = 0.55) => {
  const x = (t - t0) / d;
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  return 1 - Math.pow(2, -9 * x) * Math.cos(x * 9);
};

export function stage({ bg, fov = 32, exposure = 1.1 }) {
  const canvas = document.getElementById("c");
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.setSize(W, H, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = exposure;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(bg);
  const camera = new THREE.PerspectiveCamera(fov, W / H, 0.1, 100);
  return { renderer, scene, camera };
}

export const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0, ...o });
export const glow = (color) => new THREE.MeshBasicMaterial({ color, toneMapped: false });

function shadowed(m) { m.castShadow = true; m.receiveShadow = true; return m; }
export const box = (w, h, d, r, m) =>
  shadowed(new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 5, Math.min(r, Math.min(w, h, d) / 2 - 0.001)), m));
export const ball = (r, m) => shadowed(new THREE.Mesh(new THREE.SphereGeometry(r, 40, 28), m));
export const cap = (r, len, m) => shadowed(new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 10, 24), m));
export const cyl = (rt, rb, h, m) => shadowed(new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, 36), m));
export function at(o, x, y, z) { o.position.set(x, y, z); return o; }

// membro entre dois pontos (braco, fio): cilindro esticado + actualizacao por quadro
const UP = new THREE.Vector3(0, 1, 0);
export function limb(r, m) {
  const mesh = cyl(r, r, 1, m);
  mesh.span = (a, b) => {
    const d = new THREE.Vector3().subVectors(b, a);
    const len = d.length();
    mesh.position.copy(a).addScaledVector(d, 0.5);
    mesh.scale.set(1, len, 1);
    mesh.quaternion.setFromUnitVectors(UP, d.normalize());
  };
  return mesh;
}

export function lights(scene, { sky, ground, hemi = 1.2, sun = 0xffffff, sunI = 2.4, sunPos = [3, 6, 5] }) {
  scene.add(new THREE.HemisphereLight(sky, ground, hemi));
  const d = new THREE.DirectionalLight(sun, sunI);
  d.position.set(...sunPos);
  d.castShadow = true;
  d.shadow.mapSize.set(2048, 2048);
  Object.assign(d.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 0.5, far: 25 });
  d.shadow.bias = -0.0004;
  d.shadow.normalBias = 0.03;
  d.shadow.radius = 7;
  scene.add(d);
  return d;
}

export function point(scene, color, intensity, x, y, z, dist = 8) {
  const p = new THREE.PointLight(color, intensity, dist, 1.6);
  p.position.set(x, y, z);
  scene.add(p);
  return p;
}

// quarto: chao, parede do fundo e secretaria com o tampo em y = 0
export function room(scene, { wall, floor, desk }) {
  const f = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), mat(floor, { roughness: 0.9 }));
  f.rotation.x = -Math.PI / 2; f.position.y = -1.6; f.receiveShadow = true; scene.add(f);
  const w = new THREE.Mesh(new THREE.PlaneGeometry(30, 16), mat(wall, { roughness: 0.95 }));
  w.position.set(0, 3, -3); w.receiveShadow = true; scene.add(w);
  scene.add(at(box(5.6, 0.16, 2.0, 0.07, mat(desk, { roughness: 0.6 })), 0, -0.08, 0.1));
}

// placa com textura de canvas (ecras, cartoes); redraw() depois de desenhar
export function panel(w, h, px = 1024) {
  const cv = document.createElement("canvas");
  cv.width = px; cv.height = Math.round(px * h / w);
  const ctx = cv.getContext("2d");
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
  return { mesh, ctx, cw: cv.width, ch: cv.height, redraw: () => { tex.needsUpdate = true; } };
}

// monitor gorducho com pe; devolve o grupo e a placa do ecra
export function monitor(w, h, body = 0x2b2f3d) {
  const g = new THREE.Group();
  const m = mat(body, { roughness: 0.4 });
  g.add(at(box(w + 0.22, h + 0.22, 0.2, 0.1, m), 0, 0, -0.11));
  const scr = panel(w, h);
  scr.mesh.position.z = 0.001;
  g.add(scr.mesh);
  g.add(at(cyl(0.09, 0.12, 0.5, m), 0, -h / 2 - 0.3, -0.16));
  g.add(at(cyl(0.48, 0.52, 0.06, m), 0, -h / 2 - 0.52, -0.1));
  return { g, scr, footY: h / 2 + 0.55 };
}

export function keyboard(color = 0xe9ecf2, keys = 0xb9c0cf) {
  const g = new THREE.Group();
  g.add(at(box(1.15, 0.06, 0.42, 0.03, mat(color)), 0, 0.03, 0));
  const km = mat(keys, { roughness: 0.4 });
  for (let r = 0; r < 3; r++) for (let c = 0; c < 9; c++)
    g.add(at(box(0.095, 0.03, 0.095, 0.012, km), -0.48 + c * 0.12, 0.07, -0.12 + r * 0.12));
  return g;
}

// olho grande: branco + pupila que olha para (lx, ly) em -1..1
export function eye(r, iris = 0x2b2118) {
  const g = new THREE.Group();
  g.add(ball(r, mat(0xffffff, { roughness: 0.25 })));
  const p = ball(r * 0.5, mat(iris, { roughness: 0.3 }));
  const hl = new THREE.Mesh(new THREE.SphereGeometry(r * 0.14, 12, 10), glow(0xffffff));
  g.add(p, hl);
  g.look = (lx, ly) => {
    p.position.set(lx * r * 0.42, ly * r * 0.42, r * 0.62);
    hl.position.set(lx * r * 0.42 + r * 0.16, ly * r * 0.42 + r * 0.2, r * 1.02);
  };
  g.look(0, 0);
  return g;
}

export function rrect(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.closePath();
}

// texto a ser "digitado": desenha os primeiros n caracteres com quebra de linha;
// palavras em `bad` levam sublinhado ondulado vermelho quando ficam completas
export function typed(ctx, text, n, x, y, maxW, lh, bad = []) {
  let cx = x, cy = y, used = 0, errors = 0;
  const sp = ctx.measureText(" ").width;
  for (const word of text.split(" ")) {
    if (word === "\n") { cx = x; cy += lh; continue; }
    const ww = ctx.measureText(word).width;
    if (cx + ww > x + maxW) { cx = x; cy += lh; }
    const show = clamp(n - used, 0, word.length);
    if (show <= 0) break;
    ctx.fillText(word.slice(0, show), cx, cy);
    if (show === word.length && bad.includes(word)) {
      errors++;
      ctx.save();
      ctx.strokeStyle = "#ff3b4e"; ctx.lineWidth = 5; ctx.beginPath();
      for (let i = 0; i <= ww; i += 6) ctx.lineTo(cx + i, cy + 12 + (Math.round(i / 6) % 2 ? 5 : -1));
      ctx.stroke(); ctx.restore();
    }
    used += word.length + 1;
    cx += ww + sp;
  }
  return { x: cx, y: cy, errors, done: n >= text.length };
}

export function run(renderAt) {
  window.addEventListener("hf-seek", (e) => renderAt(e.detail.time));
  renderAt(window.__hfThreeTime || 0);
}
