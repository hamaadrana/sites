import { T, stage, phone, still, lerp, clamp, ease, damp, PI, rr, std, tex, wa } from '../vendor/kit.js';
import { i18n, picked, photo } from '../vendor/i18n.js';

const D = {
  en: { langName: 'English', title: 'Sourdough Oman | Artisan bakery on 18th November St, Muscat', skip: 'Skip to reserving a loaf', navSlow: "How it's made", navRes: 'Reserve', navVisit: 'Visit',
    kicker: 'Artisan bakery &amp; café · Muscat', h1: 'Bread that takes its <i>time</i>', lede: "Flour, water, salt and a starter we feed every day. That's all. The rest is patience.",
    steps: [['Mix', 'Flour, water and a spoon of our starter. It looks like nothing yet.'], ['Fold', 'Every half hour we stretch and fold the dough by hand until it turns smooth and strong.'], ['Rest', 'Then we leave it alone, overnight, while the wild yeast does the slow work.'], ['Score', 'One quick cut with a blade, so the loaf knows where to open.'], ['Bake', 'A very hot oven. The crust cracks and sings as it cools.']],
    h2res: 'Keep one for me', resLede: "Bread sells out. Tell us what you'd like and when you'll come by, and we'll put it aside.", legWhat: 'What', wLoaf: 'A sourdough loaf', wTwo: 'Two loaves', wSweet: 'Something sweet', legWhen: 'When', nMorning: 'Morning', nAfter: 'Afternoon', nEve: 'Evening', send: 'Ask on WhatsApp',
    msg: (w, n) => `Hi Sourdough! Could you keep ${w.toLowerCase()} for me? I'll come by in the ${n.toLowerCase()}.`,
    h2cafe: 'Stay for a coffee', q1: '“Every time I visit, the vibe just lifts my mood. It’s cosy, warm.”', cite: 'Google review', rate: '4.5 stars from 523 Google reviews',
    h2visit: '18th November Street', hours: 'Every day, 7 AM to 10 PM', addr: '432 18th November St, Muscat', note: "Concept website, built with details from the bakery's public listings." },
  ar: { langName: 'عربي', title: 'سوردو عُمان | مخبز حرفي في شارع 18 نوفمبر، مسقط', skip: 'انتقل إلى حجز رغيف', navSlow: 'كيف نخبزه', navRes: 'احجز', navVisit: 'زورونا',
    kicker: 'مخبز حرفي ومقهى · مسقط', h1: 'خبز يأخذ <i>وقته</i>', lede: 'طحين، ماء، ملح، وخميرة طبيعية نطعمها كل يوم. هذا كل شيء. والباقي صبر.',
    steps: [['نعجن', 'طحين وماء وملعقة من خميرتنا. لا يبدو شيئاً بعد.'], ['نطوي', 'كل نصف ساعة نمدّ العجينة ونطويها باليد حتى تصبح ناعمة وقوية.'], ['ترتاح', 'ثم نتركها طوال الليل، والخميرة البرية تعمل ببطء.'], ['نشقّ', 'جرح واحد سريع بالشفرة، ليعرف الرغيف من أين ينفتح.'], ['نخبز', 'فرن حار جداً. القشرة تتشقق وتطقطق وهي تبرد.']],
    h2res: 'احجز لي رغيفاً', resLede: 'الخبز ينفد بسرعة. أخبرنا بما تريد ومتى ستمر، وسنحفظه لك.', legWhat: 'ماذا', wLoaf: 'رغيف سوردو', wTwo: 'رغيفان', wSweet: 'شيء حلو', legWhen: 'متى', nMorning: 'صباحاً', nAfter: 'بعد الظهر', nEve: 'مساءً', send: 'اسأل عبر واتساب',
    msg: (w, n) => `مرحباً سوردو! هل يمكنكم حفظ ${w} لي؟ سأمر ${n}.`,
    h2cafe: 'ابقَ لفنجان قهوة', q1: '«كل مرة أزوره، الأجواء ترفع معنوياتي. مكان دافئ ومريح.»', cite: 'تقييم على Google', rate: '4.5 نجوم من 523 تقييماً على Google',
    h2visit: 'شارع 18 نوفمبر', hours: 'يومياً من 7 صباحاً حتى 10 مساءً', addr: '432 شارع 18 نوفمبر، مسقط', note: 'موقع تجريبي، مبني على المعلومات المنشورة عن المخبز.' }
};
const L = i18n(D, ['en', 'ar']);
const PICS = ['gps-cs-s/ALf8eb4-lVznh0FOcejJjykF7RIBTfKeagcnqu1SFJ5MFm2Be2M-PFMwgXZhJ-SX6FhLfrjiTfXMVc3VbD5qSTtwtAGxDOQhnL2Q5KzfClaedc_DxucyBipvJ0IHAFu1PICc9gVYrT2lqg', 'gps-cs-s/ALf8eb4F4SbxcRW1pM7oMd_JhUuLThmMP8JudLC5udpb-bePVBESyqXnR65aaMquyKLlMFAr5UBDvwwM9jcBnZhFw6NmuSMpgoWUR60-OidjdZ7fNUKTqsS0tRi-w2hEvhohE7LBEW_a1kdwWleu', 'gps-cs-s/ALf8eb4dsYKoD6_QXWyjj3SbhErWhuUpYY_8Beo5xLt5BSX4mI5FkUdtxcpLMARQCbJHba1eXWe3kGOHzWNAgbWGL6mAcduNE5x3b5Ve7TcTcUSmktOKXk9BH8ZwwUs5J_E4r9ShuKiMvt_QtLM8'];
document.getElementById('pics').innerHTML = PICS.map(p => `<img src="${photo(p, 600)}" alt="" loading="lazy" onerror="this.remove()">`).join('');

