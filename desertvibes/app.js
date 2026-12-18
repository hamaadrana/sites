import { T, stage, phone, still, lerp, clamp, PI, rr, std, wa } from '../vendor/kit.js';
import { photo } from '../vendor/i18n.js';

const PHONE = '96894134444';
const PICS = ['gps-cs-s/ALf8eb7he82al_zQxGtcfHmMfJZAimqRxxfdzIxm8nNQV_RhZ2PVsBoQtN0hPPVB4E16NDMm2hTveeWfkPG8LyrNlfpJpGvR4N7hRNCJxQTeVbqMLtdiF8-6UfzroVGwad6w9nAkVtbumWD_Td_U', 'gps-cs-s/ALf8eb6Vfue0EspaScFvffmTw56KMgYMOKVobYIUWv9LoLDkl1mJPaoNkHDejP0yd2Dp-_1Gds2Wi3RPh_hkrXz6txdfzeNPN4NMY_dC2lekPTu-GO59mKe6DUB8wOmdMoASSdJ7zkVvScEB_6Ys', 'gps-cs-s/ALf8eb5I3Pzim7vk6z9yIWC33HFjZfwTpAr5KiGz2J39waDtaCelrcWIG-Q913f74Gpc0fAVyRBlkYvEf1X9366VRJZs2x-dv0rHyV1-B9DehaOYFo1Ky-gYwBUfC8as6gl0oH1-o1D9bKRgehzi'];
document.getElementById('pics').innerHTML = PICS.map(p => `<img src="${photo(p, 400)}" alt="Photo of Desert Vibes Camp" loading="lazy" onerror="this.remove()">`).join('');

