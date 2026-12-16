import { T, stage, phone, still, lerp, clamp, ease, damp, PI, rr, std, tex, wa } from '../vendor/kit.js';
import { i18n, picked, photo } from '../vendor/i18n.js';

const D = {
  es: { langName: 'Español', title: 'Messialunas | Bollería argentina y café de especialidad, València', skip: 'Ir al pedido', navOrder: 'Encargar', navCafe: 'Café', navVisit: 'Visitar',
    tag: 'Bollería artesanal argentina · València', h1: 'Medialunas calentitas, como en Buenos Aires', lede: 'Recién salidas del horno, con un café de especialidad al lado. En El Llano del Real.',
    h2order: 'Armá tu desayuno', legMl: 'Medialunas', half: '½ docena', dozen: '1 docena', legExtra: 'Y además', xAlf: 'Alfajores', xFac: 'Facturas', xNo: 'Nada más', legCafe: 'Café', cCortado: 'Cortado', cLatte: 'Con leche', cFiltro: 'De filtro', cNo: 'Sin café',
    send: 'Encargar por WhatsApp', sold: 'Los findes vuelan. Encargá y te las guardamos.',
    msg: (m, x, c, nx, nc) => `¡Hola Messialunas! Quería encargar ${m === '2' ? '2 medialunas' : m.toLowerCase() + ' de medialunas'}${nx ? '' : ', ' + x.toLowerCase()}${nc ? '' : ' y un café ' + c.toLowerCase()}. ¿Para cuándo lo tendrían?`,
    h2cafe: 'Y el café, de especialidad', cafeTx: 'Porque una medialuna así se merece algo mejor que un café cualquiera. Te lo preparamos al momento.',
    rate: '5,0 en 134 reseñas de Google', q1: '“Medialunas argentinas auténticas, como las que recuerdo de cuando era chico.”', q2: '“Sus medialunas de manteca: un 10 de 10. Quería una tercera, pero no pude.”', cite: 'Reseña de Google',
    h2visit: 'Plaza Profesor Tamarit Olmos, 17', dWF: 'Miércoles a viernes', dSat: 'Sábado', dSun: 'Domingo', dMT: 'Lunes y martes', closed: 'Cerrado', addr: 'El Llano del Real, 46010 València', note: 'Web de concepto, hecha con la información pública del local.' },
  en: { langName: 'English', title: 'Messialunas | Argentinian bakery & specialty coffee, València', skip: 'Skip to ordering', navOrder: 'Order', navCafe: 'Coffee', navVisit: 'Visit',
    tag: 'Argentinian artisan bakery · València', h1: 'Warm medialunas, just like in Buenos Aires', lede: 'Straight out of the oven, with a specialty coffee on the side. In El Llano del Real.',
    h2order: 'Build your breakfast', legMl: 'Medialunas', half: 'Half a dozen', dozen: 'A dozen', legExtra: 'Also', xAlf: 'Alfajores', xFac: 'Facturas', xNo: "That's all", legCafe: 'Coffee', cCortado: 'Cortado', cLatte: 'Latte', cFiltro: 'Filter', cNo: 'No coffee',
    send: 'Order on WhatsApp', sold: 'Weekends sell out fast. Order ahead and we’ll keep them for you.',
    msg: (m, x, c, nx, nc) => `Hi Messialunas! I'd like to order ${m === '2' ? '2 medialunas' : m.toLowerCase() + ' medialunas'}${nx ? '' : ', plus ' + x.toLowerCase()}${nc ? '' : ' and a ' + c.toLowerCase()}. When could it be ready?`,
    h2cafe: 'And the coffee is specialty', cafeTx: 'A medialuna like this deserves better than any old coffee. We make it fresh, right when you order.',
    rate: '5.0 from 134 Google reviews', q1: '“Authentic Argentinian croissants, just like I remember them from when I was a kid.”', q2: '“Their butter croissants: 10 out of 10. I wanted a 3rd but couldn\'t handle it.”', cite: 'Google review',
    h2visit: 'Plaza Profesor Tamarit Olmos, 17', dWF: 'Wednesday to Friday', dSat: 'Saturday', dSun: 'Sunday', dMT: 'Monday and Tuesday', closed: 'Closed', addr: 'El Llano del Real, 46010 València', note: "Concept website, built with details from the café's public listings." }
};
const L = i18n(D, ['es', 'en']);
const PICS = ['gps-cs-s/ALf8eb714hPEsIi5yljWFg0b7tBzfBtdzt3gE9zFG4I3wNXZE0D4JXT37DN2Bu2LEDsrHfqbdHFDdLGbi72KPMo5DVOO0hOAEoHsY2eZZSbo66Rm5cmxiWZXWCCwmD5zSb0fdXOs6XPwTDaZEMA', 'gps-cs-s/ALf8eb6NFm5DFOfDkSB3J6WIrOkVPgO2q-E6ZYVHfFjU5GVq_fCJ7w--LBTnV0ARpqOWO1_JidnvNzRXvFs66j4Eg9edgGn2NNo0_YZNT2SVR6G_AUK9mMxqMtlAI5nh1NqwUvjQG85LOlcc-66J', 'gps-cs-s/ALf8eb4Z_a3zDxeWahY-MHO_xmYSTwJJ3VoShbHV8Xe_eBxG21d8sS8UFUM2WAyepHYWRzs5zMcaxKnNcsXX44sGWwDCaTT0coJG5H3RIPREvkfpvJQNyeSdx1nkNSojOsWh5Yk2bEY0GAAOL_VS'];
document.getElementById('pics').innerHTML = PICS.map(p => `<img src="${photo(p, 360)}" alt="" loading="lazy" onerror="this.remove()">`).join('');
const form = document.getElementById('form'); let want = { ml: 6, ex: 'alf', cafe: 'c' };
function order() { const f = new FormData(form); want = { ml: +f.get('ml'), ex: f.get('ex'), cafe: f.get('cafe') }; document.getElementById('send').href = wa('34614540465', D[L.lang].msg(picked(form, 'ml'), picked(form, 'ex'), picked(form, 'cafe'), want.ex === 'no', want.cafe === 'n')); }
form.addEventListener('change', order); addEventListener('lang', order); order();

