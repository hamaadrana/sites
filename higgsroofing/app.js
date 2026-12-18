import { T, stage, phone, still, lerp, clamp, ease, PI, rr, wa } from '../vendor/kit.js';

const PHONE = '447512844579';
const form = document.getElementById('form');
function quote() {
  const job = form.querySelector('input[name=job]:checked').value, pc = document.getElementById('pc').value.trim();
  document.getElementById('send').href = wa(PHONE, `Hi Joe, I found Higgs Roofing on Google. I've got ${job}${pc ? ` (${pc})` : ''}. Could you come and find out what's causing it?`);
}
form.addEventListener('input', quote); form.addEventListener('change', quote); quote();

const S = stage({
  fov: 30, alpha: true,
  poses: phone ? {
    hero: { a: .7, r: 40, y: 14, ty: 9, tx: 0, ex: 0 }, trace: { a: .35, r: 26, y: 8, ty: 9, tx: 1, ex: 0 }, jobs: { a: -.5, r: 40, y: 20, ty: 10, tx: 0, ex: 1 }, reviews: { a: 1.6, r: 38, y: 10, ty: 9, tx: 0, ex: 0 }, quote: { a: .9, r: 38, y: 16, ty: 10, tx: 0, ex: 0 }
  } : {
    hero: { a: .7, r: 34, y: 12, ty: 4.5, tx: -7, ex: 0 }, trace: { a: .3, r: 22, y: 7, ty: 5.5, tx: -4, ex: 0 }, jobs: { a: -.55, r: 30, y: 16, ty: 4, tx: 9, ex: 1 }, reviews: { a: 1.5, r: 30, y: 8, ty: 4, tx: -8, ex: 0 }, quote: { a: .9, r: 30, y: 14, ty: 4, tx: 8, ex: 0 }
  }
});
if (S) go(S);

