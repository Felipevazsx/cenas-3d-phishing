// tela-1: quarto escuro e baguncado; a isca tosca de papel gira torta, bate na luminaria e quase cai
import { THREE, stage, phys, glow, box, ball, cyl, plane, floor, at, limb, spot, point, lure, canvasTex, woodTex, grainBump,
         fbm, seg, sm, lerp, ring, hash, run } from "./lib.js";

const { scene, camera, env, render } = stage({ fov: 31, exposure: 1.0, bg: 0x030201, bloom: [0.3, 0.5, 0.86], grain: 0.085, vig: 0.8, tint: [1.05, 1.0, 0.88] });
env([[0xffb640, 5, -3, 6, 1, 3, 3], [0x6a5a40, 0.5, 8, 2, 6, 8, 5]], 0x020201);

// mesa velha
const wood = woodTex([46, 30, 18], [104, 72, 44]); wood.repeat.set(2.5, 2);
scene.add(floor(14, 9, phys(0xffffff, { map: wood, roughness: 0.78, bumpMap: grainBump(34), bumpScale: 2 })));
// parede do fundo com papeis pregados
scene.add(at(plane(18, 9, phys(0x2a231b, { roughness: 0.95, bumpMap: grainBump(20), bumpScale: 1.5 })), 0, 4, -3.6));

// papeis com rabiscos ilegiveis
const scribble = (seed) => canvasTex(360, 512, (ctx, w, h) => {
  ctx.fillStyle = ["#e9e2cf", "#ddd6c2", "#efe9da", "#e2d6b4"][seed % 4]; ctx.fillRect(0, 0, w, h);
  const ink = ["rgba(28,30,60,.85)", "rgba(20,20,20,.8)", "rgba(120,20,20,.8)"][seed % 3];
  ctx.strokeStyle = ink; ctx.lineCap = "round";
  for (let r = 0; r < 15; r++) {
    const y0 = 40 + r * 30 + hash(seed + r) * 8; let x = 26 + hash(seed * 3 + r) * 30;
    const end = w - 30 - hash(seed * 5 + r) * 150;
    ctx.lineWidth = 1.6 + hash(seed + r * 7) * 1.4; ctx.beginPath(); ctx.moveTo(x, y0);
    let i = 0;
    while (x < end) {
      const dx = 4 + hash(seed * 11 + r * 13 + i) * 9; i++;
      ctx.quadraticCurveTo(x + dx * 0.5, y0 + (hash(seed + r * 17 + i * 3) - 0.5) * 26, x + dx, y0 + (hash(seed * 2 + r + i * 5) - 0.5) * 7);
      x += dx; if (hash(seed + r * 3 + i * 7) < 0.12) { x += 12; ctx.moveTo(x, y0); }
    }
    ctx.stroke();
  }
  for (let k = 0; k < 3; k++) {             // riscos de quem errou e riscou por cima
    ctx.lineWidth = 3; ctx.beginPath(); const yy = 60 + hash(seed * 7 + k) * 380; ctx.moveTo(30, yy);
    for (let x = 30; x < 250; x += 14) ctx.lineTo(x, yy + (hash(seed + x + k) - 0.5) * 16); ctx.stroke();
  }
  if (seed % 2) { ctx.strokeStyle = "rgba(110,70,30,.35)"; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(230 + (seed % 5) * 12, 330, 56, 0, 7); ctx.stroke(); }
});
const texs = [0, 1, 2, 3, 4, 5].map((i) => scribble(i * 13 + 2));
for (let i = 0; i < 30; i++) {
  const p = plane(0.95, 1.35, phys(0xffffff, { map: texs[i % 6], roughness: 0.92, side: THREE.DoubleSide }));
  p.rotation.set(-Math.PI / 2 + (hash(i * 3) - 0.5) * 0.05, 0, hash(i * 5) * 6.28);
  p.position.set((hash(i * 7) - 0.5) * 6.4, 0.004 + i * 0.0035, (hash(i * 11) - 0.45) * 3.6);
  p.castShadow = true; scene.add(p);
}
for (let i = 0; i < 5; i++) {
  const p = plane(1.0, 1.4, phys(0xbfb8a6, { map: texs[(i + 2) % 6], roughness: 0.95 }));
  p.position.set(-3.6 + i * 1.7 + hash(i) * 0.4, 2.1 + hash(i * 3) * 1.4, -3.58); p.rotation.z = (hash(i * 9) - 0.5) * 0.5; scene.add(p);
}
// bolas de papel amassado
const paperM = phys(0xe4dcc8, { roughness: 0.95, flatShading: true });
[[1.5, 0.6, 0.2], [-0.5, 1.3, 0.16], [2.4, -0.6, 0.24], [-2.2, 0.5, 0.2], [0.5, -1.2, 0.18], [1.05, 1.15, 0.13]].forEach(([x, z, r], i) => {
  const g = new THREE.IcosahedronGeometry(r, 4), p = g.attributes.position;
  for (let j = 0; j < p.count; j++) {
    const k = 0.72 + 0.5 * fbm(p.getX(j) * 9 + i * 5, p.getY(j) * 9 + p.getZ(j) * 7, 3);
    p.setXYZ(j, p.getX(j) * k, p.getY(j) * k, p.getZ(j) * k);
  }
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, paperM); m.castShadow = m.receiveShadow = true; m.position.set(x, r * 0.8, z); m.rotation.set(i, i * 2, i * 3); scene.add(m);
});
// tralha: caneca, livros, caixa
scene.add(at(cyl(0.26, 0.22, 0.52, phys(0x5a1f18, { roughness: 0.35, clearcoat: 0.6 })), -2.6, 0.26, -1.2));
[[2.9, -1.6, 0.4, 0x23303a], [3.0, -1.55, -0.2, 0x4a2a22], [2.85, -1.7, 0.15, 0x2c2a20]].forEach(([x, z, r, c], i) => {
  const b = at(box(1.5, 0.22, 1.05, 0.02, phys(c, { roughness: 0.8 })), x, 0.11 + i * 0.22, z); b.rotation.y = r; scene.add(b);
});
scene.add(at(box(1.6, 1.2, 1.2, 0.03, phys(0x6b5132, { roughness: 0.9 })), -3.6, 0.6, -2.2));