const S = stage({
  fov: 30,
  poses: phone ? {
    hero: { x: 0, y: 2.4, z: 15, s: .62, orbit: 1, cup: 0 }, desayuno: { x: 0, y: 3, z: 15, s: .5, orbit: 0, cup: 0 }, cafe: { x: 0, y: 2.6, z: 15, s: .55, orbit: .6, cup: 1 }, love: { x: 0, y: 3, z: 15, s: .5, orbit: 1, cup: .2 }, visita: { x: 0, y: 3, z: 15, s: .5, orbit: 1, cup: 0 }
  } : {
    hero: { x: 3, y: 0, z: 13, s: 1, orbit: 1, cup: 0 }, desayuno: { x: -3.1, y: -.2, z: 13, s: .95, orbit: 0, cup: 0 }, cafe: { x: 3, y: -.3, z: 13, s: .95, orbit: .6, cup: 1 }, love: { x: -3.2, y: 0, z: 13, s: .85, orbit: 1, cup: .2 }, visita: { x: 3.2, y: 0, z: 13, s: .85, orbit: 1, cup: 0 }
  },
  studio: { bg: 0xfdf8ef, lights: [[0xffffff, 5, [-4, 6, 4], 4, 4], [0xffe6b8, 3, [5, 2, 3], 2, 6], [0x74acdf, 1.2, [0, -5, 0], 9, 9]] }
});
if (S) go(S);

function medialuna() {
  const c = new T.CatmullRomCurve3([...Array(9)].map((_, i) => { const a = PI * (.12 + i / 8 * .76); return new T.Vector3(Math.cos(a) * 1.05, Math.sin(a) * .7 - .35, 0); }));
  const n = 90, rs = 18, g = new T.TubeGeometry(c, n, 1, rs), p = g.attributes.position, P = new T.Vector3(), V = new T.Vector3();
  for (let i = 0; i <= n; i++) { const t = i / n; c.getPointAt(t, P); const body = Math.pow(Math.sin(t * PI), .8), r = .07 + .36 * body * (1 + .1 * Math.cos(t * PI * 9)); for (let j = 0; j <= rs; j++) { const k = i * (rs + 1) + j; V.fromBufferAttribute(p, k).sub(P).multiplyScalar(r); V.z *= .8; p.setXYZ(k, P.x + V.x, P.y + V.y, P.z + V.z); } }
  g.computeVertexNormals(); return g;
}

