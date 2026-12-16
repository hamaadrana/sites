import { T, stage, phone, still, lerp, clamp, ease, damp, PI, rr, std, tex, wa } from '../vendor/kit.js';
import { i18n, picked, photo } from '../vendor/i18n.js';

const D = {
  en: { langName: 'English', title: 'Rasha Flowers & Plants | Um Al Hassam, Manama', skip: 'Skip to choosing a plant', navPick: 'Plants', navCare: 'Care', navVisit: 'Visit',
    h1: 'Bring something alive home', lede: 'Flowers &amp; plants on Um Al Hassam Avenue, Manama. Bouquets at short notice, and the odd out-of-the-box request too.', cta: 'Find your plant',
    h2pick: 'Which one is yours?', legPlant: 'Plant', pMon: 'Monstera', pSnake: 'Snake plant', pSucc: 'Succulent trio', legHow: 'How', hPick: "I'll pick it up", hDel: 'Deliver it', hGift: 'Deliver as a gift', send: 'Ask on WhatsApp', also: "Want flowers instead? Tell us the occasion on WhatsApp and we'll make the bouquet.",
    fMon: 'Big, glossy, split leaves. Likes bright rooms and grows fast once it settles in.', fSnake: 'Nearly impossible to kill. Happy in a corner, happy with little water. Perfect for offices.', fSucc: 'Three little rosettes for a desk or a windowsill. Water once every week or two.',
    msg: (p, h) => `Hi Rasha Flowers! Do you have a ${p.toLowerCase()} available? ${h}. How much is it?`, hmsg: { p: "I'd pick it up", d: "I'd like it delivered", g: "I'd like it delivered as a gift, with a card" },
    h2care: 'Keep it happy', t1h: 'Light', t1: 'Bright, but not the afternoon sun through glass. Bahrain summers are strong.', t2h: 'Water', t2: 'Push a finger into the soil. Dry two knuckles deep? Water. Still damp? Wait.', t3h: 'Air', t3: 'AC dries leaves out. A quick mist now and then helps.',
    h2love: 'People notice the care', q1: '“Prepared a lovely bouquet at a short notice. Amazing.”', q2: '“Even out of the box requests of mine are being acknowledged and accepted.”', cite: 'Google review',
    h2visit: 'Um Al Hassam Avenue', hrs: 'Saturday to Thursday 8 AM to 10 PM, Friday 9 AM to 10 PM', addr: 'Um Al Hassam Ave, Manama, Bahrain', note: "Concept website, built with details from the shop's public listings." },
  ar: { langName: 'عربي', title: 'رشا للزهور والنباتات | أم الحصم، المنامة', skip: 'انتقل إلى اختيار نبتة', navPick: 'النباتات', navCare: 'العناية', navVisit: 'زورونا',
    h1: 'خذ معك شيئاً حياً للبيت', lede: 'زهور ونباتات في شارع أم الحصم، المنامة. باقات في وقت قصير، وحتى الطلبات غير المعتادة.', cta: 'اعثر على نبتتك',
    h2pick: 'أي واحدة تناسبك؟', legPlant: 'النبتة', pMon: 'مونستيرا', pSnake: 'نبتة الثعبان', pSucc: 'ثلاث عصاريات', legHow: 'الاستلام', hPick: 'سأستلمها بنفسي', hDel: 'توصيل', hGift: 'توصيل كهدية', send: 'اسأل عبر واتساب', also: 'تريد زهوراً بدلاً منها؟ أخبرنا بالمناسبة على واتساب ونحن نجهّز الباقة.',
    fMon: 'أوراق كبيرة لامعة ومشقوقة. تحب الغرف المضيئة وتكبر بسرعة بعد أن تتأقلم.', fSnake: 'يكاد يستحيل أن تموت. سعيدة في الزاوية وبقليل من الماء. مثالية للمكاتب.', fSucc: 'ثلاث وردات صغيرة لمكتب أو حافة نافذة. اسقها مرة كل أسبوع أو أسبوعين.',
    msg: (p, h) => `مرحباً رشا للزهور! هل لديكم ${p}؟ ${h}. كم السعر؟`, hmsg: { p: 'سأستلمها بنفسي', d: 'أريد توصيلها', g: 'أريد توصيلها كهدية مع بطاقة' },
    h2care: 'اعتنِ بها', t1h: 'الضوء', t1: 'مكان مضيء، لكن بعيداً عن شمس العصر من خلف الزجاج. صيف البحرين قوي.', t2h: 'الماء', t2: 'أدخل إصبعك في التربة. جافة لعمق عقلتين؟ اسقِها. ما زالت رطبة؟ انتظر.', t3h: 'الهواء', t3: 'المكيّف يجفف الأوراق. رشة ماء خفيفة بين حين وآخر تساعد.',
    h2love: 'الناس يلاحظون الاهتمام', q1: '«جهّزوا باقة جميلة في وقت قصير. رائع.»', q2: '«حتى طلباتي غير المعتادة يتقبّلونها وينفذونها.»', cite: 'تقييم على Google',
    h2visit: 'شارع أم الحصم', hrs: 'من السبت إلى الخميس 8 صباحاً حتى 10 مساءً، الجمعة 9 صباحاً حتى 10 مساءً', addr: 'شارع أم الحصم، المنامة، البحرين', note: 'موقع تجريبي، مبني على المعلومات المنشورة عن المحل.' }
};
const L = i18n(D, ['en', 'ar']);
const PICS = ['gps-cs-s/ALf8eb6hc8drvZn0s8DjHr_GvW7mOlBuKOOOt3ioyMhMGwVvfIrktDZolazQI0R-SxaGi8F8agbXQ5dgOiXXZy5FrnCbP6HpS8c8_kIGjl6lnE16yfZsDXpBf_LIV0sg39KF-jJb3DqxWA', 'gps-cs-s/ALf8eb73spvbC6Pnl9X24Ubfbe9KZUG_50j2w9hMIWPMnitkLyKIer7dpc86vKcWaq8FEEKRdmt-8duAyfGdFS-bmPO0jg7deEXebQrZsj-PQoMRAXVzq-bPJcn8I9d-07nPwGeY9n3rN77ppAVm', 'gps-cs-s/ALf8eb41wTY0aKjqUT1hSlYyyNHcEiRWjIVEC9orZtP-7Ah__xKhnsVfOyUxub54OaykmQbfhBOHSqW-pz0huaIzgpyE-vcfye8SHmFWcgX8Ij5mlXDrdjuy3nRENaLAIm3IbjPiU475OQ', 'gps-cs-s/ALf8eb7vzpfihyfBZ4N3nnZj1-3kmaap_m6VPYVTAOYzpcZxlNu0icfNgcWqkleivgkDIeCMoqySkMnUCyJ3ntxYQyHGuBpu9IoalY3uphO3QUfAksXPKdBEUE6MYBLwyXf5TOhZNdF5', 'gps-cs-s/ALf8eb4QhnG1jelUDLGFaWaaTLddaixFDciURQVMt7yB3TQLHOE_HeGM0q-F6lQ_xEf3espad3pk7jh0kj8I1n7ukvxouGBZ_uqbVO3RygZeDm2vEdPoG4pyK8JwYhUwUHS6TLrbn5y8lyFya0vM', 'gps-cs-s/ALf8eb6FWUd2LQu2OxjX5xCgqBNljVPlVS7NLWtJ2JgoOJCPenKCFvsIer_tjltPtrgCMZ6NYYEPQuyBXXnZbsunAxE_6CgvJFBi4pLQJK3moCmpohJ_HXQ7AjL4Xr99BgUBySc2jgvw'];
document.getElementById('pics').innerHTML = PICS.map(p => `<img src="${photo(p, 360)}" alt="" loading="lazy" onerror="this.remove()">`).join('');

