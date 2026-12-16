import { T, stage, phone, still, lerp, clamp, ease, damp, PI, rr, std, wa } from '../vendor/kit.js';
import { i18n, picked, photo } from '../vendor/i18n.js';

const D = {
  en: { langName: 'English', title: 'Sweet Sensation Bakery | Al Ghubrah, Muscat', skip: 'Skip to the cake builder', navBuild: 'Build a cake', navLove: 'Reviews', navVisit: 'Visit',
    h1: 'Cakes that look like a party', lede: 'Birthday cakes, tiered cakes and cupcakes, made fresh in North Al Ghubrah. Drag the cake to spin it.', cta: 'Design yours',
    h2build: 'Build your cake', legTiers: 'Tiers', t1: 'One', t2: 'Two', t3: 'Three', legFlavour: 'Frosting', fStraw: 'Strawberry', fVan: 'Vanilla', fChoc: 'Chocolate', fPist: 'Pistachio',
    legTop: 'On top', tCup: 'Cupcakes', tBerry: 'Berries', tCandle: 'Candles', legFor: "It's for", oBday: 'A birthday', oWed: 'A wedding', oGrad: 'A graduation', oJust: 'Just because',
    send: 'Send my cake on WhatsApp', hint: "We'll reply with the price and the earliest day it can be ready.",
    msg: (t, f, o, w) => `Hi Sweet Sensation! I'd like a ${t}-tier ${f} cake with ${o} on top, for ${w.toLowerCase()}. How much is it, and when can it be ready?`,
    h2love: '4.9 stars, and still counting', q1: '“Hands down one of the best cakes I’ve ever tasted! It was so fresh, super moist, and had the perfect level of sweetness.”', q2: '“My birthday cake was fresh, moist, and looked stunning.”', cite: 'Google review',
    h2visit: 'Open every day, 7 AM to 11:30 PM', addr: 'Building 796, Way 3812, North Al Ghubrah, Muscat', note: "Concept website, built with details from the bakery's public listings." },
  ar: { langName: 'عربي', title: 'سويت سنسيشن | الغبرة الشمالية، مسقط', skip: 'انتقل إلى تصميم الكيكة', navBuild: 'صمّم كيكتك', navLove: 'آراء الزبائن', navVisit: 'زورونا',
    h1: 'كيك يشبه الحفلة', lede: 'كيك أعياد الميلاد، كيك الطبقات والكب كيك، طازج من الغبرة الشمالية. اسحب الكيكة لتدور.', cta: 'صمّم كيكتك',
    h2build: 'صمّم كيكتك', legTiers: 'الطبقات', t1: 'واحدة', t2: 'اثنتان', t3: 'ثلاث', legFlavour: 'الكريمة', fStraw: 'فراولة', fVan: 'فانيلا', fChoc: 'شوكولاتة', fPist: 'فستق',
    legTop: 'في الأعلى', tCup: 'كب كيك', tBerry: 'توت وفراولة', tCandle: 'شموع', legFor: 'المناسبة', oBday: 'عيد ميلاد', oWed: 'زفاف', oGrad: 'تخرّج', oJust: 'بدون مناسبة',
    send: 'أرسل كيكتي عبر واتساب', hint: 'سنرد عليك بالسعر وأقرب يوم تكون فيه جاهزة.',
    msg: (t, f, o, w) => `مرحباً سويت سنسيشن! أريد كيكة من ${t} طبقات بنكهة ${f} وفوقها ${o}، والمناسبة: ${w}. كم السعر ومتى تكون جاهزة؟`,
    h2love: '4.9 نجوم، والعدد يزيد', q1: '«بلا مبالغة من أطيب الكيكات التي تذوقتها! طازجة جداً، طرية، وحلاوتها مضبوطة.»', q2: '«كيكة عيد ميلادي كانت طازجة وطرية وشكلها مذهل.»', cite: 'تقييم على Google',
    h2visit: 'مفتوح يومياً من 7 صباحاً حتى 11:30 مساءً', addr: 'مبنى 796، سكة 3812، الغبرة الشمالية، مسقط', note: 'موقع تجريبي، مبني على المعلومات المنشورة عن المخبز.' }
};
const L = i18n(D, ['en', 'ar']);
const PICS = ['gps-cs-s/ALf8eb6GAvdp0eA7yDQIACMDDDa4MpOhlyf9jdCRNB-eUVjzSnORgeIb_OkemDecsWLu_o__x0xxkXBILPkZHddXIzTgTF7iSmIz9Qk6GDDIqnYrv0ebobxbKhU9s1p6r77vTIJ00bpvpfUsB9FY', 'gps-cs-s/ALf8eb4C5XjZDwRSRreTzrp8hF2I7AIv_hnBJNxIN-N-UZ5MdXBJJsUWCmw3gN6sFoFoR4QB-Kpm6ve59xXXb0kyTvH7zB1_pSBkGbBYaI5TkaKgBFaxAFz6gkPvxwg1ouJgbc4MXr1WfSxkxRA', 'gps-cs-s/ALf8eb7EGHBfX0L0nRe8O0OwV4tMi4aXhgCTMV8TksF-906fXZzosCDUuEHayZ_Wg3R_UjouqH4QdZKsVoSeF0vkOPQ9dc_DcIGt6zqIK3OQ2PsZkLZqNKXKcskXE5_1W_dR8dUo67b4dERZZFf1', 'gps-cs-s/ALf8eb5GSnmchlFcJlaP3MnMX-cft5utkXt5YpbsfsFywGUDUSHpX8t1O7EAfZYCG-Kh0dT61MmJsUcfa7AcFOGy8hmHr2jeld3HG1OJ_afb3HW8o6Fa0hUvUvLnA5ih1AHXzHyUC5a-01Qjwzc', 'gps-cs-s/ALf8eb64hF0H93Q7imTGZ5-WRfZ9wZhpR7dwFg3_AEppnHCex4dPLUp2cVf2x1yCX2rVobyzgEIAW1vWDv8DTlDw-cHtqbtc-BtsTCmeRpZjIwHBfDe_Mad04Kdhhypml83N6ADBzrDx7LWUsK2c', 'gps-cs-s/ALf8eb7WTQN2jab7N-6Oz0OtQYHzxBIkbxOf43pRN7b6wPma9jqVkForcdXmpYk7UaFISW-uucIVv0GYIHlclTgnQBmFA1gOG7JfZbgNP9BFo01Hbj67EZtpM7G1hgFhdYO4WHQ4gZ5KIumWNT65'];
document.getElementById('pics').innerHTML = PICS.map(p => `<img src="${photo(p, 360)}" alt="" loading="lazy" onerror="this.remove()">`).join('');

