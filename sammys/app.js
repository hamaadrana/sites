import { T, stage, phone, still, lerp, clamp, ease, damp, PI, rr, std, tex, wa } from '../vendor/kit.js';
import { i18n, picked, photo } from '../vendor/i18n.js';

const D = {
  en: { langName: 'English', title: "Sammy's Bakeshop | Muscat", skip: 'Skip to your order', navOrder: 'Order', navLove: 'Reviews', navVisit: 'Find us',
    kicker: 'Filipino bakeshop · Muscat', h1: 'Warm pandesal, all day long', lede: 'Soft rolls, ube everything and proper empanadas, baked behind Aster Hospital from 7 in the morning until midnight.', hint: 'Tap anywhere to bake another tray',
    h2basket: 'Fill your bag', legItem: 'Pick one to see it up close', iPan: 'Pandesal', iUbe: 'Ube cheese pandesal', iEns: 'Ensaymada', iEmp: 'Chicken empanada', pieces: 'pieces', less: 'Fewer', more: 'More', send: 'Order on WhatsApp',
    aPan: 'The everyday roll. Soft inside, a little sweet, rolled in breadcrumbs.', aUbe: 'Purple yam dough with a cube of cheese melting in the middle. The one everybody asks for.', aEns: 'A buttery spiral, brushed with butter and covered in sugar and grated cheese.', aEmp: 'Golden half moons, crimped by hand and filled with chicken.',
    say: (n, i) => `You're asking for ${n} × ${i}. We'll confirm when it's ready.`, msg: (n, i) => `Hi Sammy's! I'd like ${n} × ${i}. When can I pick it up?`,
    h2love: "Muscat's go-to bakeshop", q1: '“We love the ube cheese pandesal paired with the iced ube latte with condensed milk, it’s the perfect combo.”', q2: '“Their chicken empanada is a must try item.”', c1: 'Google review', rate: '4.9 stars from 1,450 Google reviews',
    h2visit: 'Open 7 AM to midnight, every day', addr: 'Behind Aster Hospital, Muscat', talabat: 'also on talabat', note: "Concept website, built with details from the bakeshop's public listings." },
  ar: { langName: 'عربي', title: 'مخبز سامي | مسقط', skip: 'انتقل إلى الطلب', navOrder: 'اطلب', navLove: 'آراء الزبائن', navVisit: 'موقعنا',
    kicker: 'مخبز فلبيني · مسقط', h1: 'بانديسال دافئ طوال اليوم', lede: 'خبز طري، وكل ما يخطر ببالك من الأوبي، وإمبانادا حقيقية. نخبزها خلف مستشفى أستر من السابعة صباحاً حتى منتصف الليل.', hint: 'اضغط في أي مكان لنخبز صينية جديدة',
    h2basket: 'املأ كيسك', legItem: 'اختر صنفاً لتراه عن قرب', iPan: 'بانديسال', iUbe: 'بانديسال الأوبي بالجبن', iEns: 'إنسايمادا', iEmp: 'إمبانادا الدجاج', pieces: 'قطع', less: 'أقل', more: 'أكثر', send: 'اطلب عبر واتساب',
    aPan: 'الخبز اليومي. طري من الداخل، حلو قليلاً، ومغطى بفتات الخبز.', aUbe: 'عجينة البطاطا البنفسجية وفي قلبها مكعب جبن يذوب. الصنف الذي يسأل عنه الجميع.', aEns: 'لفّة زبدة حلزونية، مدهونة بالزبدة ومغطاة بالسكر والجبن المبشور.', aEmp: 'أنصاف أقمار ذهبية، مثنية الأطراف باليد ومحشوة بالدجاج.',
    say: (n, i) => `طلبك: ${n} × ${i}. سنؤكد لك عندما يكون جاهزاً.`, msg: (n, i) => `مرحباً مخبز سامي! أريد ${n} × ${i}. متى يمكنني استلامه؟`,
    h2love: 'المخبز المفضل في مسقط', q1: '«نحب بانديسال الأوبي بالجبن مع لاتيه الأوبي المثلج بالحليب المكثف، مزيج مثالي.»', q2: '«إمبانادا الدجاج عندهم لازم تجربها.»', c1: 'تقييم على Google', rate: '4.9 نجوم من 1,450 تقييماً على Google',
    h2visit: 'مفتوح من 7 صباحاً حتى منتصف الليل، كل يوم', addr: 'خلف مستشفى أستر، مسقط', talabat: 'ومتوفر على طلبات', note: 'موقع تجريبي، مبني على المعلومات المنشورة عن المخبز.' }
};
const L = i18n(D, ['en', 'ar']);

