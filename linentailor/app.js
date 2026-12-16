import { T, stage, phone, still, lerp, clamp, ease, damp, PI, rr, std, tex, wa } from '../vendor/kit.js';
import { i18n, picked, photo } from '../vendor/i18n.js';

const D = {
  en: { langName: 'English', title: 'Linen & Tailor | Bespoke suits, Al Araimi Complex, Muscat', skip: 'Skip to booking a fitting', navCraft: 'The process', navCloth: 'Choose your cloth', navVisit: 'Visit',
    h1: 'Cut for you.<br><em>Only you.</em>', lede: 'Bespoke suits for men and women, measured, cut and fitted by hand in Qurum, Muscat.', hint: 'Move your cursor through the cloth',
    s1h: 'Measure', s1: 'Twenty or so measurements, and a conversation about how you stand, sit and move.', s2h: 'Trial fitting', s2: 'We call you back for a trial and adjust until it sits right. Then we adjust again if you want.', s3h: 'Finish', s3: 'Pressed, finished and ready. Fast, without cutting corners.',
    h2cloth: 'Choose your cloth', legCloth: 'Cloth', cNavy: 'Navy wool', cChar: 'Charcoal pinstripe', cLinen: 'Sand linen', cOlive: 'Olive herringbone', legFor: 'For', fMen: "Men's suit", fWomen: "Women's suit", legFit: 'Fit', fSlim: 'Slim', fClassic: 'Classic', fRelaxed: 'Relaxed',
    send: 'Book a fitting on WhatsApp', clothNote: "These are a starting point. In the shop you'll see and feel the full range of fabrics.",
    msg: (c, f, t) => `Hello Linen & Tailor. I'd like to book a fitting for a ${f.toLowerCase()} in ${c.toLowerCase()}, ${t.toLowerCase()} fit. When are you free?`,
    h2love: 'Five stars, sixty times over', q1: '“Fantastic work they\'ve done with such a limited amount of time. They managed to call me back for trial and made changes when I wanted them to.”', q2: '“I had trouble finding a professional tailor for women’s suits. Very pleased with the work on my two suits.”', cite: 'Google review',
    h2visit: 'Al Araimi Complex, first floor', h1t: 'Saturday to Thursday, 10 AM to 1:30 PM and 4 to 9:30 PM', h2t: 'Friday, 4 to 9:30 PM', addr: '1st floor, Al Araimi Complex, Qurum, Muscat', note: "Concept website, built with details from the tailor's public listings." },
  ar: { langName: 'عربي', title: 'لينن آند تيلور | تفصيل البدلات، مجمع العريمي، مسقط', skip: 'انتقل إلى حجز موعد القياس', navCraft: 'طريقتنا', navCloth: 'اختر القماش', navVisit: 'زورونا',
    h1: 'مفصّلة لك.<br><em>لك وحدك.</em>', lede: 'بدلات مفصّلة للرجال والنساء، نأخذ مقاساتها ونقصّها ونضبطها يدوياً في القرم، مسقط.', hint: 'حرّك المؤشر عبر القماش',
    s1h: 'القياس', s1: 'نحو عشرين قياساً، وحديث عن طريقة وقوفك وجلوسك وحركتك.', s2h: 'البروفة', s2: 'نتصل بك لموعد البروفة ونعدّل حتى تجلس البدلة كما يجب. ونعدّل مرة أخرى إن أردت.', s3h: 'التشطيب', s3: 'مكوية ومشطّبة وجاهزة. بسرعة، ومن دون اختصار في الجودة.',
    h2cloth: 'اختر قماشك', legCloth: 'القماش', cNavy: 'صوف كحلي', cChar: 'فحمي مقلّم', cLinen: 'كتان رملي', cOlive: 'زيتوني متعرّج', legFor: 'لمن', fMen: 'بدلة رجالية', fWomen: 'بدلة نسائية', legFit: 'القَصّة', fSlim: 'ضيّقة', fClassic: 'كلاسيكية', fRelaxed: 'واسعة',
    send: 'احجز موعد قياس عبر واتساب', clothNote: 'هذه مجرد بداية. في المحل سترى وتلمس كل الأقمشة.',
    msg: (c, f, t) => `مرحباً لينن آند تيلور. أود حجز موعد قياس لـ${f} من ${c}، بقصّة ${t}. متى يناسبكم؟`,
    h2love: 'خمس نجوم، ستين مرة', q1: '«عمل رائع في وقت قصير جداً. اتصلوا بي للبروفة وعدّلوا كل ما طلبته.»', q2: '«كنت أجد صعوبة في إيجاد خياط محترف للبدلات النسائية. سعيدة جداً ببدلتيّ.»', cite: 'تقييم على Google',
    h2visit: 'مجمع العريمي، الطابق الأول', h1t: 'من السبت إلى الخميس، 10 صباحاً حتى 1:30 ظهراً، ومن 4 حتى 9:30 مساءً', h2t: 'الجمعة، من 4 حتى 9:30 مساءً', addr: 'الطابق الأول، مجمع العريمي، القرم، مسقط', note: 'موقع تجريبي، مبني على المعلومات المنشورة عن المحل.' }
};
const L = i18n(D, ['en', 'ar']);
const PICS = ['gps-cs-s/ALf8eb4rafT2kBStW9u7p-4d72W-ZUQQUflkOu7uDcGHstiKCoC1lppeJQ3VMIOBFbpRQOVXMXTe6hWHDYPHuoBOctJK1fay_R0X7Z4-PEqkb8KqiaknkSs3FxbavH3fzazMeMuJVeI5zO6-AWO0', 'gps-cs-s/ALf8eb5wZJKQZtfDalhoSB9-Ac0vrZiAjR2Oyf7Y_x9ERhyY9NdabQ61OPrkbILlORs3INdAR2lN4aaWbmu_EYB_0C9JOMNlE03Mg759Yr5IUrLJ2am9f-Nyi50QnuDbps_r_SDCOT7BY6pXS_yp', 'gps-cs-s/ALf8eb6gL5fsvMUZP1XOrTjI21HduV_z_fDJbrTNzPzPpCuZ0FFD20BqYJdFlJNqMPbfIPTWTbtz5QSZca6W3l3LhLS9zRsM6NiGec6cpNNaz_dUqsVizDkXCxXJAzBktQJ95Rq8i787JTptVLcV'];
document.getElementById('pics').innerHTML = PICS.map(p => `<img src="${photo(p, 420)}" alt="" loading="lazy" onerror="this.remove()">`).join('');

