import { T, stage, phone, still, lerp, clamp, ease, damp, PI, rr, std, wa } from '../vendor/kit.js';
import { i18n, picked, photo } from '../vendor/i18n.js';

const D = {
  es: { langName: 'Español', title: 'The Brothers Barber Shop | Poblats Marítims, València', skip: 'Ir a pedir cita', navBook: 'Cita', navWhy: 'Por qué', navVisit: 'Dónde',
    hand: 'a dos calles del mar', h1: 'Sal fresco. Como la brisa.', lede: 'Barbería de barrio en Poblats Marítims. Rápidos, amables y a buen precio. Pide lo que quieras y sales con eso.', cta: 'Pedir cita',
    h2book: '¿Qué te hacemos?', legSvc: 'Servicio', sCut: 'Corte', sFade: 'Degradado', sBeard: 'Barba', sBoth: 'Corte y barba', legDay: 'Día', dToday: 'Hoy', dTom: 'Mañana', dSat: 'Sábado', legTime: 'Hora', tAm: 'Mañana (9:30–14)', tPm: 'Tarde (16:30–21)', send: 'Escríbenos por WhatsApp',
    msg: (s, d, t) => `¡Hola Yassine! Quería cita para ${s.toLowerCase()}, ${d.toLowerCase()} por la ${t.split(' ')[0].toLowerCase()}. ¿Tenéis hueco?`,
    h2why: 'Por qué vuelve la gente', w1h: 'Rápido', w1: 'Poca espera, sin prisas en el sillón.', w2h: 'A buen precio', w2: 'Precios de barrio, de los de siempre.', w3h: 'Como lo pides', w3: 'Tú dices cómo, nosotros lo hacemos.',
    q1: '“Sin duda el mejor barbero: precio razonable, gente amable y casi sin espera.”', cite: 'Reseña de Google', rate: '4,8 en 189 reseñas de Google',
    h2visit: 'C/ del Marí Blas de Lezo, 26', hWeek: 'Lunes a viernes: 9:30–14:00 y 16:30–21:00', hSat: 'Sábado: 9:30–14:00 y 16:30–20:00 · Domingo cerrado', addr: 'Poblats Marítims, 46011 València', note: 'Web de concepto, hecha con la información pública de la barbería.' },
  en: { langName: 'English', title: 'The Brothers Barber Shop | Poblats Marítims, València', skip: 'Skip to booking', navBook: 'Book', navWhy: 'Why us', navVisit: 'Find us',
    hand: 'two streets from the sea', h1: 'Walk out fresh. Like the breeze.', lede: 'A neighbourhood barbershop in Poblats Marítims. Fast, friendly and fairly priced. Ask for what you want and you walk out with it.', cta: 'Book a chair',
    h2book: 'What are we doing today?', legSvc: 'Service', sCut: 'Haircut', sFade: 'Fade', sBeard: 'Beard', sBoth: 'Cut and beard', legDay: 'Day', dToday: 'Today', dTom: 'Tomorrow', dSat: 'Saturday', legTime: 'Time', tAm: 'Morning (9:30–14)', tPm: 'Afternoon (16:30–21)', send: 'Message us on WhatsApp',
    msg: (s, d, t) => `Hi Yassine! I'd like to book a ${s.toLowerCase()}, ${d.toLowerCase()} in the ${t.split(' ')[0].toLowerCase()}. Do you have a slot?`,
    h2why: 'Why people come back', w1h: 'Quick', w1: 'Short wait, no rush in the chair.', w2h: 'Fair prices', w2: 'Neighbourhood prices, like they should be.', w3h: 'The way you ask', w3: 'You say how, we do it.',
    q1: '“Hands down best barber with reasonable price, friendly staff, and quick waiting time.”', cite: 'Google review', rate: '4.8 from 189 Google reviews',
    h2visit: 'C/ del Marí Blas de Lezo, 26', hWeek: 'Monday to Friday: 9:30–14:00 and 16:30–21:00', hSat: 'Saturday: 9:30–14:00 and 16:30–20:00 · Sunday closed', addr: 'Poblats Marítims, 46011 València', note: "Concept website, built with details from the barbershop's public listings." }
};
const L = i18n(D, ['es', 'en']);
const PICS = ['gps-cs-s/ALf8eb65VHIBoE02a6nMj17ieVR5AjzZPp120WYCdwUptACmR-2qPyYdqyuPuOzfT6xW616HHaSCttXErH1zzPDjnF2023S7VImuuXDDDieBm5o0VQxUBRXvJSyA6cJtMGqk369nqRNHPw', 'gps-cs-s/ALf8eb6uzaFcQXxAMnhXwLn5SP5iL8NsW1y1gznrlR5Pjr08OXASY-6lnWD9LqNIEfH3LDHHtO9cg4ynssjK2pVsvFx5_GL9JBAdmEVO61IfTfRYbV75Lv68X-oAF9EVItDXnNy7SPit', 'gps-cs-s/ALf8eb6o3w068DsUCcmo2snCseV0GAxQKF5G87Adg4QFhlT7Y4HCN4aUd_0olKISHKfZ6eoh2i5Z24FaXyKIzHquF_yUh2Lw5zeknp-Yw8GBqgkkDIERfoVwll1kS-oQhDPjzP2GVUZ5', 'gps-cs-s/ALf8eb5VWvBf92wkwrRhIjIIZcEtmvkVxRn-trhLIKUYDZi4aXVeVFfO1kgtW6germNfRhKe2xRMXc3E7L9f_IX9ok5PD4gU5HHkDitirtUY5Jbr_i6SAqFbq7D-I-X46tP3rKZthR_k'];
document.getElementById('pics').innerHTML = PICS.map(p => `<img src="${photo(p, 300)}" alt="" loading="lazy" onerror="this.remove()">`).join('');
const form = document.getElementById('form');
const order = () => { document.getElementById('send').href = wa('34602119669', D[L.lang].msg(picked(form, 'svc'), picked(form, 'day'), picked(form, 'time'))); };
form.addEventListener('change', order); addEventListener('lang', order); order();