const PICS = ['gps-cs-s/ALf8eb5h81hf1TIgX0NcneL9OPAW_K7elaXWCKr6dDeaaozVdrZGEHuB4_e2mYpbrdzwt1AcWtdV-ZmEdv8EdtXRqBBXX9PWVrh-iVTYCjuN3Wzxuqnv-mL8PYAdDKt3fSGfM7XmKuT3', 'gps-cs-s/ALf8eb6mJsHR-4vAEIf9sZcEP-wXDEit4pIYi8i7J6qzMpvdEdnJB8iLbAmXURhNGB41nWLDA8K0K6n2FOlAZqnG1ssP0kr7JhaRWhRYQNYfebd6jvnIzBwuJtogIcDeZDEx0C7oygRJ', 'gps-cs-s/ALf8eb5Ai4lBDzX9RT6IhkeHls1BoGJEU8lnYk-Jg0Xz44o8DAs1BLRKyvyIIkltNfJqhS90qEVMJ_1WMu3evTD9rw1f-BYR0C8buulOzcGeRWW-AbqPnAnEi-qtUhu7rILnuEepJRDKaw', 'gps-cs-s/ALf8eb5_ouwfwTVl4-uEwGpGoBDY_QjFetejMJm0MPt0uEcTmhjAQkWC46MkVRPZyp_Rn_B0Jh_uc8dw4y0PaUkLhU18pFYBYakfyJhhkWoMVn3Op8k2Vb4_HHLteO-KIj7fp595JCDV'];
document.getElementById('pics').innerHTML = PICS.map((p, i) => `<img src="${photo(p, 400)}" alt="" loading="lazy" style="--r:${[-4, 3, -2, 5][i]}deg" onerror="this.remove()">`).join('');

const form = document.getElementById('form'), out = document.getElementById('n'); let n = 6, item = 'pandesal';
const ABOUT = { pandesal: 'aPan', ube: 'aUbe', ens: 'aEns', emp: 'aEmp' };
function order() {
  item = new FormData(form).get('item'); const name = picked(form, 'item'); out.value = out.textContent = n;
  document.getElementById('about').textContent = L.t(ABOUT[item]);
  document.getElementById('say').textContent = D[L.lang].say(n, name);
  document.getElementById('send').href = wa('96894675800', D[L.lang].msg(n, name));
}
form.addEventListener('change', order); addEventListener('lang', order);
document.getElementById('minus').onclick = () => { n = Math.max(1, n - 1); order(); };
document.getElementById('plus').onclick = () => { n = Math.min(60, n + 1); order(); };
order();

const S = stage({
  fov: 34,
  poses: phone ? {
    hero: { z: 15, rain: 1, show: 0, sx: 0, sy: 4, cy: 0 }, basket: { z: 15, rain: .25, show: 1, sx: 0, sy: 3.3, cy: 0 }, love: { z: 15, rain: 1, show: 0, sx: 0, sy: 9, cy: 1 }, visit: { z: 15, rain: .6, show: 0, sx: 0, sy: 9, cy: 2 }
  } : {
    hero: { z: 13, rain: 1, show: 0, sx: -3, sy: 6, cy: 0 }, basket: { z: 13, rain: .25, show: 1, sx: -3.1, sy: 0, cy: 0 }, love: { z: 13, rain: 1, show: 0, sx: 3, sy: 7, cy: 1 }, visit: { z: 13, rain: .6, show: 0, sx: 3, sy: 7, cy: 2 }
  },
  studio: { bg: 0xfff0dc, lights: [[0xffffff, 5, [-4, 6, 4], 4, 4], [0xffe2b8, 3, [5, 1, 3], 2, 6], [0x8a4fbf, 1, [0, -5, 0], 9, 9]] }
});
if (S) go(S);

