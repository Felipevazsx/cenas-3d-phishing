// tela-3: corredor de escritorio em luz fria; mao apressada no celular, o polegar toca e a isca fisga o aparelho
import { THREE, stage, phys, glow, box, ball, cyl, plane, floor, at, limb, spot, point, bokeh, lure, canvasTex, grainBump,
         seg, sm, lerp, ring, hash, clamp, run } from "./lib.js";

const D = 15.5, T_TAP = 3.4, T_HOOK = 3.62;
const { scene, camera, env, render } = stage({ fov: 24, exposure: 1.0, bg: 0x070b10, fog: [0x0b1118, 0.016], bloom: [0.42, 0.7, 0.82], grain: 0.055, vig: 0.65, tint: [0.95, 1.0, 1.07] });
env([[0xcfe6ff, 5, 0, 10, 0, 6, 10], [0xcfe6ff, 3, 0, 9, -12, 6, 8], [0x9fc0e8, 1.2, -9, 2, 4, 6, 8], [0x8fb0d8, 0.8, 9, 1, 2, 5, 8]], 0x04070a);

// corredor (bem atras, sempre desfocado)
const wallM = phys(0x8f9aa3, { roughness: 0.8 });
const fl = floor(19, 110, phys(0x39424a, { roughness: 0.18, metalness: 0.1 })); fl.position.set(0, -12, -40); scene.add(fl);
const ce = floor(19, 110, phys(0x767f86, { roughness: 0.9 })); ce.rotation.x = Math.PI / 2; ce.position.set(0, 13, -40); scene.add(ce);
[-9.5, 9.5].forEach((x) => { const w = plane(110, 25, wallM); w.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2; w.position.set(x, 0.5, -40); scene.add(w); });
scene.add(at(plane(19, 25, phys(0x4a545c, { roughness: 0.7 })), 0, 0.5, -84));
for (let i = 0; i < 8; i++) {
  const p = plane(5.5, 9, glow(0xd8ecff, 3.2)); p.rotation.x = Math.PI / 2; p.position.set(0, 12.95, -4 - i * 11.5); scene.add(p);
  const pl = new THREE.PointLight(0xcfe4ff, 260, 40, 1.8); pl.position.set(0, 12, -4 - i * 11.5); if (i < 5) scene.add(pl);
  const side = i % 2 ? 9.44 : -9.44;
  const d = plane(8.5, 20, phys(0x2f3a44, { roughness: 0.4 })); d.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2; d.position.set(side, -2, -12 - i * 10); scene.add(d);
}
bokeh(scene, 10, { x: [-7, 7], y: [-6, 6], z: [-80, -60], colors: [0xcfe4ff, 0x9fd0ff, 0xfff0e0], size: [0.6, 1.4], seed: 9, k: 2 });

// pessoa desfocada atras do aparelho
const skin = phys(0xc48a66, { roughness: 0.55, sheen: 0.5, sheenColor: new THREE.Color(0xffb090), sheenRoughness: 0.5 });
const suit = phys(0x141a24, { roughness: 0.75 });
const person = new THREE.Group(); person.position.set(1.05, 2.05, -4.4); scene.add(person);
{
  const head = ball(1, skin); head.scale.set(0.82, 1.06, 0.9); person.add(head);
  const hair = ball(1, phys(0x120d0a, { roughness: 0.6 })); hair.scale.set(0.87, 0.82, 0.95); hair.position.set(0, 0.42, -0.2); person.add(hair);
  person.add(at(ball(0.15, skin), 0, -0.14, 0.86));
  const eyeM = phys(0x1a120e, { roughness: 0.3 });
  person.add(at(ball(0.1, eyeM), -0.3, 0.1, 0.74), at(ball(0.1, eyeM), 0.3, 0.1, 0.74), at(box(0.42, 0.05, 0.1, 0.02, phys(0x6a3a30, { roughness: 0.6 })), 0, -0.5, 0.74));
  person.add(at(cyl(0.38, 0.44, 0.9, skin), 0, -1.25, -0.1), at(box(5.0, 6, 2.2, 0.9, suit, 6), 0, -4.5, -0.4));
  person.add(at(box(0.9, 1.4, 0.3, 0.1, phys(0xdfe6ee, { roughness: 0.7 })), 0, -2.0, 0.72));
  person.rotation.set(0.1, -0.18, 0);
}

