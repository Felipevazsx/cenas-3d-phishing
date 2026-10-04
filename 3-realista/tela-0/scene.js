// tela-0: mesa de escritorio a noite; a isca-envelope desce e pousa no teclado
import { THREE, RoundedBoxGeometry, stage, phys, glow, box, cyl, plane, floor, at, spot, point, bokeh, lure, canvasTex, woodTex, grainBump,
         seg, sm, lerp, ring, hash, run } from "./lib.js";

const D = 7.0;
const { scene, camera, env, render } = stage({ fov: 27, exposure: 1.05, bg: 0x020308, bloom: [0.55, 0.7, 0.8], grain: 0.06, vig: 0.7, tint: [0.96, 1.0, 1.06] });
env([[0x3f7bff, 7, 0, 3, -9, 9, 5], [0x9fc0ff, 1.2, -9, 6, 4, 6, 4], [0xffa050, 0.8, 9, 2, -4, 2, 2], [0xffffff, 2.5, 2, 9, 5, 3, 3]], 0x010205);

// mesa
const wood = woodTex([34, 22, 16], [78, 52, 36]); wood.repeat.set(3, 2);
scene.add(floor(16, 10, phys(0xffffff, { map: wood, roughness: 0.32, bumpMap: grainBump(30), bumpScale: 0.6 })));

// notebook
const alu = phys(0x54585f, { metalness: 1, roughness: 0.34 });
const base = at(box(3.2, 0.12, 2.2, 0.05, alu), 0, 0.06, 0); scene.add(base);
scene.add(at(box(2.96, 0.006, 1.32, 0.002, phys(0x0b0c0f, { roughness: 0.6 })), 0, 0.121, -0.3));          // poco das teclas
scene.add(at(plane(2.9, 1.26, glow(0x9db8ff, 0.5)), 0, 0.1245, -0.3)).rotation.x = -Math.PI / 2;            // retroiluminacao
scene.add(at(box(1.15, 0.004, 0.62, 0.002, phys(0x4a4e55, { metalness: 1, roughness: 0.22 })), 0, 0.122, 0.72)); // trackpad
{
  const keyM = phys(0x0e0f12, { roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.4 });
  const kg = new RoundedBoxGeometry(0.178, 0.035, 0.178, 3, 0.012);
  const N = 14 * 6, keys = new THREE.InstancedMesh(kg, keyM, N), m4 = new THREE.Matrix4();
  for (let r = 0; r < 6; r++) for (let c = 0; c < 14; c++)
    keys.setMatrixAt(r * 14 + c, m4.makeTranslation(-1.352 + c * 0.208, 0.143, -0.82 + r * 0.208));
  keys.castShadow = keys.receiveShadow = true; scene.add(keys);
}
const lid = new THREE.Group(); lid.position.set(0, 0.12, -1.1); lid.rotation.x = -0.32; scene.add(lid);
lid.add(at(box(3.2, 2.1, 0.06, 0.03, alu), 0, 1.05, 0));
const scr = canvasTex(1024, 640, (ctx, w, h) => {
  const g = ctx.createLinearGradient(0, 0, w, h); g.addColorStop(0, "#0a1a44"); g.addColorStop(1, "#1552c8");
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  ctx.filter = "blur(14px)";                                       // interface sem nada legivel
  ctx.fillStyle = "rgba(190,215,255,.55)"; ctx.fillRect(40, 40, 230, 560);
  for (let i = 0; i < 7; i++) { ctx.fillStyle = `rgba(215,230,255,${0.35 + hash(i) * 0.4})`; ctx.fillRect(310, 60 + i * 78, 380 + hash(i * 3) * 280, 40); }
  ctx.fillStyle = "rgba(120,170,255,.8)"; ctx.fillRect(310, 20, 660, 22);
});
lid.add(at(plane(3.02, 1.9, new THREE.MeshBasicMaterial({ map: scr, color: new THREE.Color(1.5, 1.5, 1.5) })), 0, 1.06, 0.032));
const dotM = glow(0xff1830, 4);
const dot = new THREE.Mesh(new THREE.CircleGeometry(0.075, 32), dotM); dot.position.set(1.28, 1.8, 0.036); lid.add(dot);
const red = point(scene, 0xff2035, 0, 1.25, 1.75, -1.3, 6);