function go(S) {
  const { scene, cam } = S; scene.background = new T.Color('#fdf8ef');
  scene.add(new T.HemisphereLight(0xfffaf0, 0x9cc4e8, 1.3)); const sun = new T.DirectionalLight(0xffffff, 2.5); sun.position.set(-3, 7, 6); scene.add(sun);
  const rig = new T.Group(); scene.add(rig);
  const glaze = std(0xffffff, { map: tex(256, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#f0b45a'); g.addColorStop(.5, '#c9782a'); g.addColorStop(1, '#f3c27a'); c.fillStyle = g; c.fillRect(0, 0, w, h); for (let i = 0; i < 400; i++) { c.fillStyle = `rgba(255,240,200,${rr(.05, .25)})`; c.fillRect(rr(0, w), rr(0, h), rr(2, 8), 1); } }), roughness: .35, clearcoat: 1, clearcoatRoughness: .25 });
  const ML = medialuna(), MAX = 12, ring = [];
  for (let i = 0; i < MAX; i++) { const m = new T.Mesh(ML, glaze); m.userData = { s: 0, ph: rr(0, 6), tilt: rr(-.4, .4) }; rig.add(m); ring.push(m); }
  // alfajor: two cookies, dulce de leche, coconut on the rim
  const alf = new T.Group(), cookie = std(0xe8c38a, { roughness: .8 }); [.24, -.24].forEach(y => { const c = new T.Mesh(new T.CylinderGeometry(.85, .85, .22, 48), cookie); c.position.y = y; alf.add(c); });
  const ddl = new T.Mesh(new T.CylinderGeometry(.83, .83, .28, 48), std(0x8b4a1c, { roughness: .3, clearcoat: .8 })); alf.add(ddl);
  const coco = new T.InstancedMesh(new T.BoxGeometry(.05, .05, .05), std(0xffffff), 300), M = new T.Matrix4(); for (let i = 0; i < 300; i++) { const a = rr(0, 6.3); M.makeRotationY(rr(0, 3)); M.setPosition(Math.cos(a) * .86, rr(-.13, .13), Math.sin(a) * .86); coco.setMatrixAt(i, M); } alf.add(coco);
  const sugar = new T.Mesh(new T.CircleGeometry(.84, 48), std(0xffffff, { roughness: 1 })); sugar.rotation.x = -PI / 2; sugar.position.y = .352; alf.add(sugar); rig.add(alf);
  // factura: a little sugar-topped bun with a cream stripe
  const fac = new T.Group(); { const b = new T.Mesh(new T.CapsuleGeometry(.4, .9, 8, 20), std(0xd99543, { roughness: .45, clearcoat: .7 })); b.rotation.z = PI / 2; b.scale.set(1, 1, .8); fac.add(b); const cr = new T.Mesh(new T.CapsuleGeometry(.12, .9, 6, 12), std(0xfff1c7, { roughness: .5 })); cr.rotation.z = PI / 2; cr.position.y = .33; fac.add(cr); } rig.add(fac);
  // cup with steam
  const cup = new T.Group(); const L2 = pts => new T.LatheGeometry(pts.map(a => new T.Vector2(...a)), 48);
  cup.add(new T.Mesh(L2([[0, 0], [.62, 0], [.8, .9], [.84, 1.05], [.78, 1.05], [.75, .92], [.58, .08], [0, .08]]), std(0xffffff, { roughness: .15, clearcoat: 1, side: T.DoubleSide })));
  const h = new T.Mesh(new T.TorusGeometry(.28, .07, 12, 30, PI * 1.2), std(0xffffff, { roughness: .15, clearcoat: 1 })); h.rotation.z = -PI * .6; h.position.set(.82, .55, 0); cup.add(h);
  const brew = new T.Mesh(new T.CircleGeometry(.76, 40), std(0xffffff, { map: tex(256, 256, (c, w, hh) => { c.fillStyle = '#6b3a1e'; c.fillRect(0, 0, w, hh); c.fillStyle = '#e9cfa6'; c.beginPath(); c.ellipse(w / 2, hh / 2, w * .3, hh * .26, 0, 0, 7); c.fill(); c.fillStyle = '#6b3a1e'; for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(w / 2, hh * .58 - i * 18, w * (.2 - i * .04), hh * .05, 0, 0, 7); c.fill(); } }), roughness: .2, clearcoat: 1 })); brew.rotation.x = -PI / 2; brew.position.y = .92; cup.add(brew);
  const sauc = new T.Mesh(L2([[0, 0], [1.3, .05], [1.35, .12], [1.25, .1], [0, .04]]), std(0xffffff, { roughness: .2, clearcoat: 1, side: T.DoubleSide })); sauc.position.y = -.05; cup.add(sauc);
  const steam = []; for (let i = 0; i < 3; i++) { const pts = [...Array(8)].map((_, k) => new T.Vector3(Math.sin(k * .9 + i * 2) * .15, 1.1 + k * .25, 0)); const s = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 40, .035, 6), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .55, depthWrite: false })); s.position.x = (i - 1) * .25; cup.add(s); steam.push(s); }
  cup.scale.setScalar(1.3); rig.add(cup);
  // sun rays of the flag, slowly turning far behind
  const rays = new T.Group(); for (let i = 0; i < 32; i++) { const r = new T.Mesh(new T.PlaneGeometry(.18, 3), new T.MeshBasicMaterial({ color: i % 2 ? 0xf6b40e : 0x74acdf, transparent: true, opacity: .12 })); r.position.y = 3.2; const piv = new T.Group(); piv.rotation.z = i / 32 * PI * 2; piv.add(r); rays.add(piv); } rays.position.z = -6; rig.add(rays);
  S.run(dt => {
    const rtl = 1, t = still ? 0 : S.t;
    cam.position.set(S.eye.x * .4, 1.4 + S.eye.y * .3, S.p.z); cam.lookAt(0, 0, 0);
    rig.position.set(S.p.x * clamp(cam.aspect / 1.6, .7, 1.1), S.p.y, 0); rig.scale.setScalar(S.p.s); rays.rotation.z = t * .05;
    const n = S.a === 'desayuno' || S.b === 'desayuno' ? want.ml : 8, o = S.p.orbit, cols = n > 6 ? 4 : n > 2 ? 3 : 2;
    ring.forEach((m, i) => {
      const u = m.userData; u.s = damp(u.s, i < n ? 1 : 0, 6 + i * .3, dt); m.visible = u.s > .01;
      const a = i / Math.max(n, 1) * PI * 2 + t * .35, orb = new T.Vector3(Math.cos(a) * 2.6, Math.sin(t * 1.2 + u.ph) * .3 + Math.sin(a) * .5, Math.sin(a) * 1.4);
      const row = Math.floor(i / cols), col = i % cols, tray = new T.Vector3((col - (cols - 1) / 2) * 1.25 - .2, .9 - row * .75, -row * .2);
      m.position.lerpVectors(tray, orb, o); m.rotation.set(lerp(-.9, u.tilt + .2, o), lerp(0, a + t * .2, o), lerp(0, Math.sin(t + u.ph) * .3, o)); m.scale.setScalar(Math.max(.001, u.s * lerp(.62, .72, o)));
    });
    const d = S.w('desayuno'), showA = want.ex === 'alf' ? d : 0, showF = want.ex === 'fac' ? d : 0;
    alf.scale.setScalar(Math.max(.001, damp(alf.scale.x, showA + (1 - d) * .0 + S.w('hero') * .8, 6, dt))); alf.visible = alf.scale.x > .02; alf.position.set(1.2 * o + .4, -1.0 + o * -.2, 1); alf.rotation.set(.6 + Math.sin(t) * .1, t * .5, 0);
    fac.scale.setScalar(Math.max(.001, damp(fac.scale.x, showF, 6, dt))); fac.visible = fac.scale.x > .02; fac.position.set(.5, -1.5, 1); fac.rotation.set(.3, t * .4, 0);
    const cs = Math.max(S.p.cup, want.cafe !== 'n' ? d * .8 : 0); cup.scale.setScalar(Math.max(.001, damp(cup.scale.x, cs * 1.3, 6, dt))); cup.visible = cup.scale.x > .02; cup.position.set(d ? -1.6 : 0, d ? -1.5 : -1, d ? 1 : 0); cup.rotation.y = .4 + S.eye.x * .4;
    steam.forEach((s, i) => { s.position.y = (t * .3 + i * .33) % 1 * .4; s.material.opacity = .5 * Math.sin(((t * .3 + i * .33) % 1) * PI); s.rotation.y = t * .5 + i; });
  });
}