// celular + mao (tudo num grupo: quando a linha puxa, vai junto)
const G = new THREE.Group(); scene.add(G);
G.add(box(0.72, 1.5, 0.075, 0.07, phys(0x08090b, { roughness: 0.18, metalness: 0.6, clearcoat: 1 }), 6));
const SW = 320, SH = 680, sc = document.createElement("canvas"); sc.width = SW; sc.height = SH;
const sx = sc.getContext("2d"), scrTex = new THREE.CanvasTexture(sc); scrTex.colorSpace = THREE.SRGBColorSpace; scrTex.anisotropy = 8;
const scrM = new THREE.MeshBasicMaterial({ map: scrTex });
G.add(at(plane(0.655, 1.42, scrM), 0, 0, 0.0385));
const glass = at(plane(0.67, 1.44, phys(0xffffff, { transparent: true, opacity: 0.1, roughness: 0.03, envMapIntensity: 1.6 })), 0, 0, 0.0392); G.add(glass);
const HIT = new THREE.Vector3(0.01, 0.36, 0.04);        // onde o anzol crava (coordenadas do aparelho)
const hu = 0.5 + HIT.x / 0.655, hv = 0.5 - HIT.y / 1.42;

function part(a, b, r, m = skin) {     // segmento arredondado entre dois pontos
  const g = new THREE.Group(), l = limb(r, m), s0 = ball(r, m, 24, 16), s1 = ball(r, m, 24, 16);
  g.add(l, s0, s1);
  g.set = (p, q) => { l.span(p, q); s0.position.copy(p); s1.position.copy(q); };
  g.set(a, b); return g;
}
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const palm = at(box(0.78, 0.84, 0.3, 0.14, skin, 5), 0.1, -0.5, -0.2); G.add(palm);
[0.1, -0.1, -0.3, -0.49].forEach((y, i) => {
  const r = 0.086 - i * 0.004;
  G.add(part(V(0.2, y, -0.13), V(-0.44, y + 0.02, -0.11), r), part(V(-0.44, y + 0.02, -0.11), V(-0.385, y + 0.03, 0.075), r * 0.95));
});
const TB = V(0.52, -0.62, -0.08), tk = V(), tt = V();
const th1 = part(TB, TB, 0.105), th2 = part(TB, TB, 0.092); G.add(th1, th2);
const nail = ball(0.062, phys(0xe6b9a2, { roughness: 0.3, clearcoat: 0.6 }), 20, 12); nail.scale.set(1, 0.35, 1.25); G.add(nail);
// antebraco, punho da camisa e manga
G.add(part(V(0.14, -0.9, -0.25), V(0.5, -2.2, -1.1), 0.33));
G.add(part(V(0.42, -1.9, -0.9), V(0.62, -2.6, -1.37), 0.39, phys(0xe9eef4, { roughness: 0.8 })), part(V(0.56, -2.4, -1.24), V(1.5, -5.8, -3.4), 0.46, suit));

// luzes
spot(scene, 0xd6e8ff, 120, [-2.5, 9, 4], [0, 0, 0], { angle: 0.3, pen: 0.8, dist: 26 });
spot(scene, 0xbcd6ff, 60, [5, 6, -7], [0.5, 0.5, -2], { angle: 0.5, pen: 0.9, dist: 22, shadow: false });
const scrL = point(scene, 0xcfe0ff, 1.2, 0, 0.2, 0.9, 6);
const faceL = point(scene, 0xff2020, 0, 0.5, 1.4, -2.2, 9);
scene.add(new THREE.HemisphereLight(0xa8c4e6, 0x1a2028, 0.5));

// a isca
const L = lure("steel"); scene.add(L.g, L.line);
L.metal.emissive = new THREE.Color(0xff1010); L.metal.emissiveIntensity = 0;
const spark = at(ball(0.035, glow(0xff3020, 14), 16, 12), 0, 0, 0); spark.castShadow = false; scene.add(spark);