const form = document.getElementById('form'); let plant = 'monstera'; const FACT = { monstera: 'fMon', snake: 'fSnake', succ: 'fSucc' };
function order() { const f = new FormData(form); plant = f.get('plant'); document.getElementById('fact').textContent = L.t(FACT[plant]); document.getElementById('send').href = wa('97339641175', D[L.lang].msg(picked(form, 'plant'), D[L.lang].hmsg[f.get('how')])); }
form.addEventListener('change', order); addEventListener('lang', order); order();

const S = stage({
  fov: 32,
  poses: phone ? {
    hero: { x: 0, y: -1.3, z: 13, s: .8, ry: 0 }, pick: { x: 0, y: 1.8, z: 13, s: .62, ry: .5 }, care: { x: 0, y: 1.8, z: 13, s: .6, ry: 1.3 }, love: { x: 0, y: 2, z: 13, s: .55, ry: 2 }, visit: { x: 0, y: 2, z: 13, s: .55, ry: 2.6 }
  } : {
    hero: { x: 3.7, y: -1.2, z: 11, s: .95, ry: 0 }, pick: { x: -2.6, y: -1, z: 11, s: 1, ry: .5 }, care: { x: 2.6, y: -1, z: 11, s: .95, ry: 1.3 }, love: { x: -2.8, y: -1, z: 11, s: .9, ry: 2 }, visit: { x: 2.8, y: -1, z: 11, s: .9, ry: 2.6 }
  },
  studio: { bg: 0x10372b, lights: [[0xffffff, 5, [-4, 6, 4], 4, 4], [0xe8ffb0, 2, [5, 2, 3], 2, 6], [0x0a2a20, 1, [0, -5, 0], 9, 9]] }
});
if (S) go(S);

