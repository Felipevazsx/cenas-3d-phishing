// tela-1: hacker trapalhao a suar num quarto escuro, a escrever um e-mail cheio de erros
import { THREE, stage, mat, glow, box, ball, cap, cyl, at, limb, lights, point, room, monitor, keyboard, eye, rrect, typed, pop, sm, hash, run } from "./lib.js";

const { renderer, scene, camera } = stage({ bg: 0x0c0a1c, exposure: 1.25 });
room(scene, { wall: 0x1a1538, floor: 0x0b0918, desk: 0x4a3566 });
lights(scene, { sky: 0x4a3fa8, ground: 0x120c22, hemi: 0.9, sun: 0xb18cff, sunI: 0.9, sunPos: [-4, 5, 4] });
point(scene, 0x45ff8a, 16, 0.5, 1.2, 0.9, 7);     // brilho verde do monitor
point(scene, 0xff3fa4, 14, -2.6, 2.4, -1.4, 8);   // contraluz magenta
point(scene, 0x4f7bff, 6, 2.4, 2.6, 2.0, 8);

// monitor a direita, virado para a camara
const mon = monitor(2.0, 1.4, 0x1c1d2b);
at(mon.g, 0.98, mon.footY, -0.35); mon.g.rotation.y = -0.22;
scene.add(mon.g);

const TEXT = "Asunto: URJENTE!! \n \n Prezado cliente, sua conta sera bloqeada. Clique aki para atualisar seus dado imediatamente.";
const BAD = ["Asunto:", "URJENTE!!", "bloqeada.", "aki", "atualisar", "dado"];
function screen(t) {
  const { ctx, cw, ch } = mon.scr;
  ctx.fillStyle = "#0d1512"; ctx.fillRect(0, 0, cw, ch);
  ctx.fillStyle = "#16241d"; ctx.fillRect(0, 0, cw, 74);
  ["#ff5f57", "#febc2e", "#28c840"].forEach((c, i) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(40 + i * 38, 37, 12, 0, 7); ctx.fill(); });
  ctx.fillStyle = "#6fd29a"; ctx.font = "600 34px Consolas, monospace"; ctx.fillText("golpe_final_v7.txt", 170, 49);
  ctx.fillStyle = "#b9ffd6"; ctx.font = "600 58px Consolas, monospace";
  const loop = t % 10.8;
  const r = typed(ctx, TEXT, Math.floor(Math.max(0, loop - 0.3) * 15), 48, 170, cw - 96, 82, BAD);
  if (Math.floor(t * 3) % 2 === 0) ctx.fillRect(r.x, r.y - 48, 26, 58);
  // contador de erros
  const k = r.errors ? 1 : 0;
  if (k) {
    const bump = 1 + 0.12 * Math.max(0, Math.sin(t * 9));
    ctx.save(); ctx.translate(48, ch - 118); ctx.scale(bump, bump);
    ctx.fillStyle = "#ff3b4e"; rrect(ctx, 0, 0, 640, 84, 14); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.font = "800 46px 'Segoe UI', Arial"; ctx.fillText("erros de português: " + r.errors, 26, 58);
    ctx.restore();
  }
  mon.scr.redraw();
}

// --- hacker -----------------------------------------------------------
const H = new THREE.Group(); at(H, -0.85, 0, -0.75); scene.add(H);
const hoodie = mat(0x5a48d8, { roughness: 0.8 });
const skin = mat(0xf2b48a, { roughness: 0.6 });
const torso = cap(0.52, 0.5, hoodie); torso.scale.z = 0.8; at(torso, 0, 0.42, 0); H.add(torso);
const head = new THREE.Group(); at(head, 0, 1.42, 0.05); H.add(head);
const hood = ball(0.64, hoodie); at(hood, 0, 0.06, -0.16); head.add(hood);
const face = ball(0.5, skin); face.scale.set(1, 0.96, 0.95); head.add(face);
head.add(at(ball(0.09, skin), 0, -0.08, 0.5));                                   // nariz
const eL = eye(0.16), eR = eye(0.16);
at(eL, -0.2, 0.1, 0.4); at(eR, 0.2, 0.1, 0.4); head.add(eL, eR);
const brow = mat(0x2a1c14);
const bL = box(0.26, 0.055, 0.06, 0.02, brow), bR = box(0.26, 0.055, 0.06, 0.02, brow);
at(bL, -0.2, 0.33, 0.44); at(bR, 0.2, 0.33, 0.44); head.add(bL, bR);
const mouth = ball(0.1, mat(0x4a1a22, { roughness: 0.4 })); at(mouth, 0, -0.25, 0.43); head.add(mouth);
const teeth = box(0.2, 0.05, 0.04, 0.015, mat(0xffffff)); at(teeth, 0, -0.23, 0.5); head.add(teeth);
// cordoes do capuz
H.add(at(cyl(0.02, 0.02, 0.3, mat(0xffffff)), -0.12, 0.72, 0.4), at(cyl(0.02, 0.02, 0.36, mat(0xffffff)), 0.12, 0.69, 0.4));