const form = document.getElementById('form'); let want = { tiers: 2, flav: '#ffd1dc', top: 'cup' };
function order() {
  const f = new FormData(form); want = { tiers: +f.get('tiers'), flav: f.get('flav'), top: f.get('top') };
  document.getElementById('send').href = wa('96875025026', D[L.lang].msg(picked(form, 'tiers'), picked(form, 'flav'), picked(form, 'top'), picked(form, 'for')));
}
form.addEventListener('change', order); addEventListener('lang', order); order();

const S = stage({
  fov: 30,
  poses: phone ? {
    hero: { x: 0, y: -.9, z: 17, s: .8, tilt: .32 }, build: { x: 0, y: 2.6, z: 17, s: .62, tilt: .3 }, love: { x: 0, y: 2.8, z: 17, s: .55, tilt: .4 }, visit: { x: 0, y: 2.8, z: 17, s: .55, tilt: .45 }
  } : {
    hero: { x: 0, y: -1.6, z: 15, s: .8, tilt: .3 }, build: { x: 3.4, y: -.6, z: 15, s: 1, tilt: .28 }, love: { x: -3.4, y: -.8, z: 15, s: .8, tilt: .4 }, visit: { x: 3.6, y: -.8, z: 15, s: .8, tilt: .45 }
  },
  studio: { bg: 0xfff7f1, lights: [[0xffffff, 5, [-3, 6, 5], 4, 4], [0xffd6e2, 3, [6, 2, 2], 2, 6], [0x9ee6cf, 1.2, [-6, 0, -2], 3, 6]] }
});
if (S) go(S);