function go(S) {
  const { scene, cam } = S; scene.background = new T.Color('#10372b'); scene.fog = new T.Fog('#10372b', 12, 26);
  scene.add(new T.HemisphereLight(0xf2ffe0, 0x10372b, 1.3)); const sun = new T.DirectionalLight(0xfff6d8, 2.8); sun.position.set(-4, 8, 5); scene.add(sun);
  const rig = new T.Group(); scene.add(rig);
  const L2 = pts => new T.LatheGeometry(pts.map(a => new T.Vector2(...a)), 48);
  const terra = std(0xc8693f, { roughness: .85 }), soil = std(0x3b2a1e, { roughness: 1 });
  const pot = (r = 1) => { const g = new T.Group(); g.add(new T.Mesh(L2([[0, 0], [.62 * r, 0], [.8 * r, 1.05 * r], [.92 * r, 1.12 * r], [.92 * r, 1.3 * r], [.84 * r, 1.3 * r], [.84 * r, 1.16 * r]]), terra)); const s = new T.Mesh(new T.CircleGeometry(.84 * r, 40), soil); s.rotation.x = -PI / 2; s.position.y = 1.2 * r; g.add(s); return g; };
  const leafMat = std(0x2f7d4a, { roughness: .35, clearcoat: .6, side: T.DoubleSide }), stemMat = std(0x4f8f4a, { roughness: .6 });
  const plants = {};
  { // Monstera
    const g = new T.Group(); g.add(pot()); const sh = new T.Shape(); sh.moveTo(0, 0); sh.bezierCurveTo(1.25, -.15, 1.55, 1.55, 0, 2.15); sh.bezierCurveTo(-1.55, 1.55, -1.25, -.15, 0, 0);
    [[.55, .7, .12, .2], [.75, 1.25, .1, .17], [.5, 1.7, .08, .14], [-.55, .75, .12, .2], [-.78, 1.3, .1, .17], [-.48, 1.72, .08, .14]].forEach(([x, y, a, b]) => { const h = new T.Path(); h.absellipse(x, y, a, b, 0, PI * 2, false, x > 0 ? -.5 : .5); sh.holes.push(h); });
    const lg = new T.ShapeGeometry(sh, 20), p = lg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, Math.abs(x) * .28 - y * y * .06); } lg.computeVertexNormals();
    const sway = [];
    for (let i = 0; i < 7; i++) {
      const a = i / 7 * PI * 2 + rr(-.3, .3), h = rr(1.6, 3), out = rr(.5, 1.3), top = new T.Vector3(Math.cos(a) * out, h, Math.sin(a) * out);
      g.add(new T.Mesh(new T.TubeGeometry(new T.QuadraticBezierCurve3(new T.Vector3(0, 1.15, 0), new T.Vector3(Math.cos(a) * out * .2, h * .8, Math.sin(a) * out * .2), top), 16, .045, 6), stemMat));
      const piv = new T.Group(); piv.position.copy(top); const l = new T.Mesh(lg, leafMat); l.scale.setScalar(rr(.55, .8)); piv.add(l); piv.rotation.set(rr(.6, 1.1), -a + PI / 2, 0, 'YXZ'); piv.lookAt(top.x * 3, h + .8, top.z * 3); piv.rotateX(-PI / 2 + .5); g.add(piv); sway.push([piv, rr(0, 6), piv.rotation.x]);
    }
    g.userData.sway = sway; plants.monstera = g;
  }
  { // Snake plant
    const g = new T.Group(); g.add(pot()); const band = tex(64, 256, (c, w, h) => { c.fillStyle = '#2d5a32'; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 14) { c.fillStyle = `rgba(190,220,150,${rr(.25, .5)})`; c.beginPath(); c.moveTo(0, y); for (let x = 0; x <= w; x += 8) c.lineTo(x, y + Math.sin(x * .3 + y) * 3); c.lineTo(w, y + 4); c.lineTo(0, y + 4); c.fill(); } c.fillStyle = '#d9c95a'; c.fillRect(0, 0, 4, h); c.fillRect(w - 4, 0, 4, h); });
    band.wrapS = band.wrapT = T.RepeatWrapping;
    const sh = new T.Shape(); sh.moveTo(-.2, 0); sh.quadraticCurveTo(-.26, 1.8, 0, 2.9); sh.quadraticCurveTo(.26, 1.8, .2, 0); const lg = new T.ShapeGeometry(sh, 16);
    const p = lg.attributes.position, uv = lg.attributes.uv; for (let i = 0; i < p.count; i++) { uv.setXY(i, (p.getX(i) + .26) / .52, p.getY(i) / 1.4); p.setZ(i, -Math.abs(p.getX(i)) * .5); } lg.computeVertexNormals();
    const m = std(0xffffff, { map: band, roughness: .4, clearcoat: .5, side: T.DoubleSide }), sway = [];
    for (let i = 0; i < 9; i++) { const piv = new T.Group(), a = i * 2.4, r = i ? rr(.15, .45) : 0; piv.position.set(Math.cos(a) * r, 1.15, Math.sin(a) * r); const l = new T.Mesh(lg, m); l.scale.setScalar(rr(.7, 1.05)); piv.add(l); piv.rotation.set(Math.sin(a) * rr(.05, .25), a, Math.cos(a) * rr(.05, .25)); g.add(piv); sway.push([piv, rr(0, 6), piv.rotation.x]); }
    g.userData.sway = sway; plants.snake = g;
  }
  { // Succulent trio
    const g = new T.Group(), lf = new T.SphereGeometry(1, 14, 10); lf.scale(.13, .06, .34); lf.translate(0, 0, .3); const pal = [0x8fb8a0, 0x9fb8d0, 0xa6c48a];
    [[-1.1, .55], [0, .7], [1.1, .5]].forEach(([x, s], j) => { const pg = pot(s); pg.position.x = x; g.add(pg); const ros = new T.Group(); ros.position.set(x, 1.22 * s, 0); const m = std(pal[j], { roughness: .5, clearcoat: .3 });
      for (let k = 0; k < 26; k++) { const t = k / 25, l = new T.Mesh(lf, m); l.scale.setScalar((.45 + t * .7) * s * 1.6); l.rotation.set(-(1.3 - t * 1.1), k * 2.4, 0, 'YXZ'); ros.add(l); } g.add(ros); });
    g.userData.sway = []; plants.succ = g;
  }
  for (const k in plants) { plants[k].scale.setScalar(.001); plants[k].visible = false; rig.add(plants[k]); }
  const NP = 300, pts = new Float32Array(NP * 3); for (let i = 0; i < NP; i++) pts.set([rr(-10, 10), rr(-5, 7), rr(-6, 3)], i * 3);
  const motes = new T.Points(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(pts, 3)), new T.PointsMaterial({ color: 0xc5e86c, size: .06, transparent: true, opacity: .55, depthWrite: false })); scene.add(motes);
  let yaw = 0;
  S.drag(({ dx }) => { yaw += dx * .01; });
  S.run(dt => {
    const rtl = L.rtl() ? -1 : 1;
    cam.position.set(S.eye.x * .4, 1.2 + S.eye.y * .3, S.p.z); cam.lookAt(0, 0, 0);
    rig.position.set(S.p.x * rtl * clamp(cam.aspect / 1.6, .7, 1.1), S.p.y, 0); rig.scale.setScalar(S.p.s); rig.rotation.y = S.p.ry + yaw + (still ? 0 : S.t * .08);
    for (const k in plants) { const g = plants[k], s = damp(g.scale.y, k === plant ? 1 : .001, k === plant ? 4 : 10, dt); g.scale.set(Math.min(1, s * 1.4), s, Math.min(1, s * 1.4)); g.visible = s > .01;
      if (g.visible && !still) g.userData.sway.forEach(([p, ph, x0], i) => { p.rotation.x = x0 + Math.sin(S.t * 1.1 + ph) * .04 + S.eye.x * .03; }); }
    if (!still) { for (let i = 0; i < NP; i++) { pts[i * 3 + 1] += dt * .15; pts[i * 3] += Math.sin(S.t * .5 + i) * dt * .08; if (pts[i * 3 + 1] > 7) pts[i * 3 + 1] = -5; } motes.geometry.attributes.position.needsUpdate = true; }
  });
}
