// tela-2: sala de diretoria ao entardecer; a isca de metal polido desliza como um drone
import { THREE, stage, phys, glow, box, ball, cyl, plane, floor, at, bokeh, lure, canvasTex, woodTex, grainBump,
         seg, sm, lerp, hash, run } from "./lib.js";

const D = 13.6;
const { scene, camera, env, render } = stage({ fov: 30, exposure: 1.0, bg: 0x120a06, bloom: [0.32, 0.7, 0.84], grain: 0.045, vig: 0.55, tint: [1.06, 1.0, 0.9] });
env([[0xffa23c, 7, 0, 3, -10, 16, 7], [0xffd9a0, 2.2, 3, 10, 2, 6, 6], [0xfff0dc, 1.0, -6, 3, 9, 8, 5], [0xff7a2a, 3, 10, 1, -5, 3, 5]], 0x0a0603);

// mesa de reuniao em nogueira envernizada (y = 0 e o tampo)
const wood = woodTex([58, 30, 16], [128, 76, 40]); wood.repeat.set(1, 3); wood.rotation = Math.PI / 2;
const top = floor(60, 13, phys(0xffffff, { map: wood, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.08 })); top.position.z = -3.5; scene.add(top);
// chao e parede de vidro
const fl = floor(120, 60, phys(0x1a120d, { roughness: 0.25 })); fl.position.set(0, -7, -20); scene.add(fl);
const sky = canvasTex(1024, 512, (ctx, w, h) => {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, "#2a2140"); g.addColorStop(0.42, "#b0503a"); g.addColorStop(0.62, "#ff9a3c"); g.addColorStop(0.72, "#ffd27a"); g.addColorStop(0.8, "#7a3a20"); g.addColorStop(1, "#140a08");
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  ctx.filter = "blur(3px)";
  for (let i = 0; i < 46; i++) {              // skyline em contraluz
    const bw = 14 + hash(i) * 40, bh = 40 + hash(i * 3) * 150, x = hash(i * 7) * w;
    ctx.fillStyle = "rgba(24,12,10,.92)"; ctx.fillRect(x, h * 0.78 - bh, bw, bh + 120);
    for (let k = 0; k < 6; k++) if (hash(i * 11 + k) > 0.55) { ctx.fillStyle = "rgba(255,200,120,.8)"; ctx.fillRect(x + 3 + hash(i + k) * (bw - 8), h * 0.78 - bh + 8 + k * 16, 4, 5); }
  }
});
scene.add(at(plane(150, 75, new THREE.MeshBasicMaterial({ map: sky, color: new THREE.Color(1.5, 1.5, 1.5), fog: false })), 0, 12, -52));
const bronze = phys(0x2a1c12, { metalness: 0.9, roughness: 0.35 });
for (let i = -5; i <= 5; i++) scene.add(at(box(0.3, 40, 0.5, 0.05, bronze), i * 7.2 + 2, 10, -24));
scene.add(at(box(90, 0.3, 0.5, 0.05, bronze), 0, 11, -24), at(box(90, 0.5, 0.6, 0.05, bronze), 0, -6.6, -24));
scene.add(at(plane(90, 40, phys(0xffffff, { transparent: true, opacity: 0.07, roughness: 0.02, envMapIntensity: 2.5 })), 0, 10, -24.2));
bokeh(scene, 30, { x: [-30, 30], y: [-3, 5], z: [-48, -40], colors: [0xffc070, 0xffe2b0, 0xff8a40], size: [0.3, 0.9], seed: 5, k: 2.4 });

// poltronas de couro atras da mesa
const leather = phys(0x4e2610, { roughness: 0.42, clearcoat: 0.3, clearcoatRoughness: 0.5, bumpMap: grainBump(90), bumpScale: 1.2 });
const chrome = phys(0xd8d4cc, { metalness: 1, roughness: 0.15 });
function chair(x, z, ry) {
  const g = new THREE.Group();
  g.add(at(box(6.2, 7.4, 1.5, 0.7, leather, 6), 0, 1.6, 0));                       // encosto
  g.add(at(box(5.0, 1.3, 0.9, 0.42, leather, 6), 0, 3.6, 0.55), at(box(5.0, 2.6, 0.8, 0.4, leather, 6), 0, 1.4, 0.55));   // almofadas
  g.add(at(box(6.0, 1.6, 5.6, 0.7, leather, 6), 0, -2.9, 2.6));                    // assento
  g.add(at(box(1.2, 2.4, 5.4, 0.55, leather, 6), -3.3, -1.3, 2.4), at(box(1.2, 2.4, 5.4, 0.55, leather, 6), 3.3, -1.3, 2.4));
  g.add(at(cyl(0.3, 0.3, 3.4, chrome), 0, -5.2, 2.4));
  g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
}
chair(2.2, -12.5, -0.22); chair(-8.4, -12.8, 0.3); chair(12.5, -12.6, 0.12);

