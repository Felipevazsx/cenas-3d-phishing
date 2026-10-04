// tela-0: notificacao de e-mail urgente a saltar do ecra
import { THREE, stage, mat, glow, box, ball, cyl, at, lights, point, room, panel, monitor, keyboard, rrect, pop, sm, run } from "./lib.js";

const { renderer, scene, camera } = stage({ bg: 0x1d2752 });
room(scene, { wall: 0x2c3a7a, floor: 0x161d3d, desk: 0xd08b52 });
lights(scene, { sky: 0x9fb6ff, ground: 0x3a2a55, hemi: 1.3, sun: 0xfff0dc, sunI: 2.2, sunPos: [-3, 6, 6] });
const alarm = point(scene, 0xff3040, 0, 0, 1.6, 1.6, 9);
point(scene, 0x6fa8ff, 6, 0, 1.3, 1.2, 6);

// monitor com a caixa de entrada
const mon = monitor(2.6, 1.6);
at(mon.g, 0, mon.footY, -0.55);
scene.add(mon.g);
{
  const { ctx, cw, ch } = mon.scr;
  ctx.fillStyle = "#eef2f9"; ctx.fillRect(0, 0, cw, ch);
  ctx.fillStyle = "#2f4fd8"; ctx.fillRect(0, 0, cw, 70);
  ctx.fillStyle = "#fff"; ctx.font = "700 34px 'Segoe UI', Arial"; ctx.fillText("Caixa de entrada", 28, 47);
  ctx.fillStyle = "#dfe6f3"; ctx.fillRect(0, 70, 210, ch);
  for (let i = 0; i < 6; i++) {
    const y = 96 + i * 88;
    ctx.fillStyle = "#fff"; rrect(ctx, 232, y, cw - 256, 72, 12); ctx.fill();
    ctx.fillStyle = "#c3cde0"; ctx.beginPath(); ctx.arc(272, y + 36, 20, 0, 7); ctx.fill();
    ctx.fillStyle = "#b4bfd4"; rrect(ctx, 310, y + 16, 240 + (i * 53) % 160, 14, 7); ctx.fill();
    ctx.fillStyle = "#d3dbe9"; rrect(ctx, 310, y + 42, 420 + (i * 97) % 200, 12, 6); ctx.fill();
    ctx.fillStyle = "#b4bfd4"; rrect(ctx, 40, y + 18, 130, 16, 8); ctx.fill();
  }
  mon.scr.redraw();
}

const kb = keyboard(); at(kb, 0, 0, 0.55); scene.add(kb);
scene.add(at(cyl(0.16, 0.14, 0.34, mat(0xff7a59)), 1.55, 0.17, 0.5));           // caneca
scene.add(at(cyl(0.2, 0.15, 0.3, mat(0xf4efe6)), -1.65, 0.15, 0.2));            // vaso
const leaf = mat(0x3fbf6b);
[[0, 0.55, 0, 0.26], [-0.2, 0.42, 0.05, 0.2], [0.2, 0.44, -0.04, 0.2], [0.05, 0.78, 0, 0.17]].forEach(([x, y, z, r]) =>
  scene.add(at(ball(r, leaf), -1.65 + x, y, 0.2 + z)));

// cartao da notificacao
const card = new THREE.Group();
card.add(box(2.36, 1.06, 0.1, 0.09, mat(0xffffff, { roughness: 0.35 })));
const cp = panel(2.2, 0.9);
cp.mesh.position.z = 0.052; card.add(cp.mesh);
{
  const { ctx, cw, ch } = cp;
  ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, cw, ch);
  ctx.fillStyle = "#ff3040"; rrect(ctx, 0, 0, 22, ch, 0); ctx.fill();
  // envelope
  ctx.fillStyle = "#ff3040"; rrect(ctx, 60, 70, 150, 104, 16); ctx.fill();
  ctx.strokeStyle = "#fff"; ctx.lineWidth = 9; ctx.lineJoin = "round";
  ctx.beginPath(); ctx.moveTo(74, 86); ctx.lineTo(135, 132); ctx.lineTo(196, 86); ctx.stroke();
  ctx.fillStyle = "#7a8296"; ctx.font = "600 40px 'Segoe UI', Arial"; ctx.fillText("NOVO E-MAIL  ·  agora", 244, 96);
  ctx.fillStyle = "#12172a"; ctx.font = "800 84px 'Segoe UI', Arial"; ctx.fillText("URGENTE!", 244, 186);
  ctx.fillStyle = "#12172a"; ctx.font = "700 50px 'Segoe UI', Arial"; ctx.fillText("De: Diretoria", 60, 280);
  ctx.fillStyle = "#4a5266"; ctx.font = "500 46px 'Segoe UI', Arial"; ctx.fillText("Preciso disso para AGORA.", 60, 350);
  cp.redraw();
}
scene.add(card);

