// tela-3: dedo a clicar impulsivamente no telemovel, com o anzol do phishing por cima
import { THREE, stage, mat, glow, box, ball, cap, cyl, at, lights, point, panel, rrect, pop, sm, clamp, hash, run } from "./lib.js";

const { renderer, scene, camera } = stage({ bg: 0x1a2148, exposure: 1.15 });
lights(scene, { sky: 0xa9b8ff, ground: 0x3b2450, hemi: 1.3, sun: 0xfff0dc, sunI: 2.4, sunPos: [3, 6, 6] });
const alarm = point(scene, 0xff3040, 0, -0.4, 1.6, 2.2, 9);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), mat(0xe58a4f, { roughness: 0.7 }));
floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
const wall = new THREE.Mesh(new THREE.PlaneGeometry(30, 16), mat(0x2a3572, { roughness: 0.95 }));
wall.position.set(0, 3, -3.2); wall.receiveShadow = true; scene.add(wall);

// telemovel de pe, ligeiramente inclinado para tras
const phone = new THREE.Group(); scene.add(phone);
phone.add(box(1.5, 2.8, 0.2, 0.2, mat(0x20232f, { roughness: 0.3, metalness: 0.3 })));
const scr = panel(1.34, 2.62, 700);
scr.mesh.position.z = 0.102; phone.add(scr.mesh);
const BTN = { x: 0, y: -0.62 };                                  // centro do botao no ecra (unidades do telemovel)

// instantes dos toques: cada vez mais rapidos (impulso)
const TAPS = [];
for (let t = 0.9, gap = 0.62; t < 12.6; t += gap, gap = Math.max(0.24, gap * 0.93)) TAPS.push(t);
const tapInfo = (t) => {
  let last = -9, n = 0;
  for (const x of TAPS) if (x <= t) { last = x; n++; }
  const next = TAPS.find((x) => x > t) ?? 99;
  return { since: t - last, until: next - t, n };
};

function screen(t, pressed, n) {
  const { ctx, cw, ch } = scr;
  ctx.fillStyle = "#f4f6fb"; ctx.fillRect(0, 0, cw, ch);
  ctx.fillStyle = "#12172a"; ctx.font = "700 34px 'Segoe UI', Arial"; ctx.fillText("09:41", 44, 62);
  ctx.fillStyle = "#12172a"; rrect(ctx, cw / 2 - 90, 28, 180, 44, 22); ctx.fill();
  // cartao do e-mail
  ctx.fillStyle = "#fff"; rrect(ctx, 34, 120, cw - 68, 560, 34); ctx.fill();
  ctx.fillStyle = "#ff3040"; rrect(ctx, 34, 120, cw - 68, 96, 34); ctx.fill(); ctx.fillRect(34, 170, cw - 68, 46);
  ctx.fillStyle = "#fff"; ctx.font = "800 50px 'Segoe UI', Arial"; ctx.fillText("URGENTE", 70, 188);
  ctx.fillStyle = "#12172a"; ctx.font = "700 44px 'Segoe UI', Arial"; ctx.fillText("De: Diretoria", 70, 296);
  ctx.fillStyle = "#4a5266"; ctx.font = "500 40px 'Segoe UI', Arial";
  ["Preciso que confirme", "o pagamento AGORA.", "Não ligue, estou em", "reunião. Clique aqui:"].forEach((l, i) => ctx.fillText(l, 70, 372 + i * 58));
  ctx.fillStyle = "#2f4fd8"; ctx.font = "600 32px Consolas, monospace"; ctx.fillText("http://diret0ria-pag.example", 70, 640);
  // contagem decrescente a pressionar
  const left = Math.max(0, 59 - Math.floor(t * 4.6));
  ctx.fillStyle = "#ff3040"; ctx.font = "800 60px 'Segoe UI', Arial"; ctx.textAlign = "center";
  ctx.fillText("expira em 00:" + String(left).padStart(2, "0"), cw / 2, 780);
  // botao
  const s = pressed ? 0.93 : 1 + 0.03 * Math.sin(t * 10);
  ctx.save(); ctx.translate(cw / 2, 1003); ctx.scale(s, s);
  ctx.fillStyle = pressed ? "#c81e2c" : "#ff3040"; rrect(ctx, -270, -80, 540, 160, 80); ctx.fill();
  ctx.fillStyle = "#fff"; ctx.font = "800 58px 'Segoe UI', Arial"; ctx.fillText("CLICAR AGORA", 0, 20);
  ctx.restore();
  ctx.fillStyle = "#7a8296"; ctx.font = "600 36px 'Segoe UI', Arial"; ctx.fillText("cliques: " + n, cw / 2, 1180);
  ctx.textAlign = "left";
  scr.redraw();
}