function crumbs(base, dots, k = 1400) {
  return tex(256, 256, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h * .35, 10, w / 2, h / 2, w * .7); gr.addColorStop(0, base[0]); gr.addColorStop(1, base[1]); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < k; i++) { g.fillStyle = dots[i % dots.length]; g.globalAlpha = rr(.3, .9); g.fillRect(rr(0, w), rr(0, h), rr(1, 3.5), rr(1, 3.5)); }
  });
}

function go(S) {
  const { scene, cam } = S, bg = new T.Color('#fff4e0'), c = new T.Color(); scene.background = bg;
  scene.add(new T.HemisphereLight(0xfff6ea, 0x9b6bc4, 1.4)); const sun = new T.DirectionalLight(0xffffff, 2.2); sun.position.set(-3, 8, 6); scene.add(sun);
  const PAN = std(0xffffff, { map: crumbs(['#f0b766', '#b8702c'], ['#f6d79c', '#8a4d1c', '#e8b06a']), roughness: .85 });
  const UBE = std(0xffffff, { map: crumbs(['#9d63d1', '#5b2a86'], ['#c9a2ea', '#3d1760', '#b484dc']), roughness: .8 });
  const bun = new T.SphereGeometry(1, 28, 20); bun.scale(1, .7, 1);
  const cheese = std(0xffc93c, { roughness: .4, clearcoat: .5 });

  // A rain of buns with a little physics: gravity, a floor, and they push each other apart.
  const N = phone ? 34 : 58, buns = [], drop = (b, hi) => { b.p.set(rr(-7, 7), hi ? rr(7, 16) : rr(4, 14), rr(-3, 1.5)); b.v.set(rr(-.5, .5), 0, 0); };
  for (let i = 0; i < N; i++) {
    const ube = i % 3 === 0, m = new T.Mesh(bun, ube ? UBE : PAN), s = rr(.42, .6); m.scale.setScalar(s);
    if (ube) { const k = new T.Mesh(new T.BoxGeometry(.45, .3, .45), cheese); k.position.y = .62; k.rotation.y = rr(0, 3); m.add(k); }
    const b = { m, s, p: new T.Vector3(), v: new T.Vector3(), r: rr(0, 6), spin: rr(-1, 1) }; drop(b, false); b.p.y = rr(-1, 14); buns.push(b); scene.add(m);
  }
  const pile = new T.Group(); scene.add(pile); buns.forEach(b => pile.add(b.m));
  addEventListener('pointerdown', e => { if (e.target.closest('a,button,label,input,form')) return; const far = [...buns].sort((a, b) => a.p.y - b.p.y).slice(0, 8); far.forEach(b => drop(b, true)); });

  // Showcase: one of four, big, turning slowly
  const show = new T.Group(); scene.add(show); const items = {};
  items.pandesal = new T.Group(); for (let i = 0; i < 3; i++) { const m = new T.Mesh(bun, PAN); m.position.set((i - 1) * 1.7, i === 1 ? .35 : 0, i === 1 ? .5 : 0); m.scale.setScalar(.95); items.pandesal.add(m); }
  items.ube = new T.Group(); { const m = new T.Mesh(bun, UBE); m.scale.setScalar(1.6); items.ube.add(m); const k = new T.Mesh(new T.BoxGeometry(.8, .45, .8), cheese); k.position.y = .98; k.rotation.set(.1, .5, .05); items.ube.add(k); }
  items.ens = new T.Group(); {
    const pts = []; for (let i = 0; i <= 160; i++) { const a = i / 160 * PI * 5, r = .25 + i / 160 * 1.35; pts.push(new T.Vector3(Math.cos(a) * r, .55 - i / 160 * .45, Math.sin(a) * r)); }
    const m = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 400, .32, 14), std(0xe9b35e, { roughness: .55, clearcoat: .6 })); items.ens.add(m);
    const g = new T.BoxGeometry(.07, .07, .07), sug = new T.InstancedMesh(g, std(0xffffff, { roughness: .3 }), 500), M = new T.Matrix4();
    for (let i = 0; i < 500; i++) { const a = rr(0, 6.3), r = Math.sqrt(rr(.02, 1)) * 1.6; M.makeRotationY(rr(0, 3)); M.setPosition(Math.cos(a) * r, .9 - r * .26 + rr(0, .05), Math.sin(a) * r); sug.setMatrixAt(i, M); sug.setColorAt(i, c.set(i % 4 ? '#ffffff' : '#ffd24a')); }
    items.ens.add(sug);
  }
  items.emp = new T.Group(); {
    const shell = new T.CylinderGeometry(1.5, 1.5, .5, 48, 1, false, 0, PI); shell.scale(1, 1, 1); const p = shell.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), d = Math.hypot(x, z) / 1.5; p.setY(i, p.getY(i) * (1 - d * d * .85) + (p.getY(i) > 0 ? .25 * (1 - d * d) : 0)); }
    shell.computeVertexNormals(); const gold = std(0xe2a04a, { roughness: .5, clearcoat: .4 }); items.emp.add(new T.Mesh(shell, gold));
    for (let i = 0; i <= 14; i++) { const a = i / 14 * PI, k = new T.Mesh(new T.TorusGeometry(.12, .07, 8, 14), gold); k.position.set(Math.sin(a) * 1.5, 0, Math.cos(a) * 1.5); k.rotation.y = a; items.emp.add(k); }
    items.emp.rotation.x = .5;
  }
  for (const k in items) { items[k].visible = false; show.add(items[k]); }
  let cur = null, pop = 0;

  const night = new T.Color('#2c1840'), day = new T.Color('#fff4e0'), lav = new T.Color('#f1e4fb');
  S.run(dt => {
    const rtl = L.rtl() ? -1 : 1;
    bg.copy(day).lerp(lav, S.w('basket') + S.w('love') * .6).lerp(night, S.w('visit') * .92); scene.background = bg;
    document.body.classList.toggle('dusk', S.w('visit') > .5);
    cam.position.set(S.eye.x * .4, S.eye.y * .3 + .5, S.p.z); cam.lookAt(0, .3, 0);
    const H = Math.tan(17 * PI / 180) * S.p.z, W = H * cam.aspect, floor = -H + .7, mx = S.eye.x * W, my = S.eye.y * H, rain = S.p.rain;
    pile.visible = rain > .02;
    if (pile.visible) {
      const g = still ? 0 : 14;
      for (const b of buns) { b.v.y -= g * dt; b.p.addScaledVector(b.v, dt); if (b.p.y < floor + b.s * .7) { b.p.y = floor + b.s * .7; b.v.y = -b.v.y * .35; b.v.x *= .92; } }
      for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
        const a = buns[i], b = buns[j], dx = b.p.x - a.p.x, dy = (b.p.y - a.p.y) * 1.3, dz = b.p.z - a.p.z, d = Math.hypot(dx, dy, dz), m = (a.s + b.s) * .95;
        if (d < m && d > 1e-4) { const k = (m - d) / d * .5; a.p.x -= dx * k; a.p.y -= dy * k * .6; b.p.x += dx * k; b.p.y += dy * k * .6; a.p.z -= dz * k; b.p.z += dz * k; }
      }
      for (const b of buns) {
        b.p.x = clamp(b.p.x, -W * 1.05, W * 1.05); const dx = b.p.x - mx, dy = b.p.y - my, d = dx * dx + dy * dy; if (d < 2.5) { b.v.x += dx * dt * 6; b.v.y += Math.max(0, dy) * dt * 6; }
        b.m.position.copy(b.p); b.m.position.y += (1 - rain) * -8; b.m.rotation.set(Math.sin(b.r) * .2, b.r + S.t * .1 * b.spin, Math.cos(b.r) * .15);
      }
    }
    show.visible = S.p.show > .01;
    if (show.visible) {
      if (item !== cur) { if (cur) items[cur].visible = false; cur = item; items[cur].visible = true; pop = 0; }
      pop = damp(pop, 1, 6, dt); const s = ease(S.p.show) * (phone ? .7 : 1) * (.6 + .4 * ease(pop));
      show.scale.setScalar(s); show.position.set(S.p.sx * rtl * clamp(cam.aspect / 1.6, .7, 1.1), S.p.sy, 0); show.rotation.set(.35 + S.eye.y * .2, S.t * .5 + S.eye.x * .6 + (1 - pop) * 3, 0);
    }
  });
}
