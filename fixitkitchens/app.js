import { T, stage, phone, still, lerp, clamp, ease, PI, rr, std, tex, wa } from '../vendor/kit.js';
import { photo } from '../vendor/i18n.js';

const PHONE = '447918107292';
const PICS = ['gps-cs-s/ALf8eb5WZ0Kik38X4v4FzEb_Weoh0OaavRS0ywWuoeUrsLrIM1kA8e3CSRPNVoTCp_lVV2dctrfnjl-B1jj7t0ong23PbEIxE4LCGt9edxD97bKzGuGa7vZE3PbL8ShrnmrYYhQkr9Do_qjF_u5T', 'gps-cs-s/ALf8eb5EvX_TQ96D42CMJkePboFDwWbrS0WRyFRkH3_hZmSDqX1B9p2YLesGnHPhQnCcw3hLIbqixBTWqngb5BCfNKTK2arzcTrE5YqjkHU019XgFVwxELgFsU1iQq69R7ziqiav3Jh9Kw', 'gps-cs-s/ALf8eb5v_8x_GU-ON4O5J2KusFZPeJeKwCbTpMbjFvplwsEjeVOhQBxAouYk5yeQk4CzwHwLt5lV9uIRQrl1_STpf80wiZ6wigYoAlcJkBzFJHpQ6KkWBqjFCOfGpQXuyjMOhzX7RIqUUY-jqnkJ', 'gps-cs-s/ALf8eb7515MdSVCSM1Bssm_DQ1sWRLwy9X7yPUiT44CDPUMI8sVr3BMZlzyECVagBjf6wO4aRuZqAFlEW6T1lQ_puBT_pbIauYQJahD79P95ORSJ_TL059kqqnIuCOj7GQJvdKzU77H1eA'];
document.getElementById('pics').innerHTML = PICS.map(p => `<img src="${photo(p, 400)}" alt="A kitchen or bathroom fitted by FixIt" loading="lazy" onerror="this.remove()">`).join('');

const form = document.getElementById('form');
function quote() {
  const r = form.querySelector('input[name=r]:checked').value, s = form.querySelector('input[name=s]:checked').value, pc = document.getElementById('pc').value.trim();
  document.getElementById('send').href = wa(PHONE, `Hi Mansoor, found you on Google. I'm after ${r}${pc ? ` in ${pc}` : ''}. ${s}. Could you come and measure up and give me a quote?`);
}
form.addEventListener('input', quote); form.addEventListener('change', quote); quote();

const S = stage({
  fov: 32,
  poses: phone ? {
    hero: { a: .7, r: 19, y: 9, ty: 4.5, ex: .45, solid: 0, sh: 1 }, plan: { a: -.3, r: 17, y: 10, ty: 2.6, ex: 1, solid: 0, sh: 2 }, work: { a: .4, r: 15, y: 6, ty: 2.8, ex: 0, solid: 1, sh: 3 }, quote: { a: 1.1, r: 18, y: 11, ty: 3.5, ex: 0, solid: 1, sh: 4 }
  } : {
    hero: { a: .7, r: 15, y: 7, ty: 1.2, ex: .45, solid: 0, sh: 1, ox: -3.6 }, plan: { a: -.35, r: 15, y: 8, ty: 1, ex: 1, solid: 0, sh: 2, ox: 3.8 }, work: { a: .45, r: 13, y: 5, ty: 1.3, ex: 0, solid: 1, sh: 3, ox: -3.8 }, quote: { a: 1.15, r: 14, y: 7, ty: 1.3, ex: 0, solid: 1, sh: 4, ox: 5 }
  },
  studio: { bg: 0x0b2a4a, lights: [[0xffffff, 3, [-4, 6, 4], 5, 5], [0xffe0b0, 2, [5, 2, 4], 3, 6]] }
});
if (S) go(S);