// luz: tela fria sobre o teclado + recorte frio por tras
spot(scene, 0x5b8dff, 55, [0, 1.5, -1.25], [0.1, 0, 0.9], { angle: 1.05, pen: 0.8, dist: 9 });
spot(scene, 0x9fc4ff, 26, [-3.2, 4.2, -2.2], [0.3, 0.3, 0.2], { angle: 0.45, pen: 0.7, dist: 14, shadow: false });
scene.add(new THREE.HemisphereLight(0x1a2a55, 0x05060a, 0.5));

// fundo: janela com a cidade desfocada, objetos da mesa
bokeh(scene, 46, { x: [-9, 9], y: [0.8, 6], z: [-15, -10], colors: [0xffb060, 0x6fa0ff, 0xfff0d0, 0xff7a40], size: [0.1, 0.3], seed: 3, k: 2.6 });
scene.add(at(cyl(0.3, 0.26, 0.62, phys(0x16181d, { roughness: 0.3, clearcoat: 1 })), -2.5, 0.31, -0.9));     // caneca
scene.add(at(box(1.5, 0.05, 1.0, 0.02, phys(0x111319, { roughness: 0.5 })), 2.7, 0.03, -0.5));               // caderno

// a isca
const L = lure("steel"); scene.add(L.g, L.line);
L.metal.emissive = new THREE.Color(0x4a78ff); L.metal.emissiveIntensity = 0;
const halo = point(scene, 0xdfeaff, 0, 0, 1, 0.6, 3.2);
const CX = 0.28, CY = 0.165, CZ = 0.02, LEN = 0.86, T_LAND = 3.3;
const foc = new THREE.Vector3();

function renderAt(t) {
  // descida suave, pousa com a ponta do anzol entre as teclas e fica a balancar
  const k = seg(t, 0.35, T_LAND);
  const lift = (1 - k) * (1 - k) * 2.9;
  const sway = t < T_LAND ? Math.sin(t * 2.4) * 0.22 * (1 - k * 0.75) : 0.1 + ring(t, T_LAND, 4.6, 0.75) * 0.2 + Math.sin(t * 1.3) * 0.025;
  L.g.rotation.set(0, 0.5 + Math.sin(t * 0.8) * 0.3 + (1 - k) * 1.6, sway);
  L.g.position.set(CX - Math.sin(sway) * LEN, CY + lift + Math.cos(sway) * LEN + (t >= T_LAND ? Math.abs(ring(t, T_LAND, 9, 2.6)) * 0.05 : 0), CZ);
  L.hang(CX + 0.1, 14, CZ - 0.4);

  const pulse = 0.5 + 0.5 * Math.sin(t * 2.6);
  L.metal.emissiveIntensity = 0.05 + 0.1 * pulse * k;
  halo.position.set(L.g.position.x + 0.1, L.g.position.y - 0.2, CZ + 0.45);
  halo.intensity = (0.8 + 1.4 * pulse) * (0.3 + 0.7 * k);

  const blink = Math.pow(0.5 + 0.5 * Math.sin(t * 6.4), 3);       // notificacao vermelha a piscar
  dotM.color.setRGB(4.5 * (0.15 + 0.85 * blink), 0.12, 0.2);
  red.intensity = 9 * blink;

  const z = sm(t / D);
  camera.position.set(lerp(1.75, 1.05, z), lerp(1.3, 0.92, z), lerp(4.9, 3.15, z));
  camera.lookAt(lerp(0.15, 0.25, z), lerp(0.75, 0.62, z), 0);
  foc.set(L.g.position.x, L.g.position.y - 0.26, CZ);
  render(t, foc, 0.034, 0.017);
}
run(renderAt);