function drawScreen(t) {
  // conversa a correr, sem nada legivel
  const scroll = t < T_TAP ? t * 150 + 60 * Math.sin(t * 5.2) : T_TAP * 150;
  sx.filter = "none"; sx.fillStyle = "#dfe7f1"; sx.fillRect(0, 0, SW, SH);
  sx.filter = "blur(5px)";
  for (let i = 0; i < 26; i++) {
    const y = ((i * 96 - scroll) % 2496 + 2496) % 2496 - 120, mine = hash(i * 3) > 0.5, w = 110 + hash(i * 7) * 120, h = 44 + hash(i * 5) * 34;
    sx.fillStyle = mine ? "#4f8cff" : "#ffffff"; sx.fillRect(mine ? SW - 22 - w : 22, y, w, h);
  }
  sx.fillStyle = "#f6f8fb"; sx.fillRect(0, 0, SW, 74); sx.fillRect(0, SH - 70, SW, 70);
  sx.fillStyle = "#9fb2c8"; sx.beginPath(); sx.arc(48, 40, 20, 0, 7); sx.fill();
  sx.filter = "none";
  const a = t - T_HOOK;
  if (a > 0) {
    // o vermelho espalha a partir do ponto fisgado
    const R = 30 + 900 * (1 - Math.exp(-a * 0.55)), cx = hu * SW, cy = hv * SH, pulse = 0.82 + 0.18 * Math.sin(t * 5.5);
    const g = sx.createRadialGradient(cx, cy, 0, cx, cy, R);
    g.addColorStop(0, `rgba(255,${70 * pulse},50,1)`); g.addColorStop(0.55, `rgba(${225 * pulse},14,22,.97)`); g.addColorStop(0.86, "rgba(150,0,14,.9)"); g.addColorStop(1, "rgba(120,0,10,0)");
    sx.fillStyle = g; sx.fillRect(0, 0, SW, SH);
    sx.strokeStyle = "rgba(255,190,170,.5)"; sx.lineWidth = 2;
    for (let k = 0; k < 7; k++) {                 // estilhacos a partir do anzol
      const an = k * 0.9 + 0.3, len = Math.min(R * 0.9, 60 + hash(k) * 240) * clamp(a * 3);
      sx.beginPath(); sx.moveTo(cx, cy); sx.lineTo(cx + Math.cos(an) * len * 0.5 + (hash(k * 3) - 0.5) * 30, cy + Math.sin(an) * len * 0.5); sx.lineTo(cx + Math.cos(an) * len, cy + Math.sin(an) * len); sx.stroke();
    }
    for (let k = 0; k < 3; k++) { const rr = ((a * 0.5 + k / 3) % 1) * R; sx.strokeStyle = `rgba(255,120,110,${0.35 * (1 - rr / R)})`; sx.lineWidth = 5; sx.beginPath(); sx.arc(cx, cy, rr, 0, 7); sx.stroke(); }
  }
  scrTex.needsUpdate = true;
}