const form = document.getElementById('form');
const order = () => { document.getElementById('send').href = wa('96896173040', D[L.lang].msg(picked(form, 'what'), picked(form, 'when'))); };
form.addEventListener('change', order); addEventListener('lang', order); order();
let shown = -1; const stepEl = document.getElementById('step'), stepTx = document.getElementById('stepText'), num = document.getElementById('num'), bar = document.getElementById('bar');
const showStep = i => { shown = i; const s = D[L.lang].steps[i]; stepEl.textContent = s[0]; stepTx.textContent = s[1]; num.textContent = '0' + (i + 1); };
addEventListener('lang', () => showStep(Math.max(0, shown))); showStep(0);

const S = stage({
  fov: 30,
  poses: phone ? {
    hero: { x: 0, y: 1.9, z: 13, s: .7, dark: 0 }, slow: { x: 0, y: 1.6, z: 13, s: .75, dark: 0 }, reserve: { x: 0, y: 2.8, z: 13, s: .55, dark: 0 }, cafe: { x: 0, y: 2.8, z: 13, s: .5, dark: 0 }, visit: { x: 0, y: 2.8, z: 13, s: .5, dark: 1 }
  } : {
    hero: { x: 2.2, y: -.2, z: 11, s: 1, dark: 0 }, slow: { x: 1.9, y: -.2, z: 11, s: 1.05, dark: 0 }, reserve: { x: -2.4, y: -.3, z: 11, s: .9, dark: 0 }, cafe: { x: 2.4, y: -.3, z: 11, s: .8, dark: 0 }, visit: { x: -2.4, y: -.3, z: 11, s: .85, dark: 1 }
  },
  studio: { bg: 0xf4efe6, lights: [[0xffffff, 5, [-5, 6, 3], 3, 5], [0xffd9a8, 3, [5, 3, 2], 2, 5], [0x2a1d15, .4, [0, -6, 0], 9, 9]] }
});
if (S) go(S);

