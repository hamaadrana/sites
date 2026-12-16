import { T, stage, phone, still, lerp, clamp, ease, damp, PI, rr, std, wa } from '../vendor/kit.js';
import { i18n, picked, photo } from '../vendor/i18n.js';

const D = {
  es: { langName: 'Español', title: 'Barbercar | Barbería clásica, Calle de Castellón 5, València', skip: 'Ir a pedir cita', navStory: 'El oficio', navBook: 'Cita', navVisit: 'Dónde',
    since: 'Barbería clásica · Ensanche, València', h1: 'Tres generaciones. Dos sillones.', lede: 'Un local diminuto en la Calle de Castellón donde el corte se hace con calma, tijera y navaja.',
    g1h: 'Primera generación', g1: 'Aprendió el oficio a la antigua: corte clásico, raya al lado y navaja.', g2h: 'Segunda generación', g2: 'Lo mantuvo vivo, cliente a cliente, en el mismo barrio.', g3h: 'Hoy', g3: 'Fades, barbas y cortes de siempre, con el mismo cuidado de entonces.',
    h2book: 'Pide tu cita', legSvc: 'Servicio', sCut: 'Corte', sBeard: 'Barba', sBoth: 'Corte y barba', sKid: 'Corte niño', legDay: 'Cuándo', dToday: 'Hoy', dTom: 'Mañana', dSat: 'El sábado', legTime: 'Hora', tAm: 'Por la mañana', tPm: 'Por la tarde',
    send: 'Pedir cita por WhatsApp', walkin: '¿Pasas por la zona? Entra y pregunta: si hay hueco, te atendemos.',
    msg: (s, d, t) => `¡Hola Barbercar! Quería pedir cita para ${s.toLowerCase()}, ${d.toLowerCase()} ${t.toLowerCase()}. ¿Qué hora tenéis libre?`,
    h2say: 'Lo que dicen', q1: '“Ver su talento es como ver trabajar a artistas.”', q2: '“Pedí un corte clásico español y me lo hicieron con muchísimo cuidado y atención.”', cite: 'Reseña de Google', rate: '4,9 en 435 reseñas de Google',
    h2visit: 'Calle de Castellón, 5', dMon: 'Lunes', dTF: 'Martes a viernes', dSatH: 'Sábado', dSun: 'Domingo', closed: 'Cerrado', addr: 'Ensanche, 46004 València', note: 'Web de concepto, hecha con la información pública de la barbería.' },
  en: { langName: 'English', title: 'Barbercar | Classic barbershop, Calle de Castellón 5, València', skip: 'Skip to booking', navStory: 'The craft', navBook: 'Book', navVisit: 'Find us',
    since: 'Classic barbershop · Ensanche, València', h1: 'Three generations. Two chairs.', lede: 'A tiny shop on Calle de Castellón where haircuts are done calmly, with scissors and a straight razor.',
    g1h: 'First generation', g1: 'Learned the trade the old way: classic cuts, side parting and the razor.', g2h: 'Second generation', g2: 'Kept it going, one customer at a time, in the same neighbourhood.', g3h: 'Today', g3: 'Fades, beards and classic cuts, with the same care as back then.',
    h2book: 'Book your chair', legSvc: 'Service', sCut: 'Haircut', sBeard: 'Beard', sBoth: 'Cut and beard', sKid: "Kid's cut", legDay: 'When', dToday: 'Today', dTom: 'Tomorrow', dSat: 'Saturday', legTime: 'Time', tAm: 'In the morning', tPm: 'In the afternoon',
    send: 'Book on WhatsApp', walkin: 'Nearby? Walk in and ask. If a chair is free, we’ll see you.',
    msg: (s, d, t) => `Hi Barbercar! I'd like to book a ${s.toLowerCase()}, ${d.toLowerCase()} ${t.toLowerCase()}. What times do you have?`,
    h2say: 'What people say', q1: '“The talent is like watching artists.”', q2: '“Asked for a classical-Spanish haircut, and got it with lots of personal care and attention!”', cite: 'Google review', rate: '4.9 from 435 Google reviews',
    h2visit: 'Calle de Castellón, 5', dMon: 'Monday', dTF: 'Tuesday to Friday', dSatH: 'Saturday', dSun: 'Sunday', closed: 'Closed', addr: 'Ensanche, 46004 València', note: "Concept website, built with details from the barbershop's public listings." }
};
const L = i18n(D, ['es', 'en']);
const PICS = ['gps-cs-s/ALf8eb6USb1Ly-T578Y9LnAVH_dN3fLxo9vJqhVkSJhOIlVrfskDLhv3buLfq_tnnn8dXb6XKZVrd-omPXHoLu4M0xSl5o1NGQUm5v-iCUwrqcnjIyLieL8HMwRfVPiVnGGRo7DTgLp0', 'gps-cs-s/ALf8eb6I73wuh1QJ5DTG9iW0z9-vy1QTKgooVX_fiE7BJaXAVRCdnMRC2Uxcck2mBJ3_204UZuH14Jpt6YwkNQw4IQYdMxipOrmR7MNVE7RA9XeGHgMDEEPiGrEjH2kZO9SDonGC9E_aZ34sVpw', 'gps-cs-s/ALf8eb7kBvl4tql8shhZ-ooOU6L6x29Qw437xTQDUvGAVHs25QAK_Ed5O5BIbSgs0Db5LmuWClxOmowISjQkNSQfqvjOJPEninrOjJX2PJa7qMtwxf2ejL1OY2CHY3Qok7MGMNL-A2BiggzYZP41'];
document.getElementById('pics').innerHTML = PICS.map(p => `<img src="${photo(p, 360)}" alt="" loading="lazy" onerror="this.remove()">`).join('');
const form = document.getElementById('form');
const order = () => { document.getElementById('send').href = wa('34633172555', D[L.lang].msg(picked(form, 'svc'), picked(form, 'day'), picked(form, 'time'))); };
form.addEventListener('change', order); addEventListener('lang', order); order();