function go(S) {
  const { scene, cam } = S; scene.background = new T.Color('#fff7f1');
  scene.add(new T.HemisphereLight(0xffffff, 0xffc2d1, 1.3)); const sun = new T.DirectionalLight(0xffffff, 2.3); sun.position.set(-3, 8, 5); scene.add(sun);
  const cake = new T.Group(), spin = new T.Group(); cake.add(spin); scene.add(cake);
  const plate = new T.Mesh(new T.CylinderGeometry(2.3, 2.1, .14, 64), std(0xffffff, { roughness: .15, clearcoat: 1 })); plate.position.y = -.07; spin.add(plate);
  const frost = std(0xffd1dc, { roughness: .45, clearcoat: .3 }), sponge = std(0xffe9ef, { roughness: .6 }), drip = std(0xff8fab, { roughness: .2, clearcoat: 1 }), tgt = new T.Color(), dk = new T.Color();
  const R = [1.75, 1.25, .82], Hh = .95, tiers = [];
  R.forEach((r, i) => {
    const g = new T.Group(), body = new T.Mesh(new T.CylinderGeometry(r, r, Hh, 64), sponge); body.position.y = Hh / 2; g.add(body);
    const top = new T.Mesh(new T.CylinderGeometry(r + .03, r + .03, .16, 64), frost); top.position.y = Hh; g.add(top);
    const rim = new T.Mesh(new T.TorusGeometry(r + .02, .09, 12, 64), frost); rim.rotation.x = PI / 2; rim.position.y = Hh + .02; g.add(rim);
    const beads = new T.Mesh(new T.TorusGeometry(r + .04, .1, 10, 64), frost); beads.rotation.x = PI / 2; beads.position.y = .08; g.add(beads);
    const n = Math.round(r * 13); for (let k = 0; k < n; k++) { const a = k / n * PI * 2 + i, l = rr(.2, .55), d = new T.Mesh(new T.CapsuleGeometry(.07, l, 4, 8), drip); d.position.set(Math.cos(a) * (r + .03), Hh - l / 2, Math.sin(a) * (r + .03)); g.add(d); }
    g.userData = { y: i * Hh, s: 0 }; tiers.push(g); spin.add(g);
  });
  const crown = new T.Group(); spin.add(crown); const tops = { cup: new T.Group(), berry: new T.Group(), candle: new T.Group() };
  const COL = ['#ff6f91', '#9ee6cf', '#f7c948', '#b39ddb', '#7ec8f5', '#ffffff'];
  const cup = col => { const g = new T.Group(), w = new T.Mesh(new T.CylinderGeometry(.24, .17, .3, 18, 1, true), std(0xffffff, { color: COL[col % 6], roughness: .5, side: T.DoubleSide })); w.position.y = .15; g.add(w);
    const f = std(COL[(col + 2) % 6], { roughness: .4 }); [[.24, .1, .32], [.18, .08, .44], [.1, .06, .54]].forEach(([r, t, y]) => { const s = new T.Mesh(new T.TorusGeometry(r, t, 10, 24), f); s.rotation.x = PI / 2; s.position.y = y; g.add(s); });
    const ch = new T.Mesh(new T.SphereGeometry(.07, 12, 10), std(0xd7263d, { roughness: .2, clearcoat: 1 })); ch.position.y = .64; g.add(ch); return g; };
  for (let k = 0; k < 7; k++) { const c = cup(k), a = k / 6 * PI * 2; if (k < 6) c.position.set(Math.cos(a) * .55, 0, Math.sin(a) * .55); else c.position.y = .12; tops.cup.add(c); }
  const red = std(0xd7263d, { roughness: .3, clearcoat: .8 }), leaf = std(0x4caf50), blue = std(0x3b4cca, { roughness: .35, clearcoat: .6 });
  for (let k = 0; k < 9; k++) { const a = k / 9 * PI * 2, s = new T.Mesh(new T.ConeGeometry(.16, .34, 14), red); s.rotation.x = PI; s.position.set(Math.cos(a) * .52, .18, Math.sin(a) * .52); const l = new T.Mesh(new T.ConeGeometry(.12, .06, 6), leaf); l.position.y = -.18; s.add(l); tops.berry.add(s); }
  for (let k = 0; k < 14; k++) { const b = new T.Mesh(new T.SphereGeometry(.09, 12, 10), blue); const a = rr(0, 6.3), r = rr(0, .35); b.position.set(Math.cos(a) * r, .1, Math.sin(a) * r); tops.berry.add(b); }
  const flames = [];
  for (let k = 0; k < 5; k++) { const a = k / 5 * PI * 2, c = new T.Mesh(new T.CylinderGeometry(.045, .045, .7, 10), std(COL[k], { roughness: .4 })); c.position.set(Math.cos(a) * .45, .35, Math.sin(a) * .45); const f = new T.Mesh(new T.SphereGeometry(.07, 10, 10), new T.MeshBasicMaterial({ color: 0xffb340 })); f.scale.y = 1.8; f.position.y = .5; c.add(f); flames.push(f); tops.candle.add(c); }
  const glow = new T.PointLight(0xffa64d, 0, 4); glow.position.y = 1; tops.candle.add(glow);
  for (const k in tops) { tops[k].scale.setScalar(.001); crown.add(tops[k]); }

  // Sprinkle confetti drifting down
  const N = phone ? 160 : 320, conf = new T.InstancedMesh(new T.CapsuleGeometry(.04, .16, 3, 6), std(0xffffff, { roughness: .4 }), N), M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), P = new T.Vector3(), Z = new T.Vector3(), cc = new T.Color();
  const C = [...Array(N)].map((_, i) => ({ x: rr(-12, 12), y: rr(-8, 8), z: rr(-6, 2), v: rr(.3, .8), r: rr(0, 6), s: rr(.7, 1.3) })); C.forEach((c, i) => conf.setColorAt(i, cc.set(COL[i % 5]))); scene.add(conf);

  let yaw = .6, spinV = .25, top = 2.86;
  S.drag(({ dx, start }) => { if (start) spinV = 0; yaw += dx * .01; spinV = dx * .06; });
  S.run(dt => {
    const rtl = L.rtl() ? -1 : 1;
    cam.position.set(S.eye.x * .5, 3.2 + S.eye.y * .4, S.p.z); cam.lookAt(0, .4, 0);
    cake.position.set(S.p.x * rtl * clamp(cam.aspect / 1.65, .7, 1.1), S.p.y, 0); cake.scale.setScalar(S.p.s); cake.rotation.x = S.p.tilt - .3;
    if (!S.held) { spinV = damp(spinV, still ? 0 : .35, 1.5, dt); yaw += spinV * dt; } spin.rotation.y = yaw;
    tgt.set(want.flav); frost.color.lerp(tgt, 1 - Math.exp(-dt * 6)); dk.copy(frost.color).multiplyScalar(.82); drip.color.lerp(want.flav === '#6b3f2a' ? dk.set('#3d2218') : dk.copy(tgt).offsetHSL(0, .15, -.12), 1 - Math.exp(-dt * 6));
    let y = 0; tiers.forEach((g, i) => { const on = i < want.tiers ? 1 : 0; g.userData.s = damp(g.userData.s, on, 7, dt); const s = g.userData.s; g.visible = s > .01; g.scale.set(1, Math.max(s, .001), 1); g.position.y = y + (1 - ease(s)) * 2; y += Hh * s; });
    top = damp(top, y + .08, 8, dt); crown.position.y = top; const cr = R[Math.max(0, want.tiers - 1)] / .82; crown.scale.setScalar(Math.min(1.5, .85 + (cr - 1) * .3));
    for (const k in tops) { const s = damp(tops[k].scale.x, k === want.top ? 1 : .001, 8, dt); tops[k].scale.setScalar(s); tops[k].visible = s > .01; }
    flames.forEach((f, i) => { f.scale.set(1 + Math.sin(S.t * 13 + i) * .12, 1.8 + Math.sin(S.t * 17 + i * 2) * .3, 1); }); glow.intensity = want.top === 'candle' ? 3 + Math.sin(S.t * 15) * .5 : 0;
    C.forEach((c, i) => { if (!still) { c.y -= c.v * dt; c.r += dt * c.v * 2; } if (c.y < -8) { c.y = 8; c.x = rr(-12, 12); } P.set(c.x, c.y, c.z); E.set(c.r, c.r * .7, 0); M.compose(P, Q.setFromEuler(E), Z.setScalar(c.s)); conf.setMatrixAt(i, M); });
    conf.instanceMatrix.needsUpdate = true;
  });
}