function go(S) {
  const { scene, cam } = S, bg = new T.Color(), FL = new T.Color('#f4efe6'), DK = new T.Color('#2a1d15'); scene.background = bg;
  scene.add(new T.HemisphereLight(0xfff4e6, 0x6b4a33, 1.2)); const sun = new T.DirectionalLight(0xfff1dd, 2.6); sun.position.set(-4, 7, 5); scene.add(sun);
  const oven = new T.PointLight(0xff8a3d, 0, 9); oven.position.set(0, -1, 2); scene.add(oven);
  // Dough: one sphere with three morph targets: risen, scored with an ear, and fully baked spring.
  const g = new T.SphereGeometry(1, 96, 64), p = g.attributes.position, base = [], rise = [], bake = [], v = new T.Vector3();
  const noise = (x, y, z) => Math.sin(x * 5.1 + y * 2.3) * Math.sin(z * 4.7 - y * 3.1) * .5 + Math.sin(x * 11 + z * 9) * .2;
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); const n = noise(v.x, v.y, v.z), bot = v.y < -.2 ? (v.y + .2) * .75 : 0;
    base.push(v.x * 1.05 + n * .08, (v.y - bot) * .62 + n * .1 - .25, v.z * 1.05 + n * .08);
    rise.push(v.x * 1.22, (v.y - bot) * .78 - .12 + n * .02, v.z * 1.22);
    const s = v.x * .9 + v.z * .44 + Math.sin(v.z * 2.2) * .12, cut = v.y > .1 ? Math.exp(-s * s * 60) * v.y : 0, ear = v.y > .1 && s > 0 ? Math.exp(-s * s * 18) * v.y * .22 : 0;
    bake.push(v.x * 1.3 + (s > 0 ? ear * .7 : 0), (v.y - bot) * .86 - .06 - cut * .2 + ear + n * .015, v.z * 1.3);
  }
  g.morphAttributes.position = [new T.Float32BufferAttribute(rise.map((r, i) => r - base[i]), 3), new T.Float32BufferAttribute(bake.map((r, i) => r - base[i]), 3)];
  g.morphTargetsRelative = true; p.array.set(base); g.computeVertexNormals();
  const flour = tex(512, 512, (c, w, h) => { c.fillStyle = '#c9c9c9'; c.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { c.globalAlpha = rr(.1, .6); c.fillStyle = '#fff'; c.beginPath(); c.arc(rr(0, w), rr(0, h * .5), rr(.5, 3), 0, 7); c.fill(); } for (let i = 0; i < 900; i++) { c.globalAlpha = rr(.05, .25); c.fillStyle = '#555'; c.fillRect(rr(0, w), rr(0, h), rr(1, 6), 1); } });
  const mat = std(0xffffff, { map: flour, roughness: .9 }), loaf = new T.Mesh(g, mat), rig = new T.Group(); rig.add(loaf); scene.add(rig);
  const board = new T.Mesh(new T.BoxGeometry(3.6, .16, 2.6, 1, 1, 1), std(0x9c7350, { roughness: .7, map: tex(256, 256, (c, w, h) => { c.fillStyle = '#c99566'; c.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { c.strokeStyle = `rgba(90,50,20,${rr(.1, .35)})`; c.lineWidth = rr(.5, 2.5); c.beginPath(); const y = rr(0, h); c.moveTo(0, y); c.bezierCurveTo(w * .3, y + rr(-8, 8), w * .6, y + rr(-8, 8), w, y + rr(-5, 5)); c.stroke(); } }) }));
  board.position.y = -1.08; rig.add(board);
  const NP = 500, pts = new Float32Array(NP * 3); for (let i = 0; i < NP; i++) pts.set([rr(-7, 7), rr(-4, 5), rr(-4, 3)], i * 3);
  const dust = new T.Points(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(pts, 3)), new T.PointsMaterial({ color: 0xffffff, size: .05, transparent: true, opacity: .7, depthWrite: false })); scene.add(dust);
  const DOUGH = new T.Color('#f2e6cf'), CRUST = new T.Color('#9a5426'), tmp = new T.Color();
  let st = { r: 1, k: 1, b: 1 }, step = 4;
  S.run(dt => {
    const rtl = L.rtl() ? -1 : 1, q = S.w('slow') > .5 || S.a === 'slow' ? clamp(S.progress('slow') * 1.15 - .05) : (S.a === 'hero' && S.k < .5 ? 1 : 1);
    if (S.a === 'slow' || S.b === 'slow') { step = Math.min(4, Math.floor(clamp(S.progress('slow')) * 5)); bar.style.width = clamp(S.progress('slow')) * 100 + '%'; } else step = 4;
    if (step !== shown && (S.a === 'slow' || S.b === 'slow')) showStep(step);
    const goal = { r: step >= 2 ? 1 : step === 1 ? .25 : 0, k: step >= 3 ? (step >= 4 ? 1 : .55) : 0, b: step >= 4 ? 1 : 0 };
    for (const k in st) st[k] = damp(st[k], goal[k], 3, dt);
    loaf.morphTargetInfluences[0] = st.r * (1 - st.k); loaf.morphTargetInfluences[1] = st.k;
    mat.color.copy(DOUGH).lerp(CRUST, ease(st.b)); mat.roughness = lerp(.95, .7, st.b);
    oven.intensity = Math.sin(clamp(st.b) * PI) * 40;
    bg.copy(FL).lerp(DK, S.p.dark); document.body.classList.toggle('oven', S.p.dark > .5); scene.background = bg;
    rig.position.set(S.p.x * rtl * clamp(cam.aspect / 1.6, .7, 1.1), S.p.y, 0); rig.scale.setScalar(S.p.s); rig.rotation.set(.12, S.t * .12 + S.eye.x * .5, 0);
    loaf.scale.setScalar(1 + (step === 1 ? Math.sin(S.t * 4) * .02 : 0));
    cam.position.set(S.eye.x * .3, 2.6 + S.eye.y * .3, S.p.z); cam.lookAt(0, -.1, 0);
    if (!still) { for (let i = 0; i < NP; i++) { pts[i * 3 + 1] -= dt * .12; pts[i * 3] += Math.sin(S.t + i) * dt * .05; if (pts[i * 3 + 1] < -4) pts[i * 3 + 1] = 5; } dust.geometry.attributes.position.needsUpdate = true; }
    dust.material.opacity = .25 + S.w('slow') * .5;
  });
}