// --- mao --------------------------------------------------------------
const skin = mat(0xf2b48a, { roughness: 0.55 });
const hand = new THREE.Group(); scene.add(hand);
const finger = cap(0.13, 0.85, skin); at(finger, 0, -0.56, 0); hand.add(finger);          // ponta em y = 0
hand.add(at(box(0.16, 0.11, 0.03, 0.012, mat(0xffe3d1, { roughness: 0.3 })), 0, -0.1, 0.125)); // unha
hand.add(at(box(0.85, 0.9, 0.4, 0.17, skin), 0.22, -1.5, 0));                              // palma
[0.2, 0.42, 0.62].forEach((x, i) => hand.add(at(ball(0.15 - i * 0.012, skin), x, -1.08 + i * 0.03, -0.14)));  // dedos dobrados
const thumb = cap(0.13, 0.36, skin); thumb.rotation.z = 0.9; at(thumb, -0.26, -1.25, -0.1); hand.add(thumb);
const sleeve = cap(0.42, 2.4, mat(0x2f4fd8, { roughness: 0.8 })); at(sleeve, 0.22, -3.4, 0); hand.add(sleeve);
hand.add(at(cyl(0.45, 0.45, 0.18, mat(0xffffff)), 0.22, -2.02, 0));                        // punho da camisa
const DIR = new THREE.Vector3(-0.5, 0.3, -0.81).normalize();                               // para onde o dedo aponta
hand.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), DIR);

// ondas do toque
const rings = [0, 1, 2].map(() => {
  const r = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.022, 8, 48), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, toneMapped: false }));
  phone.add(r); return r;
});

// pontos de exclamacao que saltam do ecra
const bangM = mat(0xffd23f, { roughness: 0.35, emissive: 0x7a4a00, emissiveIntensity: 0.5 });
const bangs = Array.from({ length: 6 }, () => {
  const g = new THREE.Group(); g.add(at(cap(0.08, 0.26, bangM), 0, 0.16, 0), at(ball(0.085, bangM), 0, -0.17, 0)); scene.add(g); return g;
});

// anzol do phishing por cima do telemovel
const hook = new THREE.Group(); scene.add(hook);
const steel = mat(0xdfe6f2, { metalness: 0.85, roughness: 0.2 });
hook.add(at(cyl(0.012, 0.012, 3, mat(0xffffff)), 0, 1.5, 0), at(cyl(0.04, 0.04, 0.6, steel), 0, -0.3, 0));
const bend = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.04, 12, 40, Math.PI), steel); bend.rotation.z = Math.PI; at(bend, 0.2, -0.6, 0); bend.castShadow = true; hook.add(bend);
const tip = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.2, 16), steel); at(tip, 0.4, -0.5, 0); hook.add(tip);
hook.add(at(ball(0.07, mat(0xff3040)), 0, 0.02, 0));

const tipWorld = new THREE.Vector3();
function renderAt(t) {
  const { since, until, n } = tapInfo(t);
  const hit = since < 0.09;                                       // dedo encostado
  // recuo do dedo: desce rapido antes do toque, ressalta depois
  const back = hit ? 0 : Math.min(sm(since / 0.16), sm(until / 0.1)) * 0.42;
  screen(t, hit, n);

  const kick = Math.exp(-since * 16) * 0.05;
  phone.position.set(-0.45, 1.5 - kick * 0.4, 0);
  phone.rotation.set(-0.16 - kick, 0.2 + Math.sin(t * 0.8) * 0.03, Math.sin(since * 60) * kick * 0.25);

  phone.updateMatrixWorld();
  tipWorld.set(BTN.x + 0.12, BTN.y - 0.05, 0.11).applyMatrix4(phone.matrixWorld);
  hand.position.copy(tipWorld).addScaledVector(DIR, -back);
  hand.position.x += Math.sin(t * 23) * 0.006;                     // tremor de ansiedade

  rings.forEach((r, i) => {
    const p = clamp((since - i * 0.07) / 0.45);
    r.position.set(BTN.x, BTN.y, 0.12);
    r.scale.setScalar(0.5 + p * 3.2);
    r.material.opacity = since - i * 0.07 > 0 ? (1 - p) * 0.9 : 0;
  });

  bangs.forEach((b, i) => {
    const p = ((t * 0.55 + hash(i) * 5) % 1);
    const ang = -0.9 + i * 0.5 + hash(i + 9) * 0.3;
    b.position.set(-0.45 + Math.sin(ang) * (1.15 + p * 0.7), 2.0 + Math.cos(ang) * (0.9 + p * 0.6) - p * p * 0.5, 0.5);
    b.rotation.z = -ang * 0.7 + Math.sin(t * 5 + i) * 0.15;
    b.scale.setScalar(t > 0.9 ? Math.sin(p * Math.PI) * 1.15 + 0.001 : 0.001);
  });

  hook.position.set(1.15 + Math.sin(t * 1.4) * 0.12, 3.2 - 0.25 * sm(t / 12.7), 0.3);
  hook.rotation.z = Math.sin(t * 1.4) * 0.14;

  alarm.intensity = 5 + 9 * Math.exp(-since * 7);
  camera.position.set(0.25 + Math.sin(t * 0.45) * 0.25, 1.95, 7.4 - 0.7 * sm(t / 12.7));
  camera.lookAt(0, 1.62, 0);
  renderer.render(scene, camera);
}
run(renderAt);
