import { T, stage, phone, still, lerp, clamp, ease, damp, PI, rr, std, join, wa } from '../vendor/kit.js';
import { i18n, picked, photo } from '../vendor/i18n.js';

const D = {
  en: { langName: 'English', title: 'Al Rabat Flowers, Gifts & Chocolate | Bowsher, Muscat', skip: 'Skip to the bouquet maker', sub: 'Flowers · Gifts · Chocolate', navMake: 'Make a bouquet', navGifts: 'Gifts', navVisit: 'Visit',
    h1: 'A bouquet exactly the way you want it', lede: "Fresh flowers, chocolate and careful gift wrapping in Bowsher, Muscat. Tell us who it's for, and we'll do the rest.",
    h2make: 'Make your bouquet', legFl: 'Roses', rRed: 'Red', rBlush: 'Blush pink', rWhite: 'White', rMix: 'A happy mix', legSize: 'Size', z7: 'Small', z13: 'Medium', z21: 'Grand', legWrap: 'Wrapping', wKraft: 'Kraft paper', wBlack: 'Black', wPink: 'Soft pink', choc: 'Add a box of chocolates', send: 'Order it on WhatsApp',
    msg: (f, z, w, c) => `Hello Al Rabat! I'd like a ${z.toLowerCase()} bouquet of ${f.toLowerCase()} roses in ${w.toLowerCase()}${c ? ', with a box of chocolates' : ''}. How much would it be?`,
    h2gifts: "Big gift? We'll wrap it.", gifts: "Bring us the present, however large or oddly shaped, and we'll wrap it with ribbon and a card. Pick up a box of chocolates on the way out.",
    h2love: 'Better than the big shops', q1: '“The flowers are always fresh and there are many options. He always prepares a bouquet exactly as I want it.”', q2: '“Fresh and nicely decorated flowers, super tasty chocolates and a super nice atmosphere.”', cite: 'Google review', rate: '4.8 stars from 99 Google reviews',
    h2visit: 'Open 8 AM to 11 PM, every day', fri: 'Fridays from 8:30 AM', addr: 'Bowsher, Al Ghubrah, Muscat', note: "Concept website, built with details from the shop's public listings." },
  ar: { langName: 'عربي', title: 'الرباط للزهور والهدايا والشوكولاتة | بوشر، مسقط', skip: 'انتقل إلى تنسيق الباقة', sub: 'زهور · هدايا · شوكولاتة', navMake: 'نسّق باقتك', navGifts: 'الهدايا', navVisit: 'زورونا',
    h1: 'باقة كما تريدها تماماً', lede: 'زهور طازجة، شوكولاتة، وتغليف هدايا بعناية في بوشر، مسقط. أخبرنا لمن الهدية، ونحن نتكفّل بالباقي.',
    h2make: 'نسّق باقتك', legFl: 'الورد', rRed: 'أحمر', rBlush: 'وردي فاتح', rWhite: 'أبيض', rMix: 'ألوان مبهجة', legSize: 'الحجم', z7: 'صغيرة', z13: 'متوسطة', z21: 'كبيرة', legWrap: 'التغليف', wKraft: 'ورق كرافت', wBlack: 'أسود', wPink: 'وردي ناعم', choc: 'أضف علبة شوكولاتة', send: 'اطلبها عبر واتساب',
    msg: (f, z, w, c) => `مرحباً الرباط! أريد باقة ${z} من الورد ال${f} بتغليف ${w}${c ? '، مع علبة شوكولاتة' : ''}. كم سعرها؟`,
    h2gifts: 'هدية كبيرة؟ نغلّفها لك.', gifts: 'أحضر هديتك مهما كان حجمها أو شكلها، وسنغلّفها بشريطة وبطاقة. وخذ علبة شوكولاتة وأنت خارج.',
    h2love: 'أفضل من المحلات الكبيرة', q1: '«الزهور دائماً طازجة والخيارات كثيرة. يجهّز الباقة دائماً كما أريدها بالضبط.»', q2: '«زهور طازجة ومنسّقة بشكل جميل، شوكولاتة لذيذة جداً وأجواء رائعة.»', cite: 'تقييم على Google', rate: '4.8 نجوم من 99 تقييماً على Google',
    h2visit: 'مفتوح يومياً من 8 صباحاً حتى 11 مساءً', fri: 'الجمعة من 8:30 صباحاً', addr: 'بوشر، الغبرة، مسقط', note: 'موقع تجريبي، مبني على المعلومات المنشورة عن المحل.' }
};
const L = i18n(D, ['en', 'ar']);
const PICS = ['gps-cs-s/ALf8eb5sVTt5q0ePfAgXkUx06uYBrzw1NDHgWnqRFNx4xYJsB49Y_T18fUi3TeO9YbT3MkjtXvlXQRnx_5wIyGJBH8H-QMyYIPHMWuDTDnBx1WnLqRYxPx6bzGD1n61ITE_LKjxoQOYaFQ', 'gps-cs-s/ALf8eb5eYd58N5DXygW-wHbEQJOb_tyab82gXl1W9lIw-IsOgko7a9BSolQmp_NKFPzk3yv5Qhi2rLY66TSTsSL0zqO7R5rZifhbf5Sml1SWhwh7bwMK7LAvobruF-Dov6BXEPEJ2A9vZA', 'gps-cs-s/ALf8eb7HFVJP7e-uBfckB_rTWuMeDzFy4m90fmnXJTJlGp9US8ST9l22_JdzPRgL0AIEicDOMSoIvfisVHZtk0SImi8fdMwvUf25oBHfh_ko6WUgfdsOsLzEjv1J-qrNKRjz97T1r2YBTOavoPAj', 'gps-cs-s/ALf8eb4tV2QZlpCUyLrqsXUUmkNGFHlynVrF6jKvdOUYtxr9duhPx3ZaYHzLGMD7PQxgiigvQ4kZm1JzizBCZirGEbQg47WxmME6-r1SVpdMxbMp5pOSYMgvr6AvMsuUa8GV6k4t-R4ZlxdVvI1v'];
document.getElementById('pics').innerHTML = PICS.map(p => `<img src="${photo(p, 400)}" alt="" loading="lazy" onerror="this.remove()">`).join('');

