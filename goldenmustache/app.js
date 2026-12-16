import { T, stage, phone, still, lerp, clamp, ease, damp, PI, rr, std, wa } from '../vendor/kit.js';
import { i18n, picked, photo } from '../vendor/i18n.js';

const D = {
  en: { langName: 'English', title: 'Golden Mustache Barbershop for Men | Kuwait', skip: 'Skip to booking', navMenu: 'Services', navBook: 'Book', navVisit: 'Visit',
    est: 'Barbershop for men · Kuwait', h1: 'Sharp since day one', lede: 'Quick, careful cuts in a small, comfortable shop. Regulars have been coming back since 2018.',
    h2menu: 'The chair', m1: 'Haircut', m1d: 'Fade, classic or scissor cut', m2: 'Beard', m2d: 'Trim, shape and hot towel', m3: 'Facial', m3d: 'Cleanse and treatment', m4: 'The full works', m4d: 'Cut, beard and facial',
    h2book: 'Book your chair', legWhat: 'Service', legWhen: 'When', wToday: 'Today', wTom: 'Tomorrow', wWeek: 'This week', legWho: 'Barber', bAbbas: 'Abbas', bAny: 'Whoever is free', send: 'Book on WhatsApp',
    msg: (s, w, b) => `Hi Golden Mustache! I'd like to book: ${s.toLowerCase()}, ${w.toLowerCase()}, ${b === 'Abbas' ? 'with Abbas if he is free' : 'with whoever is free'}. What times do you have?`,
    h2love: '“Ask for Abbas”', q1: '“Been going there since 2018. Honestly best barbershop I have been to. The facial treatment is superb.”', q2: '“Nice, cozy place with professional barbers. Abbas did a nice job cutting my hair as I wanted and very quick.”', cite: 'Google review',
    h2visit: 'Every day, 10 AM to 11 PM', addr: 'Street 98, Kuwait', note: "Concept website, built with details from the barbershop's public listings." },
  ar: { langName: 'عربي', title: 'صالون قولدن موستاش للرجال | الكويت', skip: 'انتقل إلى الحجز', navMenu: 'الخدمات', navBook: 'احجز', navVisit: 'موقعنا',
    est: 'صالون حلاقة رجالي · الكويت', h1: 'أناقة من أول يوم', lede: 'حلاقة سريعة ودقيقة في محل صغير ومريح. زبائننا الدائمون يعودون إلينا منذ 2018.',
    h2menu: 'الكرسي', m1: 'قصة شعر', m1d: 'تدريج، كلاسيك أو بالمقص', m2: 'لحية', m2d: 'تهذيب وتحديد ومنشفة ساخنة', m3: 'تنظيف بشرة', m3d: 'تنظيف وعناية', m4: 'الباقة الكاملة', m4d: 'شعر ولحية وبشرة',
    h2book: 'احجز كرسيك', legWhat: 'الخدمة', legWhen: 'متى', wToday: 'اليوم', wTom: 'غداً', wWeek: 'هذا الأسبوع', legWho: 'الحلاق', bAbbas: 'عباس', bAny: 'أي حلاق متاح', send: 'احجز عبر واتساب',
    msg: (s, w, b) => `مرحباً قولدن موستاش! أود حجز: ${s}، ${w}، ${b === 'عباس' ? 'مع عباس إن كان متاحاً' : 'مع أي حلاق متاح'}. ما المواعيد المتوفرة؟`,
    h2love: '«اطلب عباس»', q1: '«أتردد عليهم منذ 2018. بصراحة أفضل صالون زرته. وتنظيف البشرة ممتاز.»', q2: '«مكان مريح وحلاقون محترفون. عباس قصّ شعري كما أردت وبسرعة.»', cite: 'تقييم على Google',
    h2visit: 'يومياً من 10 صباحاً حتى 11 مساءً', addr: 'شارع 98، الكويت', note: 'موقع تجريبي، مبني على المعلومات المنشورة عن الصالون.' }
};
const L = i18n(D, ['en', 'ar']);
const PICS = ['gps-cs-s/ALf8eb7SWgrI8qOBilAZBB3jyAtYWzqi5KUvHvNVOYLQUwV0hcwFK6WexlDTm7TH90BghHb3nT8GGBsklT7STcV8t7K4dSc2-lvxNOZh2Eosw-rcXTsJSRHzeOBgG0ABC7NB732Fyis', 'gps-cs-s/ALf8eb64y41IOIcfzy8RgVjkLDoQucNjJBwbr8sAu0uz2PIdQwJIkhDdIcnW9fi6AcQXA9AHzR-wGub5qDkH_SoqA6ySkESyeugawuBOap78uwmy_MLYZcULtSeo9Wo1_XFG_80YGXIuVg', 'gps-cs-s/ALf8eb6sx0hYnS9qoY4r_u_ejW-bEln4AL9zQHcuExYML0T2n-eOwXSNncvJYPk7TrMSkPpROxRAzsaj1qj95ho0YYbHqGJEWfxkL3PVCdEiiHrbaz1nLOVB56O7_569Vkl3d_RFCmiiWw'];
document.getElementById('pics').innerHTML = PICS.map(p => `<img src="${photo(p, 360)}" alt="" loading="lazy" onerror="this.remove()">`).join('');
const form = document.getElementById('form');
const order = () => { document.getElementById('send').href = wa('96551772221', D[L.lang].msg(picked(form, 'what'), picked(form, 'when'), picked(form, 'who'))); };
form.addEventListener('change', order); addEventListener('lang', order); order();