const S = stage({
  fov: 30,
  poses: phone ? {
    hero: { rx: 0, ry: 2.2, rs: .55, open: 1, sx: 0, sy: 9, ss: .5, rot: 0 }, oficio: { rx: 0, ry: 9, rs: .5, open: .3, sx: 0, sy: 2.4, ss: .6, rot: 1 }, cita: { rx: 0, ry: 2.8, rs: .4, open: 1, sx: 0, sy: 9, ss: .4, rot: 2 }, dicen: { rx: 0, ry: 9, rs: .4, open: 0, sx: 0, sy: 2.8, ss: .45, rot: 3 }, visita: { rx: 0, ry: 2.8, rs: .42, open: .6, sx: 0, sy: 9, ss: .4, rot: 4 }
  } : {
    hero: { rx: 3.7, ry: -.3, rs: .95, open: 1, sx: 8, sy: 0, ss: .9, rot: 0 }, oficio: { rx: -8, ry: 0, rs: .8, open: .3, sx: -2.8, sy: 0, ss: 1, rot: 1 }, cita: { rx: 3, ry: .2, rs: .85, open: 1, sx: 8, sy: 0, ss: .8, rot: 2 }, dicen: { rx: -8, ry: 0, rs: .8, open: 0, sx: -2.9, sy: 0, ss: .85, rot: 3 }, visita: { rx: 3, ry: 0, rs: .85, open: .6, sx: 8, sy: 0, ss: .8, rot: 4 }
  },
  studio: { bg: 0xefe4cf, lights: [[0xffffff, 6, [-4, 6, 4], 3, 4], [0xfff0d0, 4, [5, 2, 3], 1.4, 6], [0x7b1e1e, .8, [0, -5, 0], 9, 9]] }
});
if (S) go(S);