// luminaria de mesa
const enamel = phys(0x1c2a22, { roughness: 0.3, metalness: 0.5, clearcoat: 0.8, side: THREE.DoubleSide });
const steel = phys(0x8a8d90, { metalness: 1, roughness: 0.4 });
scene.add(at(cyl(0.42, 0.46, 0.07, enamel), -1.5, 0.035, -0.7));
const J0 = new THREE.Vector3(-1.5, 0.07, -0.7), J1 = new THREE.Vector3(-1.75, 1.35, -0.7), J2 = new THREE.Vector3(-0.72, 2.02, -0.55);
const a1 = limb(0.03, steel), a2 = limb(0.03, steel); a1.span(J0, J1); a2.span(J1, J2); scene.add(a1, a2, at(ball(0.06, steel), J1.x, J1.y, J1.z));
const head = new THREE.Group(); head.position.copy(J2); scene.add(head);
head.add(at(cyl(0.11, 0.44, 0.5, enamel, 48, true), 0, -0.25, 0), at(cyl(0.11, 0.11, 0.14, enamel), 0, 0.05, 0));
const bulbM = glow(0xffd070, 9); head.add(at(ball(0.11, bulbM), 0, -0.2, 0)); head.children[2].castShadow = false;
const key = spot(scene, 0xffc24e, 150, [0, 0, 0], [0, 0, 0], { angle: 0.74, pen: 0.1, dist: 14, decay: 1.5 });
head.add(key, key.target); key.position.set(0, -0.22, 0); key.target.position.set(0, -4, 0);
point(scene, 0xffb040, 2.2, -0.6, 2.3, -0.4, 9);
scene.add(new THREE.HemisphereLight(0x2a2418, 0x050403, 0.35));