// pasta de couro, folha e caneta-tinteiro a assinar
scene.add(at(box(4.2, 0.07, 3.0, 0.03, phys(0x1c0f0a, { roughness: 0.5, clearcoat: 0.3 })), 1.3, 0.035, -3.3));
const PW = 3.4, PH = 2.3, PX = 1.3, PZ = -3.3;
const ink = document.createElement("canvas"); ink.width = 680; ink.height = 460;
const ictx = ink.getContext("2d");
const inkTex = new THREE.CanvasTexture(ink); inkTex.colorSpace = THREE.SRGBColorSpace; inkTex.anisotropy = 8;
const sheet = plane(PW, PH, phys(0xffffff, { map: inkTex, roughness: 0.6 })); sheet.rotation.x = -Math.PI / 2; sheet.position.set(PX, 0.075, PZ); scene.add(sheet);
const CYC = 4.6;
const sig = (c, s) => {               // rabisco fluido de assinatura (u, v em 0..1 da folha)
  const u = 0.14 + 0.68 * s + 0.035 * Math.sin(s * 29 + c * 2);
  const v = 0.3 + c * 0.2 + 0.075 * Math.sin(s * 23 + c) * (1 - 0.6 * s) + 0.03 * Math.sin(s * 61) - 0.05 * s;
  return [u, v];
};
function drawInk(t) {
  ictx.fillStyle = "#f3ecdc"; ictx.fillRect(0, 0, 680, 460);
  ictx.strokeStyle = "#141a3c"; ictx.lineWidth = 3.2; ictx.lineCap = "round"; ictx.lineJoin = "round";
  const cyc = Math.floor(t / CYC), s1 = sm(Math.min(1, (t - cyc * CYC) / (CYC - 0.9)));
  for (let c = 0; c <= cyc; c++) {
    const end = c < cyc ? 1 : s1;
    ictx.beginPath();
    for (let i = 0; i <= 160; i++) { const s = end * i / 160, [u, v] = sig(c, s); if (i) ictx.lineTo(u * 680, v * 460); else ictx.moveTo(u * 680, v * 460); }
    ictx.stroke();
  }
  inkTex.needsUpdate = true;
  return sig(cyc, s1);
}
const pen = new THREE.Group(); scene.add(pen);
const lacq = phys(0x07070a, { roughness: 0.12, clearcoat: 1 }), gold = phys(0xffc46a, { metalness: 1, roughness: 0.14 });
{
  const nib = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.3, 24), gold); nib.rotation.x = Math.PI; nib.position.y = 0.15; nib.castShadow = true; pen.add(nib);
  pen.add(at(cyl(0.085, 0.07, 0.22, lacq), 0, 0.41, 0), at(cyl(0.088, 0.088, 0.05, gold), 0, 0.54, 0), at(cyl(0.09, 0.085, 1.05, lacq), 0, 1.09, 0),
          at(cyl(0.092, 0.092, 0.06, gold), 0, 1.64, 0), at(ball(0.085, lacq), 0, 1.67, 0));
}

// luz dourada rasante a entrar pela parede de vidro
const sun = new THREE.DirectionalLight(0xffb45e, 4.6); sun.position.set(9, 6.5, -16); sun.target.position.set(0, 0, -2);
sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; sun.shadow.radius = 6;
Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 12, bottom: -12, near: 1, far: 50 });
scene.add(sun, sun.target);
const fill = new THREE.DirectionalLight(0xffe6c4, 0.9); fill.position.set(-4, 5, 9); scene.add(fill);
scene.add(new THREE.HemisphereLight(0xffc890, 0x2a160c, 0.55));

// a isca polida, sem linha: voa sozinha
const L = lure("gold", { line: false }); scene.add(L.g);
const foc = new THREE.Vector3();
const path = (t) => {
  const s = t / D;
  return [lerp(-4.6, 4.4, sm(s) * 0.55 + s * 0.45), 1.72 + 0.14 * Math.sin(t * 0.9) + 0.03 * Math.sin(t * 2.3), -0.35 - 0.95 * Math.sin(s * Math.PI * 1.7 + 0.3)];
};

function renderAt(t) {
  const [x, y, z] = path(t), [x2, y2, z2] = path(t + 0.05);
  const vx = (x2 - x) / 0.05, vz = (z2 - z) / 0.05, vy = (y2 - y) / 0.05;
  L.g.position.set(x, y, z);
  // inclina-se na direcao do movimento e nas curvas, como um drone
  L.g.rotation.set(vz * 0.22 + 0.06 * Math.sin(t * 1.1), 0.38 * Math.sin(t * 0.55 + 0.6) - vz * 0.35, -vx * 0.2 - vy * 0.4);

  const [u, v] = drawInk(t);
  pen.position.set(PX + (u - 0.5) * PW, 0.08, PZ + (v - 0.5) * PH);
  pen.rotation.set(0.5 + 0.05 * Math.sin(t * 9), 0, -0.55 + 0.06 * Math.sin(t * 13));

  // gimbal: acompanha de lado, a frente da isca, aproximando devagar
  const k = sm(t / D);
  camera.position.set(x * 0.72 - 0.9 + 1.2 * k, 2.25 - 0.3 * k, lerp(5.3, 4.3, k));
  camera.lookAt(x * 0.86 + 0.25, 1.38, z * 0.5 - 0.6);
  foc.set(x, y - 0.26, z);
  render(t, foc, 0.021, 0.013);
}
run(renderAt);