const form = document.getElementById('form'); let cloth = 'navy';
const order = () => { cloth = new FormData(form).get('cloth'); document.getElementById('send').href = wa('96891934290', D[L.lang].msg(picked(form, 'cloth'), picked(form, 'for'), picked(form, 'fit'))); };
form.addEventListener('change', order); addEventListener('lang', order); order();

const weave = {
  navy: tex(512, 512, (c, w, h) => { c.fillStyle = '#2d4475'; c.fillRect(0, 0, w, h); c.lineWidth = 1.2; for (let i = -h; i < w; i += 4) { c.strokeStyle = `rgba(${i % 8 ? '255,255,255,.07' : '0,0,0,.25'})`; c.beginPath(); c.moveTo(i, 0); c.lineTo(i + h, h); c.stroke(); } }),
  char: tex(512, 512, (c, w, h) => { c.fillStyle = '#3b3e44'; c.fillRect(0, 0, w, h); for (let i = 0; i < 4000; i++) { c.fillStyle = `rgba(255,255,255,${rr(0, .06)})`; c.fillRect(rr(0, w), rr(0, h), 2, 1); } c.fillStyle = 'rgba(235,235,240,.55)'; for (let x = 0; x < w; x += 32) c.fillRect(x, 0, 1.4, h); }),
  linen: tex(512, 512, (c, w, h) => { c.fillStyle = '#d9c7a2'; c.fillRect(0, 0, w, h); for (let i = 0; i < 700; i++) { c.fillStyle = `rgba(${rr(0, 1) > .5 ? '255,250,235' : '120,95,60'},${rr(.05, .3)})`; const y = rr(0, h); c.fillRect(0, y, w, rr(.5, 2.2)); const x = rr(0, w); c.fillRect(x, 0, rr(.5, 1.8), h); } }),
  olive: tex(512, 512, (c, w, h) => { c.fillStyle = '#596043'; c.fillRect(0, 0, w, h); c.lineWidth = 2; for (let x = 0; x < w; x += 16) for (let y = -16; y < h; y += 6) { c.strokeStyle = 'rgba(0,0,0,.22)'; c.beginPath(); const d = (x / 16) % 2 ? 1 : -1; c.moveTo(x, y); c.lineTo(x + 16, y + d * 8); c.stroke(); c.strokeStyle = 'rgba(255,255,220,.08)'; c.beginPath(); c.moveTo(x, y + 3); c.lineTo(x + 16, y + 3 + d * 8); c.stroke(); } })
};
for (const k in weave) { weave[k].wrapS = weave[k].wrapT = T.RepeatWrapping; weave[k].repeat.set(2.2, 3); }