const armL = limb(0.13, hoodie), armR = limb(0.13, hoodie);
const handL = ball(0.15, skin), handR = ball(0.15, skin);
scene.add(armL, armR, handL, handR);
const kb = keyboard(0x2a2440, 0x8a7cff); at(kb, -0.85, 0, 0.42); scene.add(kb);

// lata de energetico e papeis amarrotados
scene.add(at(cyl(0.11, 0.11, 0.36, mat(0x33e07a, { metalness: 0.5, roughness: 0.3 })), -2.0, 0.18, 0.35));
const can2 = cyl(0.11, 0.11, 0.36, mat(0x33e07a, { metalness: 0.5, roughness: 0.3 })); can2.rotation.z = 1.57; at(can2, -1.75, 0.11, 0.7); scene.add(can2);
[[0.25, 0.7, 0.1], [0.05, 0.85, 0.08], [2.2, 0.6, 0.09]].forEach(([x, z, r]) => scene.add(at(ball(r, mat(0xe8e2d0, { roughness: 1, flatShading: true })), x, r, z)));

// gotas de suor
const sweatM = new THREE.MeshStandardMaterial({ color: 0x8fd8ff, roughness: 0.1, emissive: 0x2a6fa8, emissiveIntensity: 0.6 });
const drops = Array.from({ length: 9 }, () => { const d = ball(0.055, sweatM); d.scale.y = 1.5; scene.add(d); return d; });

const v = (x, y, z) => new THREE.Vector3(x, y, z);
function renderAt(t) {
  screen(t);
  const panic = 0.6 + 0.4 * sm((t % 10.8) / 6);          // fica mais nervoso a cada erro
  const jit = Math.sin(t * 31) * 0.012 * panic;
  H.position.set(-0.85 + jit, Math.abs(Math.sin(t * 6.5)) * 0.03 * panic, -0.75);
  head.rotation.set(0.05 + Math.sin(t * 2.2) * 0.05, 0.38 + Math.sin(t * 1.3) * 0.22, Math.sin(t * 3.1) * 0.06);
  const dart = Math.sin(Math.floor(t * 3.5) * 2.4);       // olhar aos saltos
  eL.look(0.25 + dart * 0.45, -0.1); eR.look(0.25 + dart * 0.45, -0.1);
  const blink = (t % 2.3) < 0.1 ? 0.15 : 1;
  eL.scale.set(1, blink, 1); eR.scale.set(1, blink, 1);
  bL.rotation.z = -0.45 - Math.sin(t * 4) * 0.08; bR.rotation.z = 0.45 + Math.sin(t * 4) * 0.08;
  bL.position.y = bR.position.y = 0.34 + Math.sin(t * 4) * 0.015;
  mouth.scale.set(1.5 + Math.sin(t * 9) * 0.25, 0.75, 0.45);

  // maos a martelar o teclado, desencontradas
  const hl = v(-1.12 + Math.sin(t * 5.3) * 0.16, 0.2 + Math.abs(Math.sin(t * 17)) * 0.2, 0.42);
  const hr = v(-0.58 + Math.sin(t * 4.1 + 1) * 0.16, 0.2 + Math.abs(Math.sin(t * 17 + 1.6)) * 0.2, 0.42);
  handL.position.copy(hl); handR.position.copy(hr);
  armL.span(v(H.position.x - 0.5, H.position.y + 0.82, -0.72), hl);
  armR.span(v(H.position.x + 0.5, H.position.y + 0.82, -0.72), hr);

  drops.forEach((d, i) => {
    const p = (t * 0.9 + hash(i) * 3) % 1;
    const side = i % 2 ? 1 : -1, sp = 0.5 + hash(i + 20) * 0.6;
    d.position.set(H.position.x + side * (0.3 + p * sp), 1.95 + p * 0.9 - p * p * 1.9 + hash(i + 7) * 0.15, -0.5 + hash(i + 3) * 0.5);
    d.scale.setScalar(Math.max(0.001, Math.sin(p * Math.PI) * 1.25)); d.scale.y *= 1.5;
  });

  const z = sm(t / 10.8);
  camera.position.set(-0.1 + Math.sin(t * 0.45) * 0.3, 1.6, 6.9 - 0.6 * z);
  camera.lookAt(0.02, 1.2, 0);
  renderer.render(scene, camera);
}
run(renderAt);