const date = document.getElementById('date'), form = document.getElementById('form');
date.min = new Date().toISOString().slice(0, 10); date.value = new Date(Date.now() + 14 * 864e5).toISOString().slice(0, 10);
function book() {
  const n = +document.getElementById('nights').value, g = +document.getElementById('guests').value, help = document.getElementById('pick').checked;
  const d = date.value ? new Date(date.value + 'T12:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }) : 'soon';
  document.getElementById('send').href = wa(PHONE, `Hi Mohammed! Is there a tent free at Desert Vibes on ${d}? ${n} night${n > 1 ? 's' : ''}, ${g} ${g > 1 ? 'people' : 'person'}.${help ? " We don't have a 4x4, can you help us get to camp?" : ''}`);
  document.getElementById('say').textContent = `> ${d} / ${n}n / ${g}p${help ? ' / pickup' : ''}`;
}
form.addEventListener('input', book); form.addEventListener('change', book); book();

const S = stage({
  fov: 38,
  poses: phone ? {
    hero: { a: .2, r: 26, y: 5, ty: 2.5, glow: 1, zoom: 0 }, why: { a: 1.2, r: 20, y: 7, ty: 1, glow: 1, zoom: 0 }, book: { a: 2, r: 15, y: 4, ty: 3, glow: 1.4, zoom: 1 }, said: { a: 3, r: 22, y: 2, ty: 8, glow: .8, zoom: 0 }, find: { a: 4, r: 50, y: 40, ty: 0, glow: .6, zoom: 0 }
  } : {
    hero: { a: .45, r: 24, y: 4, ty: 1.2, glow: 1, zoom: 0 }, why: { a: 1.3, r: 18, y: 5, ty: 1, glow: 1, zoom: 0 }, book: { a: 2.3, r: 19, y: 3.4, ty: 2.4, glow: 1.4, zoom: 1 }, said: { a: 3.6, r: 22, y: 2.5, ty: 6, glow: .8, zoom: 0 }, find: { a: 4.2, r: 46, y: 36, ty: 0, glow: .6, zoom: 0 }
  },
  studio: { bg: 0x0d0b10, lights: [[0xffb04a, 3, [-4, 3, 4], 4, 4], [0x8ea0ff, 1, [5, 6, 2], 4, 6]] }
});
if (S) go(S);

function go(S) {
  const { scene, cam } = S;
  scene.background = new T.Color(0x0d0b10); scene.fog = new T.FogExp2(0x0d0b10, .012);
  scene.add(new T.HemisphereLight(0x5867a8, 0x1a1010, .9));
  const moonL = new T.DirectionalLight(0xbcc8ff, 1.1); moonL.position.set(-30, 40, -20); scene.add(moonL);
  const moon = new T.Mesh(new T.SphereGeometry(3, 32, 16), new T.MeshBasicMaterial({ color: 0xfff6e0, fog: false })); moon.position.set(-60, 45, -90); scene.add(moon);

  // stars (twinkle in shader)
  const N = 3500, sp = new Float32Array(N * 3), ph = new Float32Array(N);
  for (let i = 0; i < N; i++) { const a = rr(0, PI * 2), y = rr(.02, 1), r = Math.sqrt(1 - y * y); sp.set([Math.cos(a) * r * 150, y * 150, Math.sin(a) * r * 150], i * 3); ph[i] = rr(0, 6.3); }
  const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.BufferAttribute(sp, 3)); sg.setAttribute('ph', new T.BufferAttribute(ph, 1));
  const starM = new T.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, uniforms: { t: { value: 0 } },
    vertexShader: 'attribute float ph;uniform float t;varying float a;void main(){a=.55+.45*sin(t*2.+ph*7.);vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=(1.2+fract(ph*13.)*2.2);gl_Position=projectionMatrix*mv;}',
    fragmentShader: 'varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(1.,.95,.88),a*smoothstep(.5,.1,d));}' });
  scene.add(new T.Points(sg, starM));

  // one big dune with a crisp ridge
  const g = new T.PlaneGeometry(220, 220, 240, 240); g.rotateX(-PI / 2);
  const p = g.attributes.position, hgt = (x, z) => { const ridge = 7 - Math.abs(x * .32 + Math.sin(z * .06) * 3) * 1.1; return Math.max(ridge, 0) * (1 - clamp(Math.abs(z) / 110)) + Math.sin(x * .05 + z * .03) * 2 + Math.sin(z * .09 - x * .02) * 1.4 - 3; };
  for (let i = 0; i < p.count; i++) p.setY(i, hgt(p.getX(i), p.getZ(i)));
  g.computeVertexNormals(); scene.add(new T.Mesh(g, std(0xc98d5c, { roughness: 1, envMapIntensity: .15 })));

  // three tents near the ridge, each with a lantern
  const tents = [], tentM = std(0xe9dccb, { roughness: .9, side: T.DoubleSide, envMapIntensity: .3, transmission: .2, thickness: .5 });
  [[-4, 6], [1.5, 3], [6.5, 7]].forEach(([x, z], i) => {
    const t = new T.Group(), body = new T.Mesh(new T.CylinderGeometry(1.5, 1.6, 1.2, 10, 1, true), tentM), roof = new T.Mesh(new T.ConeGeometry(1.7, 1.5, 10, 1, true), tentM);
    body.position.y = .6; roof.position.y = 1.95; t.add(body, roof);
    const door = new T.Mesh(new T.PlaneGeometry(.7, 1.05), new T.MeshBasicMaterial({ color: 0xffa040 })); door.position.set(0, .55, 1.56); t.add(door);
    const l = new T.PointLight(0xff9a3c, 12, 9, 1.6); l.position.set(0, 1.1, 0); t.add(l);
    const halo = new T.Mesh(new T.SphereGeometry(1.9, 16, 10), new T.MeshBasicMaterial({ color: 0xff9a3c, transparent: true, opacity: .08, depthWrite: false })); halo.position.y = 1; t.add(halo);
    t.position.set(x, hgt(x, z) - .1, z); t.rotation.y = rr(-.4, .4) + .2; scene.add(t); tents.push({ l, door, halo, o: i * 2.1 });
  });
  // a small fire between them
  const fire = new T.PointLight(0xff6a20, 20, 12, 1.5); fire.position.set(1.5, hgt(1.5, 7.5) + .6, 7.5); scene.add(fire);
  const embers = new T.BufferGeometry(), EN = 70, ep = new Float32Array(EN * 3), es = []; for (let i = 0; i < EN; i++) es.push({ t: rr(0, 1), x: rr(-.3, .3), z: rr(-.3, .3) });
  embers.setAttribute('position', new T.BufferAttribute(ep, 3)); scene.add(new T.Points(embers, new T.PointsMaterial({ color: 0xffa040, size: .09, transparent: true, opacity: .9 })));

  // shooting stars on tap
  const shots = []; const shotM = new T.LineBasicMaterial({ color: 0xffffff, transparent: true, fog: false });
  const shoot = () => { const ln = new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(), new T.Vector3(-6, -2.5, 0)]), shotM.clone()); ln.position.set(rr(-50, 50), rr(50, 80), rr(-120, -60)); ln.userData = { life: 1, v: new T.Vector3(rr(-80, -40), rr(-30, -15), 0) }; scene.add(ln); shots.push(ln); };
  addEventListener('pointerdown', e => { if (!e.target.closest('a,button,label,input,select,form')) shoot(); });

  // drag to spin the dune
  let spin = 0, vel = 0; S.drag(({ dx, start }) => { if (!start) vel = dx * .004; });
  let tShot = 3;
  S.run(dt => {
    starM.uniforms.t.value = S.t;
    if (!S.held) vel *= .93; spin += vel;
    const a = S.p.a + spin + S.eye.x * .15;
    cam.position.set(Math.sin(a) * S.p.r + 1.5, S.p.y + S.eye.y * .8, Math.cos(a) * S.p.r + 5); cam.lookAt(1.5, S.p.ty, 5);
    tents.forEach(t => { const f = S.p.glow * (.9 + Math.sin(S.t * 11 + t.o) * .05 + Math.sin(S.t * 3.1 + t.o) * .05); t.l.intensity = 12 * f; t.halo.material.opacity = .07 * f; });
    fire.intensity = 18 + Math.sin(S.t * 17) * 3 + Math.sin(S.t * 7) * 2;
    for (let i = 0; i < EN; i++) { const e = es[i]; if (!still) e.t += dt * .5; if (e.t > 1) { e.t = 0; e.x = rr(-.3, .3); e.z = rr(-.3, .3); } ep.set([fire.position.x + e.x + Math.sin(e.t * 9 + i) * .2, fire.position.y - .4 + e.t * 3, fire.position.z + e.z], i * 3); }
    embers.attributes.position.needsUpdate = true;
    if (!still && (tShot -= dt) < 0) { shoot(); tShot = rr(3, 7); }
    for (let i = shots.length - 1; i >= 0; i--) { const s = shots[i]; s.userData.life -= dt * 1.3; s.position.addScaledVector(s.userData.v, dt); s.material.opacity = Math.max(0, s.userData.life); if (s.userData.life <= 0) { scene.remove(s); shots.splice(i, 1); } }
  });
}