const S = stage({
  fov: 32,
  poses: phone ? {
    hero: { x: 0, y: 1.6, z: 14, ry: -.3, tape: 0, s: .72 }, craft: { x: 0, y: 2, z: 14, ry: .3, tape: 1, s: .62 }, cloth: { x: 0, y: 2.6, z: 14, ry: 0, tape: 0, s: .55 }, love: { x: 0, y: 2.6, z: 14, ry: -.2, tape: 0, s: .5 }, visit: { x: 0, y: 6, z: 14, ry: 0, tape: 0, s: .5 }
  } : {
    hero: { x: 2.6, y: 0, z: 12, ry: -.35, tape: 0, s: 1 }, craft: { x: 2.4, y: 0, z: 12, ry: .35, tape: 1, s: .95 }, cloth: { x: -2.6, y: 0, z: 12, ry: .15, tape: 0, s: 1 }, love: { x: 2.8, y: 0, z: 12, ry: -.3, tape: 0, s: .9 }, visit: { x: -3, y: 0, z: 12, ry: .3, tape: 0, s: .85 }
  },
  studio: { bg: 0x0f1b2d, lights: [[0xffffff, 4, [-4, 5, 4], 3, 4], [0xffd9a0, 2.5, [5, 2, 3], 1.5, 6], [0x203050, 1, [0, -5, 0], 9, 9]] }
});
if (S) go(S);