const form = document.getElementById('form'); let want = { fl: 'red', size: 13, wrap: '#c8a27a', choc: true };
function order() {
  const f = new FormData(form); want = { fl: f.get('fl'), size: +f.get('size'), wrap: f.get('wrap'), choc: document.getElementById('choc').checked };
  document.getElementById('send').href = wa('96894456955', D[L.lang].msg(picked(form, 'fl'), picked(form, 'size'), picked(form, 'wrap'), want.choc));
}
form.addEventListener('change', order); addEventListener('lang', order); order();

const S = stage({
  fov: 30,
  poses: phone ? {
    hero: { x: 0, y: 1.3, z: 15, s: .75, box: 0 }, make: { x: 0, y: 2.6, z: 15, s: .6, box: 1 }, gifts: { x: 0, y: 2.4, z: 15, s: .55, box: 1 }, love: { x: 0, y: 7, z: 15, s: .5, box: 0 }, visit: { x: 0, y: 2.6, z: 15, s: .55, box: 0 }
  } : {
    hero: { x: 2.6, y: -.2, z: 13, s: 1, box: 0 }, make: { x: -2.8, y: -.2, z: 13, s: 1, box: 1 }, gifts: { x: 2.8, y: -.3, z: 13, s: .9, box: 1 }, love: { x: -3, y: -.3, z: 13, s: .85, box: 0 }, visit: { x: 3, y: -.3, z: 13, s: .9, box: 0 }
  },
  studio: { bg: 0xfbeae6, lights: [[0xffffff, 5, [-4, 6, 4], 4, 4], [0xffd0dc, 3, [5, 2, 3], 2, 6], [0x7a1f2b, .5, [0, -5, 0], 9, 9]] }
});
if (S) go(S);

