// tela-2: robo de fato elegante a digitar, sereno, um e-mail impecavel num escritorio
import { THREE, stage, mat, glow, box, ball, cap, cyl, at, limb, lights, point, room, monitor, keyboard, rrect, typed, pop, sm, clamp, run } from "./lib.js";

const { renderer, scene, camera } = stage({ bg: 0xbfdcf2, exposure: 1.05 });
room(scene, { wall: 0xe9d9c4, floor: 0xb99a7a, desk: 0xf2f0ea });
lights(scene, { sky: 0xffffff, ground: 0xcbb59a, hemi: 1.5, sun: 0xfff1d8, sunI: 2.6, sunPos: [-4, 6, 5] });
point(scene, 0x7fd0ff, 5, 0.6, 1.3, 1.2, 6);

// janela com ceu e predios, e um quadro na parede
const win = new THREE.Group(); at(win, -2.1, 2.3, -2.95); scene.add(win);
win.add(new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.4), glow(0x9fd4ff)));
[[-0.8, 0.9], [-0.25, 1.4], [0.35, 0.7], [0.85, 1.15]].forEach(([x, h]) => {
  const b = new THREE.Mesh(new THREE.PlaneGeometry(0.45, h), glow(0x6fa3d8)); b.position.set(x, -1.2 + h / 2, 0.01); win.add(b);
});
const frame = mat(0xffffff);
win.add(at(box(2.8, 0.1, 0.1, 0.03, frame), 0, 1.2, 0.05), at(box(2.8, 0.1, 0.1, 0.03, frame), 0, -1.2, 0.05),
  at(box(0.1, 2.5, 0.1, 0.03, frame), -1.3, 0, 0.05), at(box(0.1, 2.5, 0.1, 0.03, frame), 1.3, 0, 0.05), at(box(0.07, 2.4, 0.08, 0.02, frame), 0, 0, 0.05));
scene.add(at(box(1.1, 0.8, 0.06, 0.03, mat(0x2f4fd8)), 2.2, 2.9, -2.95));

// vaso alto
scene.add(at(cyl(0.24, 0.18, 0.4, mat(0xff7a59)), 2.25, 0.2, -0.2));
const leaf = mat(0x35b36a);
[[0, 0.7, 0.3], [-0.22, 0.52, 0.22], [0.22, 0.55, 0.22], [0, 1.02, 0.2]].forEach(([x, y, r]) => scene.add(at(ball(r, leaf), 2.25 + x, y, -0.2)));
scene.add(at(cyl(0.14, 0.12, 0.26, mat(0xffffff)), -2.05, 0.13, 0.5));          // chavena

// monitor
const mon = monitor(2.0, 1.4, 0xdfe3ea);
at(mon.g, 0.98, mon.footY, -0.35); mon.g.rotation.y = -0.22;
scene.add(mon.g);

const BODY = "Oi, tudo bem? \n \n Estou entrando em reunião com o conselho e preciso que você libere o pagamento ainda hoje. \n \n Obrigada, Marina";
function screen(t) {
  const { ctx, cw, ch } = mon.scr;
  ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, cw, ch);
  ctx.fillStyle = "#f0f3f9"; ctx.fillRect(0, 0, cw, 176);
  ctx.fillStyle = "#2f4fd8"; ctx.beginPath(); ctx.arc(70, 88, 40, 0, 7); ctx.fill();
  ctx.fillStyle = "#fff"; ctx.font = "800 42px 'Segoe UI', Arial"; ctx.fillText("MC", 37, 103);
  ctx.fillStyle = "#12172a"; ctx.font = "700 42px 'Segoe UI', Arial"; ctx.fillText("Marina Couto · Diretora Financeira", 134, 76);
  ctx.fillStyle = "#566078"; ctx.font = "500 36px 'Segoe UI', Arial"; ctx.fillText("Assunto: Pagamento do fornecedor", 134, 130);
  ctx.fillStyle = "#1b2233"; ctx.font = "500 46px 'Segoe UI', Arial";
  const r = typed(ctx, BODY, Math.floor(Math.max(0, t - 0.4) * 22), 48, 250, cw - 96, 62);
  if (!r.done && Math.floor(t * 3) % 2 === 0) { ctx.fillStyle = "#2f4fd8"; ctx.fillRect(r.x, r.y - 40, 5, 50); }
  // selos: 0 erros + barra "tom da diretoria"
  const tEnd = 0.4 + BODY.length / 22;
  const a = pop(t, tEnd + 0.15), b = pop(t, tEnd + 0.6);
  if (a > 0) {
    ctx.save(); ctx.translate(48 + 150, ch - 70); ctx.scale(a, a); ctx.translate(-150, -38);
    ctx.fillStyle = "#19b866"; rrect(ctx, 0, 0, 300, 76, 38); ctx.fill();
    ctx.strokeStyle = "#fff"; ctx.lineWidth = 8; ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.beginPath(); ctx.moveTo(30, 40); ctx.lineTo(46, 54); ctx.lineTo(72, 24); ctx.stroke();
    ctx.fillStyle = "#fff"; ctx.font = "800 40px 'Segoe UI', Arial"; ctx.fillText("0 erros", 96, 52);
    ctx.restore();
  }
  if (b > 0) {
    const f = sm((t - tEnd - 0.6) / 1.4) * 0.98;
    ctx.save(); ctx.translate(380, ch - 108); ctx.globalAlpha = clamp(b);
    ctx.fillStyle = "#12172a"; ctx.font = "700 34px 'Segoe UI', Arial"; ctx.fillText("tom da diretoria: " + Math.round(f * 100) + "%", 0, 30);
    ctx.fillStyle = "#e3e8f2"; rrect(ctx, 0, 46, 590, 26, 13); ctx.fill();
    ctx.fillStyle = "#2f4fd8"; rrect(ctx, 0, 46, Math.max(26, 590 * f), 26, 13); ctx.fill();
    ctx.restore();
  }
  mon.scr.redraw();
}