const S = stage({
  fov: 30,
  poses: phone ? {
    hero: { x: 0, y: -1.2, z: 14, s: .5, spin: 0 }, menu: { x: 0, y: 3.4, z: 14, s: .38, spin: 1 }, book: { x: 0, y: 3.4, z: 14, s: .38, spin: 2 }, love: { x: 0, y: 3.4, z: 14, s: .38, spin: 3 }, visit: { x: 0, y: .6, z: 14, s: .55, spin: 4 }
  } : {
    hero: { x: 0, y: -1.75, z: 12, s: .8, spin: 0 }, menu: { x: -4.6, y: 0, z: 12, s: .55, spin: 1 }, book: { x: 4.6, y: 0, z: 12, s: .55, spin: 2 }, love: { x: -4.6, y: 0, z: 12, s: .55, spin: 3 }, visit: { x: 0, y: -2.2, z: 12, s: .8, spin: 4 }
  },
  studio: { bg: 0x0b0a08, lights: [[0xfff3d6, 7, [-4, 5, 4], 3, 4], [0xffffff, 5, [5, 2, 3], 1.4, 6], [0xd4af37, 2, [0, -5, 2], 9, 3], [0xffe8b0, 3, [0, 6, -4], 8, 2]] }
});
if (S) go(S);

function mustache() {
  // A handlebar: two tapered tubes that sweep out and curl up at the tips, plus a soft knot in the middle.
  const c = new T.CatmullRomCurve3([[0, .02, .12], [.45, .08, .14], [1, -.02, .08], [1.55, -.2, 0], [1.95, -.12, -.04], [2.08, .16, -.04], [1.92, .36, -.02], [1.74, .24, 0], [1.8, .12, 0]].map(a => new T.Vector3(...a)));
  const n = 140, rs = 22, g = new T.TubeGeometry(c, n, 1, rs), p = g.attributes.position, P = new T.Vector3(), V = new T.Vector3();
  for (let i = 0; i <= n; i++) { const t = i / n; c.getPointAt(t, P); let r = .27 * Math.pow(1 - t, 1.25) + .018; r *= .78 + .22 * Math.min(1, t / .12); for (let j = 0; j <= rs; j++) { const k = i * (rs + 1) + j; V.fromBufferAttribute(p, k).sub(P).multiplyScalar(r); V.y *= .82; p.setXYZ(k, P.x + V.x, P.y + V.y, P.z + V.z); } }
  g.computeVertexNormals(); const l = g.clone(); l.scale(-1, 1, 1); { const ix = l.index.array; for (let i = 0; i < ix.length; i += 3) [ix[i + 1], ix[i + 2]] = [ix[i + 2], ix[i + 1]]; } l.computeVertexNormals(); const k = new T.SphereGeometry(.24, 24, 16); k.scale(1.1, .8, .7); k.translate(0, 0, .1);
  return [g, l, k];
}

function go(S) {
  const { scene, cam } = S; scene.background = new T.Color('#0b0a08');
  const gold = new T.MeshPhysicalMaterial({ color: 0xd9b54a, metalness: 1, roughness: .18, clearcoat: .6, clearcoatRoughness: .2, envMapIntensity: 1.3 });
  const m = new T.Group(); mustache().forEach(g => m.add(new T.Mesh(g, gold))); const rig = new T.Group(), tw = new T.Group(); tw.add(m); rig.add(tw); scene.add(rig); m.scale.setScalar(1.7);
  const key = new T.SpotLight(0xfff0d0, 120, 40, .4, .6); key.position.set(0, 6, 8); scene.add(key);
  // gold dust
  const NP = phone ? 260 : 520, pts = new Float32Array(NP * 3), sp = new Float32Array(NP); for (let i = 0; i < NP; i++) { pts.set([rr(-12, 12), rr(-7, 7), rr(-8, 2)], i * 3); sp[i] = rr(.1, .4); }
  const dust = new T.Points(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(pts, 3)), new T.PointsMaterial({ color: 0xf3d98b, size: .045, transparent: true, opacity: .8, blending: T.AdditiveBlending, depthWrite: false })); scene.add(dust);
  // a thin gold frame line far behind, gives depth
  const ring = new T.Mesh(new T.TorusGeometry(5.2, .015, 8, 160), new T.MeshBasicMaterial({ color: 0x6d5a1e })); ring.position.z = -4; scene.add(ring);
  let yaw = 0, vy = 0, twitch = 0, lastX = 0;
  addEventListener('pointermove', e => { twitch = Math.min(1, twitch + Math.abs(e.clientX - lastX) * .004); lastX = e.clientX; }, { passive: true });
  S.drag(({ dx }) => { vy = dx * .3; });
  S.run(dt => {
    const rtl = L.rtl() ? -1 : 1;
    cam.position.set(S.eye.x * .5, S.eye.y * .35, S.p.z); cam.lookAt(0, 0, 0);
    rig.position.set(S.p.x * rtl * clamp(cam.aspect / 1.6, .7, 1.1), S.p.y, 0); rig.scale.setScalar(S.p.s);
    vy = damp(vy, 0, 2, dt); yaw += vy * dt; twitch = damp(twitch, 0, 3, dt);
    tw.rotation.set(Math.sin(S.t * .7) * .08 + S.eye.y * -.25, yaw + S.p.spin * PI * 2 + S.eye.x * .45 + Math.sin(S.t * .5) * .15, Math.sin(S.t * 30) * .05 * twitch);
    tw.scale.set(1 + twitch * .05, 1 - twitch * .04, 1); ring.rotation.z = S.t * .05; ring.scale.setScalar(1 + Math.sin(S.t * .4) * .02);
    if (!still) { for (let i = 0; i < NP; i++) { pts[i * 3 + 1] += sp[i] * dt; if (pts[i * 3 + 1] > 7) pts[i * 3 + 1] = -7; } dust.geometry.attributes.position.needsUpdate = true; }
  });
}