function rose() {
  const parts = [];
  for (let k = 0; k < 22; k++) {
    const t = k / 21, s = .22 + t * .34, tilt = .05 + t * t * 1.25, g = new T.PlaneGeometry(1, 1.1, 6, 8); g.translate(0, .55, 0); const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), w = 1 - (y / 1.1) ** 2 * .25; p.setXYZ(i, x * w, y, x * x * (.9 - t * .4) - Math.max(0, y - .6) ** 2 * (1.5 * t)); }
    g.scale(s, s * (1 - t * .15), s); g.rotateX(-tilt); g.translate(0, 0, .02 + t * .16); g.rotateY(k * 2.4); parts.push(g);
  }
  const g = join(parts); g.computeVertexNormals(); return g;
}

function go(S) {
  const { scene, cam } = S; scene.background = new T.Color('#fbeae6');
  scene.add(new T.HemisphereLight(0xfff4f0, 0x7a3a44, 1.3)); const sun = new T.DirectionalLight(0xffffff, 2.4); sun.position.set(-3, 7, 6); scene.add(sun);
  const rig = new T.Group(), bq = new T.Group(); rig.add(bq); scene.add(rig);
  const MAX = 21, rm = new T.InstancedMesh(rose(), new T.MeshPhysicalMaterial({ side: T.DoubleSide, roughness: .55, sheen: 1, sheenRoughness: .4, sheenColor: new T.Color('#ffe0e8') }), MAX); bq.add(rm);
  const PAL = { red: ['#b3122e', '#9e0d27', '#c41a38'], blush: ['#f4a7b9', '#f7b8c6', '#ee97ad'], white: ['#f6f1ea', '#fffaf3', '#efe6da'], mix: ['#b3122e', '#f4a7b9', '#f6c445', '#f6f1ea', '#e86a8a'] };
  const R = [...Array(MAX)].map((_, i) => ({ s: 0, c: new T.Color(), ph: rr(0, 6) })), M = new T.Matrix4(), Q = new T.Quaternion(), P = new T.Vector3(), Z = new T.Vector3(), N = new T.Vector3(), UP = new T.Vector3(0, 1, 0);
  const leafG = new T.SphereGeometry(1, 12, 8); leafG.scale(.16, .02, .42); leafG.translate(0, 0, .38);
  const leaves = new T.InstancedMesh(leafG, std(0x3f7a4a, { roughness: .6 }), 26); for (let i = 0; i < 26; i++) { const a = i / 26 * PI * 2; M.makeRotationFromEuler(new T.Euler(-.5 + rr(-.2, .2), a, 0)); M.setPosition(Math.sin(a) * .5, -.25 + rr(-.1, .1), Math.cos(a) * .5); leaves.setMatrixAt(i, M); } bq.add(leaves);
  const paper = std(0xc8a27a, { roughness: .9, side: T.DoubleSide }), w1 = new T.Mesh(new T.ConeGeometry(1.5, 3, 7, 1, true), paper); w1.rotation.x = PI; w1.position.y = -1.55; bq.add(w1);
  const w2 = w1.clone(); w2.rotation.y = .45; w2.scale.set(.93, .97, .93); bq.add(w2);
  const ribbon = new T.Mesh(new T.TorusGeometry(.33, .07, 12, 40), std(0xc2185b, { roughness: .3, clearcoat: .8 })); ribbon.rotation.x = PI / 2; ribbon.position.y = -2.2; bq.add(ribbon);
  [-1, 1].forEach(s => { const b = new T.Mesh(new T.TorusGeometry(.22, .06, 10, 30), ribbon.material); b.scale.set(1, .55, 1); b.position.set(s * .3, -2.2, .32); b.rotation.z = s * .5; bq.add(b); });
  // Chocolate box
  const box = new T.Group(); rig.add(box); box.add(new T.Mesh(new T.BoxGeometry(1.5, .32, 1.5), std(0x3b1f16, { roughness: .4 }))); const gold = std(0xd4a84b, { metalness: 1, roughness: .3 });
  for (let i = 0; i < 9; i++) { const t = new T.Mesh(new T.SphereGeometry(.17, 18, 14), i % 2 ? gold : std(0x5a2e1e, { roughness: .35, clearcoat: .6 })); t.position.set((i % 3 - 1) * .43, .24, (Math.floor(i / 3) - 1) * .43); box.add(t); }
  box.position.set(1.7, -2.4, .8); box.rotation.y = -.5;
  // drifting petals
  const NP = phone ? 40 : 80, pg = new T.PlaneGeometry(.22, .28, 2, 2); { const p = pg.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getX(i) ** 2 * 2); pg.computeVertexNormals(); }
  const pm = new T.InstancedMesh(pg, new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: .6 }), NP); scene.add(pm);
  const PT = [...Array(NP)].map(() => ({ x: rr(-10, 10), y: rr(-7, 7), z: rr(-5, 2), v: rr(.3, .7), r: rr(0, 6) })), E = new T.Euler(), cc = new T.Color();
  let yaw = 0, last = '';
  S.drag(({ dx }) => { yaw += dx * .01; });
  S.run(dt => {
    const rtl = L.rtl() ? -1 : 1;
    cam.position.set(S.eye.x * .4, 1.6 + S.eye.y * .3, S.p.z); cam.lookAt(0, -.3, 0);
    rig.position.set(S.p.x * rtl * clamp(cam.aspect / 1.6, .7, 1.1), S.p.y, 0); rig.scale.setScalar(S.p.s);
    if (!S.held && !still) yaw += dt * .18; bq.rotation.y = yaw; bq.rotation.z = Math.sin(S.t * .8) * .03;
    const key = want.fl + want.size; if (key !== last) { last = key; R.forEach((r, i) => r.c.set(PAL[want.fl][i % PAL[want.fl].length])); }
    const n = want.size, spread = .32 + Math.sqrt(n) * .2;
    for (let i = 0; i < MAX; i++) {
      const r = R[i]; r.s = damp(r.s, i < n ? 1 : 0, 6 + i * .2, dt);
      const f = (i + .5) / n, a = i * 2.39996, rad = Math.sqrt(f) * spread, y = .45 - rad * rad * .55;
      P.set(Math.cos(a) * rad, y + Math.sin(S.t + r.ph) * .015, Math.sin(a) * rad); N.set(P.x * .9, 1, P.z * .9).normalize(); Q.setFromUnitVectors(UP, N);
      M.compose(P, Q, Z.setScalar(Math.max(.0001, r.s * (.95 + (i % 3) * .06) * (n > 13 ? .88 : 1)))); rm.setMatrixAt(i, M); rm.setColorAt(i, r.c);
    }
    rm.instanceMatrix.needsUpdate = true; rm.instanceColor.needsUpdate = true;
    const ws = .75 + spread * .45; w1.scale.set(ws, 1, ws); w2.scale.set(ws * .93, .97, ws * .93); leaves.scale.setScalar(.8 + spread * .4);
    paper.color.lerp(cc.set(want.wrap), 1 - Math.exp(-dt * 6));
    const bs = damp(box.scale.x, want.choc ? S.p.box : .001, 7, dt); box.scale.setScalar(Math.max(bs, .001)); box.visible = bs > .02;
    PT.forEach((p, i) => { if (!still) { p.y -= p.v * dt; p.x += Math.sin(S.t * .7 + i) * dt * .3; p.r += dt; } if (p.y < -7) p.y = 7; P.set(p.x, p.y, p.z); E.set(p.r, p.r * .6, p.r * .3); M.compose(P, Q.setFromEuler(E), Z.setScalar(1)); pm.setMatrixAt(i, M); pm.setColorAt(i, R[i % MAX].c); });
    pm.instanceMatrix.needsUpdate = true; pm.instanceColor.needsUpdate = true;
  });
}