// --- robo -------------------------------------------------------------
const R = new THREE.Group(); at(R, -0.85, 0, -0.75); scene.add(R);
const suit = mat(0x1d2a52, { roughness: 0.75 });
const metal = mat(0xe6ebf2, { roughness: 0.25, metalness: 0.35 });
const cyan = glow(0x5ff2ff);
const torso = box(1.12, 1.0, 0.62, 0.22, suit); at(torso, 0, 0.42, 0); R.add(torso);
// camisa, gravata e lapelas
const shirt = box(0.36, 0.5, 0.05, 0.02, mat(0xffffff)); at(shirt, 0, 0.66, 0.3); R.add(shirt);
const tieM = mat(0xe0343f, { roughness: 0.5 });
const knot = box(0.13, 0.13, 0.06, 0.02, tieM); knot.rotation.z = 0.785; at(knot, 0, 0.8, 0.335); R.add(knot);
R.add(at(box(0.13, 0.4, 0.05, 0.03, tieM), 0, 0.55, 0.335));
const lapM = mat(0x2b3d75, { roughness: 0.7 });
const lapL = box(0.2, 0.56, 0.05, 0.02, lapM), lapR = box(0.2, 0.56, 0.05, 0.02, lapM);
at(lapL, -0.2, 0.66, 0.325); lapL.rotation.z = -0.3; at(lapR, 0.2, 0.66, 0.325); lapR.rotation.z = 0.3; R.add(lapL, lapR);
R.add(at(box(0.16, 0.05, 0.03, 0.01, mat(0xffffff)), 0.34, 0.6, 0.315));         // lenco de bolso
R.add(at(cyl(0.12, 0.14, 0.16, metal), 0, 0.98, 0));                             // pescoco
const head = new THREE.Group(); at(head, 0, 1.45, 0.02); R.add(head);
head.add(box(0.98, 0.8, 0.74, 0.26, metal));
head.add(at(box(0.78, 0.4, 0.1, 0.05, mat(0x10141f, { roughness: 0.15 })), 0, 0.04, 0.34));
const eL = new THREE.Mesh(new THREE.SphereGeometry(0.1, 24, 16), cyan), eR = eL.clone();
at(eL, -0.19, 0.06, 0.39); at(eR, 0.19, 0.06, 0.39); head.add(eL, eR);
const smile = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.017, 8, 24, Math.PI), cyan);
smile.rotation.z = Math.PI; at(smile, 0, -0.24, 0.375); head.add(smile);
head.add(at(cyl(0.11, 0.11, 0.12, metal), -0.52, 0, 0).rotateZ(1.57), at(cyl(0.11, 0.11, 0.12, metal), 0.52, 0, 0).rotateZ(1.57));
head.add(at(cyl(0.02, 0.02, 0.3, metal), 0, 0.54, 0));
const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.075, 20, 14), glow(0xffc24a)); at(bulb, 0, 0.72, 0); head.add(bulb);

const armL = limb(0.14, suit), armR = limb(0.14, suit);
const handL = ball(0.14, metal), handR = ball(0.14, metal);
scene.add(armL, armR, handL, handR);
const kb = keyboard(); at(kb, -0.85, 0, 0.42); scene.add(kb);

const v = (x, y, z) => new THREE.Vector3(x, y, z);
function renderAt(t) {
  screen(t);
  R.position.y = Math.sin(t * 1.6) * 0.012;
  head.rotation.set(0.03, 0.34 + Math.sin(t * 0.8) * 0.1, Math.sin(t * 0.9) * 0.035);
  const blink = (t % 3.1) < 0.12 ? 0.12 : 1;
  eL.scale.set(1, blink, 0.5); eR.scale.set(1, blink, 0.5);
  bulb.scale.setScalar(1 + 0.25 * Math.max(0, Math.sin(t * 5)));

  // digitacao calma e regular
  const hl = v(-1.1 + Math.sin(t * 2.1) * 0.12, 0.2 + Math.abs(Math.sin(t * 9)) * 0.09, 0.42);
  const hr = v(-0.6 + Math.sin(t * 2.1 + 2) * 0.12, 0.2 + Math.abs(Math.sin(t * 9 + 1.57)) * 0.09, 0.42);
  handL.position.copy(hl); handR.position.copy(hr);
  armL.span(v(-0.85 - 0.6, 0.78, -0.72), hl);
  armR.span(v(-0.85 + 0.6, 0.78, -0.72), hr);

  const z = sm(t / 11.3);
  camera.position.set(0.1 + Math.sin(t * 0.4) * 0.3, 1.6, 6.9 - 0.6 * z);
  camera.lookAt(0.02, 1.2, 0);
  renderer.render(scene, camera);
}
run(renderAt);