// selo vermelho com o "1"
const badge = new THREE.Group();
badge.add(ball(0.24, mat(0xff3040, { roughness: 0.3 })));
const one = panel(0.26, 0.26, 128);
one.ctx.fillStyle = "#ff3040"; one.ctx.fillRect(0, 0, 128, 128);
one.ctx.fillStyle = "#fff"; one.ctx.font = "800 104px Arial"; one.ctx.textAlign = "center"; one.ctx.fillText("1", 64, 100); one.redraw();
one.mesh.position.z = 0.235; badge.add(one.mesh);
card.add(badge); badge.position.set(1.12, 0.5, 0.1);

// envelope 3D que salta do ecra
const env = new THREE.Group();
env.add(box(0.86, 0.56, 0.1, 0.05, mat(0xfff3d6)));
const fl = mat(0xe8c98a);
const f1 = box(0.5, 0.045, 0.03, 0.01, fl); f1.position.set(-0.2, 0.08, 0.06); f1.rotation.z = -0.62;
const f2 = box(0.5, 0.045, 0.03, 0.01, fl); f2.position.set(0.2, 0.08, 0.06); f2.rotation.z = 0.62;
env.add(f1, f2, at(ball(0.09, mat(0xff3040)), 0, -0.07, 0.07));
scene.add(env);

// ondas de alerta atras do cartao
const rings = [0, 1, 2].map(() => {
  const r = new THREE.Mesh(new THREE.TorusGeometry(1, 0.025, 10, 80), new THREE.MeshBasicMaterial({ color: 0xff5060, transparent: true, toneMapped: false }));
  scene.add(r); return r;
});

function renderAt(t) {
  const k = pop(t, 0.55);
  const shake = t > 1.2 ? Math.sin(t * 46) * 0.02 * Math.pow(Math.max(0, Math.sin(t * 2.6)), 6) : 0;
  card.position.set(0.05 + shake * 2, mon.footY + 0.1 + 0.42 * k + Math.sin(t * 1.7) * 0.03, -0.5 + 1.45 * k);
  card.rotation.set(-0.06, -0.14 + Math.sin(t * 1.1) * 0.05, 0.03 + shake * 3);
  card.scale.setScalar(Math.max(0.001, k));
  badge.scale.setScalar(Math.max(0.001, pop(t, 0.95) * (1 + 0.12 * Math.sin(t * 8))));

  const e = pop(t, 0.25, 0.8);
  env.position.set(-1.5 * e, mon.footY + 1.05 * e + Math.sin(t * 2.3) * 0.05, -0.5 + 1.0 * e);
  env.rotation.set(0.1, 0.3, -0.25 + Math.sin(t * 3.1) * 0.12);
  env.scale.setScalar(Math.max(0.001, e));

  alarm.intensity = t > 0.55 ? 14 * (0.45 + 0.55 * Math.sin(t * 7)) ** 2 : 0;
  rings.forEach((r, i) => {
    const p = ((t - 0.6) * 0.75 + i / 3) % 1;
    r.position.set(0.05, mon.footY + 0.5, 0.6);
    r.scale.setScalar(0.9 + p * 1.5);
    r.material.opacity = t > 0.6 ? (1 - p) * 0.55 : 0;
  });

  const z = sm(t / 5.5);
  camera.position.set(Math.sin(t * 0.5) * 0.25, 1.75, 6.9 - 0.9 * z);
  camera.lookAt(0, 1.38, 0);
  renderer.render(scene, camera);
}
run(renderAt);