function go(S) {
  const { scene, cam } = S;
  const cyan = 0x67e8ff, amber = 0xffb547;
  const lineM = new T.LineBasicMaterial({ color: cyan, transparent: true, opacity: .75 });
  const dimM = new T.LineBasicMaterial({ color: cyan, transparent: true, opacity: .28 });
  const faceM = new T.MeshBasicMaterial({ color: cyan, transparent: true, opacity: .035, side: T.DoubleSide, depthWrite: false });
  const root = new T.Group(); scene.add(root);
  const wire = (geo, m = lineM, face = true) => { const g = new T.Group(); g.add(new T.LineSegments(new T.EdgesGeometry(geo, 20), m)); if (face) g.add(new T.Mesh(geo, faceM)); root.add(g); return g; };
  // walls + floors
  const body = wire(new T.BoxGeometry(10, 5, 7)); body.position.y = 2.5;
  const floor1 = wire(new T.PlaneGeometry(10, 7), dimM, false); floor1.rotation.x = -PI / 2; floor1.position.y = 2.5;
  const room = wire(new T.BoxGeometry(4.6, 2.4, 3.3), dimM, false); room.position.set(1.4, 3.7, 1.75);
  // roof: two slopes as a prism
  const prism = new T.Shape([new T.Vector2(-3.9, 0), new T.Vector2(3.9, 0), new T.Vector2(0, 3.5)]);
  const roofG = new T.ExtrudeGeometry(prism, { depth: 10.6, bevelEnabled: false }); roofG.translate(0, 0, -5.3); roofG.rotateY(PI / 2);
  const roof = wire(roofG); roof.position.y = 5;
  // rafters
  const raf = new T.Group(); root.add(raf);
  for (let i = 0; i <= 10; i++) { const x = -5 + i; const pts = [new T.Vector3(x, 5, 3.9), new T.Vector3(x, 8.5, 0), new T.Vector3(x, 5, -3.9)]; raf.add(new T.Line(new T.BufferGeometry().setFromPoints(pts), dimM)); }
  // windows + door
  for (const [x, y] of [[-3, 1.3], [3, 1.3], [-3, 3.8], [1.4, 3.8]]) { const w = wire(new T.PlaneGeometry(1.6, 1.2), lineM, false); w.position.set(x, y, 3.51); }
  const door = wire(new T.PlaneGeometry(1.1, 2.1), lineM, false); door.position.set(0, 1.05, 3.51);
  // chimney on the front slope
  const chim = wire(new T.BoxGeometry(1.1, 3.2, 1.1)); chim.position.set(3, 8, 1.2);
  // flashing: the culprit
  const flashM = new T.MeshBasicMaterial({ color: amber, transparent: true, opacity: .9 });
  const flash = new T.Mesh(new T.TorusGeometry(.85, .07, 6, 4), flashM); flash.rotation.set(PI / 2 - .78, 0, PI / 4); flash.position.set(3, 7.35, 1.2); root.add(flash);
  // leak path
  const path = new T.CatmullRomCurve3([[3, 7.25, 1.75], [2.7, 6.7, 2.25], [2.4, 6.1, 2.85], [2.2, 5.45, 3.45], [2, 5.08, 3.3], [1.6, 5.03, 2.6], [1.1, 5.01, 1.9]].map(a => new T.Vector3(...a)));
  const tubeG = new T.TubeGeometry(path, 160, .07, 6, false);
  const tube = new T.Mesh(tubeG, new T.MeshBasicMaterial({ color: amber, transparent: true, opacity: .95 })); root.add(tube);
  const TOT = tubeG.index.count;
  const drop = new T.Mesh(new T.SphereGeometry(.16, 16, 12), new T.MeshBasicMaterial({ color: 0xffffff })); root.add(drop);
  const halo = new T.Mesh(new T.SphereGeometry(.4, 16, 12), new T.MeshBasicMaterial({ color: amber, transparent: true, opacity: .25 })); drop.add(halo);
  const stain = new T.Mesh(new T.CircleGeometry(1, 32), new T.MeshBasicMaterial({ color: amber, transparent: true, opacity: .45, side: T.DoubleSide })); stain.rotation.x = PI / 2; stain.position.set(1.1, 4.97, 1.9); root.add(stain);
  const ring = new T.Mesh(new T.RingGeometry(1.05, 1.12, 48), new T.MeshBasicMaterial({ color: amber, side: T.DoubleSide, transparent: true })); ring.rotation.x = PI / 2; ring.position.copy(stain.position); root.add(ring);
  const fall = new T.Mesh(new T.SphereGeometry(.1, 10, 8), new T.MeshBasicMaterial({ color: 0xffffff })); root.add(fall);
  // ground grid
  const grid = new T.GridHelper(40, 40, cyan, cyan); grid.material.transparent = true; grid.material.opacity = .12; root.add(grid);

  const steps = [...document.querySelectorAll('.steps li')];
  let ft = 0;
  S.run(dt => {
    const p = clamp(S.progress('trace') * 1.2 - .05), st = Math.min(3, Math.floor(p * 4));
    steps.forEach((li, i) => li.classList.toggle('on', i === st && p > 0));
    // reveal path from the stain back to the source
    const reveal = clamp((p - .2) / .3);
    const fixed = clamp((p - .76) / .15);
    tube.geometry.setDrawRange(Math.floor(TOT * (1 - reveal)) - Math.floor(TOT * (1 - reveal)) % 3, TOT);
    tube.visible = reveal > .01 && fixed < .99; tube.material.opacity = .95 * (1 - fixed);
    const pulse = .5 + .5 * Math.sin(S.t * 5);
    flash.material.color.set(fixed > .5 ? cyan : amber); flash.scale.setScalar(p > .45 && fixed < .5 ? 1 + pulse * .15 : 1); flash.material.opacity = p > .45 ? .95 : .25;
    const sz = lerp(.4, 1, ease(clamp(p * 3))) * (1 - fixed); stain.scale.setScalar(Math.max(.001, sz)); ring.scale.setScalar(Math.max(.001, sz) * (1 + pulse * .15 * (p < .25))); ring.visible = stain.visible = sz > .01;
    // drop runs the path on a loop, then drips into the room
    if (!still) ft += Math.max(0, dt) * .35; const u = ft % 1.4;
    if (u < 1 && fixed < .5) { drop.visible = true; drop.position.copy(path.getPoint(Math.min(u, .999))); fall.visible = false; }
    else if (fixed < .5) { drop.visible = false; fall.visible = true; fall.position.set(1.1, 5 - (u - 1) * 12, 1.9); }
    else { drop.visible = fall.visible = false; }
    if (p <= 0) { drop.visible = fixed < .5; }
    roof.children[0].material = S.p.ex > .5 ? dimM : lineM;
    const a = S.p.a + S.eye.x * .15 + (still ? 0 : S.t * .02);
    cam.position.set(S.p.tx + Math.sin(a) * S.p.r, S.p.y + S.eye.y * 1.5, Math.cos(a) * S.p.r);
    cam.lookAt(S.p.tx + 0, S.p.ty, 0);
  });
}