const SKY = { hero: ['#8fd3ea', '#e9f7fb'], cita: ['#79c6e3', '#d9f1f8'], por: ['#ff9a76', '#ffd9a0'], visita: ['#071d2c', '#1d4a66'] };
const S = stage({
  fov: 40,
  poses: phone ? {
    hero: { cx: 0, sun: 1, night: 0, comb: 1.6 }, cita: { cx: 0, sun: .8, night: 0, comb: -1.4 }, por: { cx: 0, sun: .05, night: .2, comb: 1.2 }, visita: { cx: 0, sun: -.6, night: 1, comb: 0 }
  } : {
    hero: { cx: 0, sun: 1, night: 0, comb: 5 }, cita: { cx: 0, sun: .8, night: 0, comb: -4.5 }, por: { cx: 0, sun: .05, night: .2, comb: 4.5 }, visita: { cx: 0, sun: -.6, night: 1, comb: -4.5 }
  }
});
if (S) go(S);

function go(S) {
  const { scene, cam } = S, top = new T.Color(), bot = new T.Color(), a = new T.Color(), b = new T.Color();
  // Sky dome with a vertical gradient
  const skyU = { top: { value: new T.Color() }, bot: { value: new T.Color() } };
  const sky = new T.Mesh(new T.SphereGeometry(90, 32, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: skyU,
    vertexShader: 'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform vec3 top;uniform vec3 bot;varying float h;void main(){gl_FragColor=vec4(mix(bot,top,smoothstep(-.05,.5,h)),1.);}' })); scene.add(sky);
  scene.fog = new T.Fog('#e9f7fb', 18, 70);
  const hemi = new T.HemisphereLight(0xffffff, 0x0a6c8c, 1.3), sunL = new T.DirectionalLight(0xfff2d8, 2.5); scene.add(hemi, sunL);
  const sun = new T.Mesh(new T.CircleGeometry(4, 48), new T.MeshBasicMaterial({ color: 0xfff1b8, fog: false })); sun.position.z = -70; scene.add(sun);
  const moon = new T.Mesh(new T.CircleGeometry(2, 48), new T.MeshBasicMaterial({ color: 0xf5f0e0, fog: false })); moon.position.set(14, 16, -70); scene.add(moon);
  const NS = 400, sp = new Float32Array(NS * 3); for (let i = 0; i < NS; i++) { const th = rr(0, PI * 2), ph = rr(.08, 1.2); sp.set([Math.cos(th) * Math.cos(ph) * 80, Math.sin(ph) * 80, Math.sin(th) * Math.cos(ph) * 80 - 20], i * 3); }
  const stars = new T.Points(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(sp, 3)), new T.PointsMaterial({ color: 0xffffff, size: .35, transparent: true, opacity: 0, fog: false, depthWrite: false })); scene.add(stars);
  // Low-poly sea
  const W = 120, Dp = 70, sea = new T.PlaneGeometry(W, Dp, phone ? 70 : 110, phone ? 40 : 60); sea.rotateX(-PI / 2); const sp2 = sea.attributes.position, rest = sp2.array.slice();
  const seaM = new T.MeshStandardMaterial({ color: 0x0a6c8c, roughness: .35, metalness: .1, flatShading: true }), seaMesh = new T.Mesh(sea, seaM); seaMesh.position.set(0, -3.2, -20); scene.add(seaMesh);
  const H = (x, z, t) => Math.sin(x * .35 + t * 1.1) * .35 + Math.sin(z * .5 - t * .8 + x * .1) * .3 + Math.sin((x + z) * .9 + t * 1.7) * .08;
  // A comb riding the waves
  const comb = new T.Group(), cm = std(0xff7a59, { roughness: .35, clearcoat: .8 });
  const spine = new T.Mesh(new T.CapsuleGeometry(.22, 2.6, 6, 16), cm); spine.rotation.z = PI / 2; spine.scale.set(1, 1, .45); comb.add(spine);
  const teeth = new T.InstancedMesh(new T.BoxGeometry(.06, .7, .09), cm, 28), M = new T.Matrix4(); for (let i = 0; i < 28; i++) { M.makeTranslation(-1.35 + i * .1, -.48, 0); teeth.setMatrixAt(i, M); } comb.add(teeth); comb.scale.setScalar(1.5); scene.add(comb);
  let cx = 5;
  S.run(dt => {
    const t = still ? 0 : S.t, A = SKY[S.a], B = SKY[S.b];
    skyU.top.value.copy(a.set(A[0])).lerp(b.set(B[0]), S.k); skyU.bot.value.copy(a.set(A[1])).lerp(b.set(B[1]), S.k); scene.fog.color.copy(skyU.bot.value);
    document.body.classList.toggle('night', S.p.night > .6); document.documentElement.style.background = '#' + skyU.top.value.getHexString();
    cam.position.set(S.eye.x * .6, 2.2 + S.eye.y * .3, 10); cam.lookAt(0, 1.9, -20);
    sun.position.y = -2 + S.p.sun * 12; sun.material.color.set(S.p.sun < .4 ? 0xff8a50 : 0xfff1b8); sun.visible = S.p.sun > -.3;
    moon.visible = S.p.night > .3; moon.material.opacity = S.p.night; stars.material.opacity = clamp(S.p.night * 1.2 - .2);
    sunL.intensity = lerp(2.6, .3, S.p.night); sunL.color.set(S.p.sun < .4 ? 0xffa070 : 0xfff2d8); sunL.position.set(0, 3 + S.p.sun * 8, -10); hemi.intensity = lerp(1.3, .5, S.p.night);
    seaM.color.set(S.p.night > .5 ? 0x0b3550 : S.p.sun < .4 ? 0x2b6f8f : 0x0a6c8c);
    for (let i = 0; i < sp2.count; i++) { const x = rest[i * 3], z = rest[i * 3 + 2]; sp2.setY(i, H(x, z, t)); } sp2.needsUpdate = true;
    cx = damp(cx, S.p.comb * clamp(cam.aspect / 1.6, .5, 1.1), 1.6, dt); const lz = 14, sl = H(cx + .5, lz, t) - H(cx - .5, lz, t);
    comb.position.set(cx, -3.2 + H(cx, lz, t) + .55, lz - 20); comb.rotation.set(Math.sin(t * 1.3) * .12, Math.sin(t * .4) * .3 - .2, -sl * .6 + Math.sin(t) * .05);
  });
}