function go(S) {
  const { scene, cam } = S, bg = new T.Color(0x0b2a4a), room = new T.Color(0xe9e4da); scene.background = new T.Color();
  scene.add(new T.HemisphereLight(0xffffff, 0x334455, .9)); const key = new T.DirectionalLight(0xffffff, 1.8); key.position.set(-4, 8, 6); scene.add(key);
  const grid = new T.GridHelper(30, 60, 0x7fa6d8, 0x2a5585); grid.material.transparent = true; scene.add(grid);
  const floor = new T.Mesh(new T.PlaneGeometry(30, 30), std(0xc9b79c, { roughness: .8, transparent: true })); floor.rotation.x = -PI / 2; floor.position.y = -.01; scene.add(floor);

  const oak = tex(256, 256, (g, w, h) => { g.fillStyle = '#c9965b'; g.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { g.strokeStyle = `rgba(110,70,35,${Math.random() * .35})`; g.lineWidth = Math.random() * 2; g.beginPath(); const y = Math.random() * h; g.moveTo(0, y); g.bezierCurveTo(w * .3, y + 6, w * .6, y - 6, w, y + 3); g.stroke(); } });
  const M = { door: std(0x2e3d4f, { roughness: .35, clearcoat: .6 }), body: std(0xf1eee8, { roughness: .6 }), top: std(0xffffff, { map: oak, roughness: .4, clearcoat: .3 }), steel: std(0xd0d4d8, { metalness: .9, roughness: .25 }), black: std(0x141618, { roughness: .2, clearcoat: 1 }), wall: std(0xe9e4da, { roughness: .9, transparent: true }), tile: std(0xffffff, { roughness: .15, clearcoat: 1, transparent: true }) };
  const lineM = new T.LineBasicMaterial({ color: 0xcfe2ff, transparent: true });
  const parts = [];
  const add = (w, h, d, x, y, z, mat, dir) => {
    const g = new T.BoxGeometry(w, h, d), m = new T.Mesh(g, mat.clone()); m.material.transparent = true;
    const e = new T.LineSegments(new T.EdgesGeometry(g), lineM); const grp = new T.Group(); grp.add(m, e); grp.position.set(x, y, z); scene.add(grp);
    parts.push({ grp, m, home: new T.Vector3(x, y, z), dir: new T.Vector3(...dir), d: rr(0, .3) }); return grp;
  };
  // walls (L shape)
  add(10, 5, .2, 0, 2.5, -3.1, M.wall, [0, 0, -2]); add(.2, 5, 6, -5.1, 2.5, 0, M.wall, [-2, 0, 0]);
  // base run along back wall: 6 units
  for (let i = 0; i < 6; i++) { const x = -4.2 + i * 1.2; add(1.15, 1.6, 1.2, x, .9, -2.3, M.body, [0, -.6, .3]); add(1.1, 1.45, .05, x, .95, -1.68, M.door, [0, 0, 2.2 + (i % 2) * .6]); add(.4, .05, .06, x, 1.5, -1.62, M.steel, [0, 0, 3]); }
  // base run along left wall
  for (let i = 0; i < 3; i++) { const z = -.9 + i * 1.2; add(1.2, 1.6, 1.15, -4.3, .9, z, M.body, [-.4, -.6, 0]); add(.05, 1.45, 1.1, -3.68, .95, z, M.door, [2.4, 0, 0]); }
  // worktops
  add(7.3, .12, 1.3, -.7, 1.78, -2.3, M.top, [0, 1.6, 0]); add(1.3, .12, 3.6, -4.3, 1.78, .3, M.top, [0, 1.8, 0]);
  // sink, tap, hob
  add(1, .06, .6, -2.4, 1.86, -2.25, M.steel, [0, 2.6, 0]); const tap = add(.08, .6, .08, -2.4, 2.15, -2.75, M.steel, [0, 3.2, 0]);
  add(.9, .03, .6, .6, 1.86, -2.25, M.black, [0, 2.9, 0]);
  // tall fridge unit at the end
  add(1.2, 4, 1.2, 3.6, 2, -2.3, M.body, [2, 0, 0]); add(1.1, 3.8, .05, 3.6, 2, -1.68, M.door, [3, 0, 1]);
  // wall cabinets
  for (let i = 0; i < 4; i++) { const x = -3.6 + i * 1.2 + (i > 1 ? 1.2 : 0); add(1.15, 1.2, .7, x, 3.8, -2.65, M.body, [0, 1.4, .2]); add(1.1, 1.1, .05, x, 3.8, -2.28, M.door, [0, 1.6, 1.6]); }
  // extractor and splashback tiles
  add(1, .9, .6, .6, 3.75, -2.7, M.steel, [0, 2, 0]);
  for (let i = 0; i < 14; i++) for (let j = 0; j < 3; j++) add(.48, .3, .03, -4.3 + i * .5, 2.05 + j * .32, -2.98, M.tile, [0, 0, rr(.8, 2)]);
  // pendant lights
  const lamps = [];
  for (let i = 0; i < 3; i++) { const l = add(.36, .3, .36, -2.4 + i * 1.5, 4.4, 0, M.black, [0, 2, 0]); const pl = new T.PointLight(0xffd29a, 0, 6, 1.5); pl.position.set(0, -.3, 0); l.add(pl); lamps.push(pl); }
  // dimension lines
  const dim = new T.Group(); scene.add(dim);
  const dl = (a, b) => { const g = new T.BufferGeometry().setFromPoints([a, b]); dim.add(new T.Line(g, new T.LineDashedMaterial({ color: 0xf2b45a, dashSize: .2, gapSize: .12, transparent: true }))); dim.children.at(-1).computeLineDistances(); };
  dl(new T.Vector3(-4.8, .02, -1), new T.Vector3(4.2, .02, -1)); dl(new T.Vector3(-3.3, .02, -2.9), new T.Vector3(-3.3, .02, 2.2)); dl(new T.Vector3(4.6, 0, -1.6), new T.Vector3(4.6, 4, -1.6));

  const sheet = document.getElementById('sheet'); let lastSh = 0; const v = new T.Vector3();
  S.run(dt => {
    const ex = S.p.ex, so = S.p.solid;
    scene.background.copy(bg).lerp(room, 0); 
    for (const p of parts) { const k = ease(clamp((ex - p.d) / .7)); v.copy(p.dir).multiplyScalar(k * 1.6); p.grp.position.copy(p.home).add(v); p.m.material.opacity = so; p.m.visible = so > .01; }
    lineM.opacity = lerp(1, .12, so); dim.children.forEach(l => l.material.opacity = 1 - so);
    floor.material.opacity = so * .9; grid.material.opacity = lerp(.9, .25, so);
    lamps.forEach(l => l.intensity = so * 6);
    const sh = Math.round(S.p.sh); if (sh !== lastSh) { lastSh = sh; sheet.textContent = String(sh).padStart(2, '0'); }
    const a = S.p.a + S.eye.x * .2, ox = S.p.ox ?? 0;
    cam.position.set(Math.sin(a) * S.p.r + ox * Math.cos(a), S.p.y + S.eye.y, Math.cos(a) * S.p.r - ox * Math.sin(a));
    cam.lookAt(ox * Math.cos(a), S.p.ty, -ox * Math.sin(a));
  });
}