const hitW = new THREE.Vector3(), foc = new THREE.Vector3(), tmp = new THREE.Vector3();
const DIR = new THREE.Vector3(-0.37, 0.2, 0.91).normalize();
function renderAt(t) {
  const a = Math.max(0, t - T_HOOK), red = seg(t, T_HOOK, T_HOOK + 3.2);
  // aparelho: mao apressada antes; depois a linha estica e puxa
  const hurry = t < T_TAP ? 1 : Math.exp(-(t - T_TAP) * 3);
  const pull = t > T_HOOK ? 0.2 * (1 - Math.exp(-a * 7) * Math.cos(a * 13)) + 0.5 * sm(a / 11.5) : 0;
  const strain = t > T_HOOK ? 0.012 * Math.sin(t * 23) * (0.4 + 0.6 * sm(a / 8)) : 0;
  G.position.set(0.03 * Math.sin(t * 6.1) * hurry + strain, -0.18 + pull + 0.025 * Math.sin(t * 7.7) * hurry, 0.3 * sm(a / 11.5) + strain);
  G.rotation.set(-0.2 + 0.1 * seg(t, T_HOOK, T_HOOK + 0.5) + 0.03 * Math.sin(t * 5) * hurry, -0.37 + 0.04 * Math.sin(t * 3.3) * hurry + ring(t, T_HOOK, 9, 1.6) * 0.07,
                 0.05 + ring(t, T_HOOK, 11, 1.4) * 0.1 + strain * 2);

  // polegar: desliza apressado, toca, e recua assustado
  const flick = Math.sin(t * 7.5), tap = seg(t, T_TAP - 0.22, T_TAP) * (1 - seg(t, T_TAP + 0.12, T_TAP + 0.5));
  let ty = lerp(-0.2 + 0.2 * flick, 0.02, seg(t, T_TAP - 0.5, T_TAP)), tz = lerp(0.12 - 0.035 * Math.max(0, Math.cos(t * 7.5)), 0.105, tap);
  let tx = 0.12 + 0.03 * Math.sin(t * 3.1);
  const recoil = seg(t, T_TAP + 0.15, T_TAP + 0.7);
  tx += 0.2 * recoil; tz += 0.2 * recoil + 0.008 * Math.sin(t * 31) * recoil; ty -= 0.12 * recoil;
  tt.set(tx, ty, tz); tk.copy(TB).lerp(tt, 0.52).add(tmp.set(0.07, -0.02, 0.13));
  th1.set(TB, tk); th2.set(tk, tt);
  nail.position.set(tx - 0.012, ty + 0.03, tz + 0.07); nail.rotation.set(1.2, 0, 0.5);

  drawScreen(t);
  const k = 1 + 2.4 * red, pu = 0.85 + 0.15 * Math.sin(t * 5.5);
  scrM.color.setRGB(0.95 * k * (t > T_HOOK ? pu : 1), 0.95 * lerp(1, 0.9, red), 0.95 * lerp(1, 0.9, red));
  scrL.color.setRGB(lerp(0.8, 1, red), lerp(0.88, 0.1, red), lerp(1, 0.1, red)); scrL.intensity = 1.2 + 9 * red * pu;
  faceL.intensity = 75 * red * pu;
  L.metal.emissiveIntensity = 0.5 * red * pu;

  // isca: paira em frente a tela; no toque gira e crava o anzol
  G.updateMatrixWorld();
  hitW.copy(HIT); G.localToWorld(hitW);
  const h = seg(t, T_TAP + 0.02, T_HOOK), bob = 1 - h;
  const yaw = lerp(0.55 + 0.35 * Math.sin(t * 1.3), Math.PI / 2 + 0.37, h);
  L.g.rotation.set(0.06 * Math.sin(t * 1.9) * bob - 0.08 * h, yaw, 0.1 * Math.sin(t * 1.5) * bob + ring(t, T_HOOK, 10, 1.5) * 0.12);
  L.g.position.set(hitW.x + lerp(-0.25 + 0.06 * Math.sin(t * 1.1), 0.05, h), hitW.y + lerp(0.62 + 0.07 * Math.sin(t * 1.7), 0.69, h), hitW.z + lerp(0.78 + 0.05 * Math.sin(t * 0.9), 0.14, h));
  L.hang(L.g.position.x + lerp(0.5, 0.15, h), 30, L.g.position.z + lerp(1.5, 0.6, h));
  spark.position.copy(hitW); spark.scale.setScalar(t > T_HOOK ? 1 + 2.2 * Math.exp(-a * 5) + 0.3 * Math.sin(t * 9) : 0.001);

  // dolly-in rapido ate ao toque, depois aperta devagar com a tensao
  const d = 9.6 - 2.9 * (1 - Math.pow(1 - clamp(t / T_TAP), 2.2)) - 1.7 * sm(a / 11.8);
  const sh = (t > T_HOOK ? 0.012 + 0.03 * Math.exp(-a * 3) : 0.006);
  camera.position.copy(DIR).multiplyScalar(d).add(tmp.set(Math.sin(t * 2.3) * sh, 0.25 + Math.sin(t * 3.1 + 1) * sh + 0.3 * sm(a / 11.8), 0));
  camera.lookAt(lerp(0.42, 0.2, sm(t / D)), 0.35 + 0.45 * sm(a / 11.8), -0.4);
  camera.rotation.z += Math.sin(t * 1.7) * sh * 0.5;
  foc.copy(hitW); foc.z += 0.15;
  render(t, foc, 0.03, 0.016);
}
run(renderAt);