function go(S) {
  const { scene, cam } = S; scene.background = new T.Color('#0f1b2d');
  scene.add(new T.HemisphereLight(0xfff5e6, 0x22304a, 1.6)); const key = new T.SpotLight(0xffe8c7, 220, 30, .55, .6); key.position.set(-4, 6, 7); scene.add(key); const rim = new T.DirectionalLight(0xc9a45c, 2.2); rim.position.set(5, 2, -4); scene.add(rim);
  const rig = new T.Group(); scene.add(rig);
  const Wd = 3, Hd = 4.4, geo = new T.PlaneGeometry(Wd, Hd, phone ? 36 : 54, phone ? 52 : 78), pos = geo.attributes.position, rest = pos.array.slice();
  const mat = new T.MeshPhysicalMaterial({ map: weave.navy, roughness: .85, sheen: 1, sheenRoughness: .5, sheenColor: new T.Color('#9aa8c8'), side: T.DoubleSide });
  const cloth3 = new T.Mesh(geo, mat); cloth3.position.y = -Hd / 2 + 2.2; rig.add(cloth3);
  const brass = std(0xc9a45c, { metalness: 1, roughness: .25 }), rod = new T.Mesh(new T.CylinderGeometry(.06, .06, Wd + .8, 24), brass); rod.rotation.z = PI / 2; rod.position.y = 2.22; rig.add(rod);
  [-1, 1].forEach(s => { const k = new T.Mesh(new T.SphereGeometry(.11, 20, 16), brass); k.position.set(s * (Wd / 2 + .4), 2.22, 0); rig.add(k); });
  // A tailor's tape that winds in front of the cloth during "the process"
  const tapeTex = tex(1024, 64, (c, w, h) => { c.fillStyle = '#e8c860'; c.fillRect(0, 0, w, h); c.fillStyle = '#1a1a1a'; c.font = '600 22px Jost,sans-serif'; for (let i = 0; i <= 100; i++) { const x = i / 100 * w; c.fillRect(x, 0, 1.5, i % 10 ? (i % 5 ? 12 : 20) : 28); if (i % 10 === 0 && i) c.fillText(i, x + 3, 52); } });
  const curve = new T.CatmullRomCurve3([...Array(9)].map((_, i) => new T.Vector3(-2.6 + i * .65, Math.sin(i * .9) * .9 - .2, .35 + Math.cos(i * .9) * .35)));
  const tg = new T.PlaneGeometry(1, 1, 200, 1), tp = tg.attributes.position, up = new T.Vector3(), P = new T.Vector3(), Tn = new T.Vector3();
  for (let i = 0; i < tp.count; i++) { const u = tp.getX(i) + .5, side = tp.getY(i); curve.getPointAt(u, P); curve.getTangentAt(u, Tn); up.set(0, 1, 0).cross(Tn).cross(Tn).normalize().multiplyScalar(-.14 * side * 2); tp.setXYZ(i, P.x + up.x, P.y + up.y, P.z + up.z); }
  tg.computeVertexNormals(); const tape = new T.Mesh(tg, new T.MeshStandardMaterial({ map: tapeTex, side: T.DoubleSide, roughness: .5 })); rig.add(tape);
  const loc = new T.Vector3(), hit = { x: 0, y: -99, s: 0 }, tint = new T.Color('#ffffff');
  addEventListener('pointermove', e => { const h = S.hit(e.clientX, e.clientY, cloth3); if (h) { loc.copy(h.point); cloth3.worldToLocal(loc); hit.x = loc.x; hit.y = loc.y; hit.s = 1; } }, { passive: true });
  let cur = 'navy', fade = 1;
  S.run(dt => {
    const rtl = L.rtl() ? -1 : 1;
    cam.position.set(S.eye.x * .35, S.eye.y * .25, S.p.z); cam.lookAt(0, 0, 0);
    rig.position.set(S.p.x * rtl * clamp(cam.aspect / 1.6, .7, 1.1), S.p.y, 0); rig.rotation.y = S.p.ry * rtl; rig.scale.setScalar(S.p.s);
    if (cloth !== cur) { fade = damp(fade, 0, 14, dt); if (fade < .05) { cur = cloth; mat.map = weave[cur]; mat.needsUpdate = true; } } else fade = damp(fade, 1, 8, dt);
    mat.color.setScalar(.35 + .65 * fade);
    hit.s = damp(hit.s, 0, 1.2, dt); const t = S.t, a = still ? 0 : 1;
    for (let i = 0; i < pos.count; i++) {
      const x = rest[i * 3], y = rest[i * 3 + 1], d = (Hd / 2 - y) / Hd, dd = d * d, r2 = (x - hit.x) ** 2 + (y - hit.y) ** 2, poke = Math.exp(-r2 * 2.2) * hit.s;
      const z = a * dd * (Math.sin(x * 1.7 + t * 1.3) * .32 + Math.sin(y * 2.3 - t * .9 + x) * .14) + Math.sin(x * 4.2) * .05 * d - poke * .55 * (.4 + d) * Math.cos(Math.sqrt(r2) * 5 - t * 6);
      pos.setXYZ(i, x + a * dd * Math.sin(t * .7 + y) * .1, y - dd * .15 * Math.abs(Math.sin(t * .6)), z);
    }
    pos.needsUpdate = true; geo.computeVertexNormals();
    tape.visible = S.p.tape > .01; tape.scale.set(S.p.tape, 1, 1); tape.position.x = (1 - S.p.tape) * -1.5; tape.rotation.y = Math.sin(t * .4) * .1;
  });
}