// a isca tosca
const L = lure("paper"); scene.add(L.g, L.line);
const T_HIT = 4.25, T_DROP = 6.55;
const foc = new THREE.Vector3(), look = new THREE.Vector3();
const n1 = (t, s) => Math.sin(t * 1.31 + s) * 0.5 + Math.sin(t * 2.77 + s * 2) * 0.3 + Math.sin(t * 6.1 + s * 3) * 0.2;

function renderAt(t) {
  const a = seg(t, 0.2, T_HIT);
  const after = Math.max(0, t - T_HIT), late = Math.max(0, t - T_DROP);
  let x = lerp(2.9, 0.47, a * a * 0.6 + a * 0.4) + Math.sin(t * 3.3) * 0.1 * (1 - a);
  if (t > T_HIT) x = 0.47 + 0.62 * (1 - Math.exp(-after * 2.4)) + ring(t, T_HIT, 6.2, 1.1) * 0.13;
  let y = 2.0 - 0.22 * a + Math.sin(t * 2.9) * 0.1 * (1 - a * 0.6) + Math.abs(Math.sin(t * 5.3)) * 0.05;
  if (t > T_DROP) y -= 0.62 * (1 - Math.exp(-late * 10) * Math.cos(late * 15)) - ring(t, T_DROP, 6, 1.3) * 0.05;
  L.g.position.set(x, y, 0.35 + Math.sin(t * 1.7) * 0.08);
  const calm = 1 - 0.55 * seg(t, T_DROP + 0.8, 9.5);
  L.g.rotation.set(
    Math.sin(t * 2.9) * 0.3 * calm + ring(t, T_DROP, 9, 1.4) * 0.5,
    t * 3.6 * (1 - 0.6 * seg(t, T_HIT, T_HIT + 0.4)) + Math.sin(t * 5.1) * 0.5 + ring(t, T_HIT, 5, 0.8) * 2.2,
    Math.sin(t * 3.7) * 0.42 * (1 - 0.5 * a) * calm - ring(t, T_HIT, 7.5, 0.9) * 0.85 + ring(t, T_DROP, 8.5, 1.0) * 0.6 + seg(t, T_DROP, T_DROP + 0.3) * 0.28);
  L.hang(x * 0.6 + 0.9, 14, -0.2);

  head.rotation.set(ring(t, T_HIT, 13, 1.7) * 0.07, 0, -0.62 + ring(t, T_HIT, 11, 1.5) * 0.2);   // a cupula abana com a pancada
  const flick = 1 - 0.5 * Math.max(0, ring(t, T_HIT, 31, 3.5));
  key.intensity = 150 * flick; bulbM.color.setRGB(9 * flick, 7.2 * flick, 3.6 * flick);

  // camera na mao: persegue a isca com atraso e treme
  const jolt = 1 + 2.4 * Math.exp(-after * 4) * (t > T_HIT) + 2.0 * Math.exp(-late * 4) * (t > T_DROP);
  const s = 0.028 * jolt, z = sm(t / 9.7);
  camera.position.set(1.55 - 0.5 * z + n1(t, 1) * s * 2, 1.72 + n1(t, 4) * s * 1.6, lerp(4.5, 3.7, z) + n1(t, 7) * s);
  look.set(lerp(1.3, x * 0.75 + 0.15, 0.75) + n1(t * 1.3, 2) * s, lerp(1.55, y - 0.3, 0.6) + n1(t * 1.3, 5) * s, 0.2);
  camera.lookAt(look);
  camera.rotation.z += n1(t, 9) * 0.012 * jolt;
  foc.set(x, y - 0.26, 0.35);
  render(t, foc, 0.03, 0.015);
}
run(renderAt);