function go(S) {
  const { scene, cam } = S; scene.background = new T.Color('#efe4cf');
  scene.add(new T.HemisphereLight(0xfff8ee, 0x6b4a3a, 1.1)); const sun = new T.DirectionalLight(0xffffff, 2.6); sun.position.set(-3, 7, 6); scene.add(sun);
  const steel = new T.MeshPhysicalMaterial({ color: 0xd8dde2, metalness: 1, roughness: .12, envMapIntensity: 1.2 }), brass = std(0xb8913f, { metalness: 1, roughness: .3 });
  const ivory = std(0xf3ead6, { roughness: .35, clearcoat: 1 }), ebony = std(0x1a1414, { roughness: .3, clearcoat: 1 });
  // Straight razor (navaja): handle scales, tang and a hollow-ground blade on a pivot
  const razor = new T.Group(); scene.add(razor);
  const hs = new T.Shape(); hs.moveTo(0, -.22); hs.lineTo(3.4, -.2); hs.quadraticCurveTo(3.75, 0, 3.4, .2); hs.lineTo(0, .22); hs.quadraticCurveTo(-.3, 0, 0, -.22);
  const handle = new T.Mesh(new T.ExtrudeGeometry(hs, { depth: .16, bevelEnabled: true, bevelThickness: .05, bevelSize: .05, bevelSegments: 4 }), ebony); handle.geometry.translate(0, 0, -.08); razor.add(handle);
  [.15, 3.25].forEach(x => { const pin = new T.Mesh(new T.CylinderGeometry(.07, .07, .32, 16), brass); pin.rotation.x = PI / 2; pin.position.x = x; razor.add(pin); });
  const bs = new T.Shape(); bs.moveTo(0, -.12); bs.lineTo(.5, -.2); bs.lineTo(3.1, -.24); bs.quadraticCurveTo(3.35, -.24, 3.3, .1); bs.lineTo(3.25, .36); bs.lineTo(.5, .3); bs.lineTo(.1, .14); bs.lineTo(-.45, .1); bs.quadraticCurveTo(-.6, 0, -.45, -.1); bs.lineTo(0, -.12);
  const blade = new T.Mesh(new T.ExtrudeGeometry(bs, { depth: .035, bevelEnabled: true, bevelThickness: .02, bevelSize: .02, bevelSegments: 2 }), steel); blade.geometry.translate(-.15, 0, -.017);
  const pivot = new T.Group(); pivot.position.x = .15; pivot.add(blade); razor.add(pivot);
  // Scissors: two blades crossing on a screw, ring handles
  const sc = new T.Group(); scene.add(sc);
  const half = s => { const g = new T.Group(), sh = new T.Shape(); sh.moveTo(0, 0); sh.lineTo(3, s * .05); sh.quadraticCurveTo(3.1, s * .1, 2.9, s * .15); sh.lineTo(.2, s * .28); sh.lineTo(0, 0);
    const b = new T.Mesh(new T.ExtrudeGeometry(sh, { depth: .05, bevelEnabled: true, bevelThickness: .02, bevelSize: .02, bevelSegments: 2 }), steel); g.add(b);
    const arm = new T.Mesh(new T.CylinderGeometry(.07, .09, 1.1, 12), steel); arm.rotation.z = PI / 2 - s * .25; arm.position.set(-.55, -s * .14, .03); g.add(arm);
    const ring = new T.Mesh(new T.TorusGeometry(.34, .07, 12, 32), steel); ring.position.set(-1.35, -s * .42, .03); ring.scale.set(1.25, 1, 1); g.add(ring); return g; };
  const A = half(1), B = half(-1); B.position.z = .08; sc.add(A, B); const screw = new T.Mesh(new T.CylinderGeometry(.1, .1, .22, 16), brass); screw.rotation.x = PI / 2; screw.position.z = .05; sc.add(screw);
  // a few hair clippings drifting
  const NH = 60, hair = new T.InstancedMesh(new T.CylinderGeometry(.006, .006, .3, 3), new T.MeshBasicMaterial({ color: 0x8a7a68 }), NH), M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), P = new T.Vector3(), Z = new T.Vector3(1, 1, 1);
  const H = [...Array(NH)].map(() => ({ x: rr(-10, 10), y: rr(-6, 6), z: rr(-4, 2), v: rr(.2, .5), r: rr(0, 6) })); scene.add(hair);
  let snip = 0, open = 1;
  addEventListener('pointerdown', e => { if (!e.target.closest('a,button,label,input,form')) snip = 1; });
  S.run(dt => {
    const t = still ? 0 : S.t;
    cam.position.set(S.eye.x * .4, S.eye.y * .3, 13); cam.lookAt(0, 0, 0);
    const k = clamp(cam.aspect / 1.6, .7, 1.1);
    open = damp(open, S.p.open, 3, dt); razor.position.set(S.p.rx * k - 1.5 * S.p.rs, S.p.ry, 0); razor.scale.setScalar(S.p.rs);
    razor.rotation.set(-.3 + S.eye.y * .2, -.5 + S.eye.x * .4 + Math.sin(t * .4) * .15, .25 + Math.sin(t * .5) * .05);
    pivot.rotation.z = PI - open * PI * .97 + Math.sin(t * 1.3) * .04 * open;
    snip = damp(snip, 0, 4, dt); const ang = .32 + Math.sin(t * 2) * .05 - Math.sin(snip * PI) * .28;
    A.rotation.z = ang / 2; B.rotation.z = -ang / 2;
    sc.position.set(S.p.sx * k, S.p.sy, 0); sc.scale.setScalar(S.p.ss); sc.rotation.set(.4 + S.eye.y * .2, -.4 + S.eye.x * .4 + S.p.rot * .5, -.4 + Math.sin(t * .5) * .08);
    H.forEach((h, i) => { if (!still) { h.y -= h.v * dt; h.r += dt * .8; } if (h.y < -6) h.y = 6; P.set(h.x, h.y, h.z); E.set(h.r, h.r * .5, h.r * .3); M.compose(P, Q.setFromEuler(E), Z); hair.setMatrixAt(i, M); }); hair.instanceMatrix.needsUpdate = true;
  });
}
