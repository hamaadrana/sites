import { T, stage, phone, still, lerp, clamp, PI, rr, std, wa } from '../vendor/kit.js';
import { photo } from '../vendor/i18n.js';

const PHONE = '96897771859';
const PICS = ['gps-cs-s/ALf8eb7s4BFSADMhlbYz6GrIHTeql5Va8TR4gMkLiyBr_FzSd1AfunAmvrWatgEcveCgpVQ6pfE6jA_59xEu02I3Da6ADsPkowI-JyMYpUyCb0SGZr3hw-Ab6AGxuSnwk4alRDHdBymI', 'gps-cs-s/ALf8eb7yyDJ9s2NXIDaX7DbpUNyx24hU7PqGzSvDExc9YqdHjBlVU_W8mJUwVne_1FgP4Ix5bv-Ai-q1yURK0rH6vUxR27dFX3ToN0jfi82Dd45sd-hpnjjXwHnH3aBpthAEGr8-8WXN', 'gps-cs-s/ALf8eb4QFR4haorUHku30UDPBiSJdZL-3nVTurokmYCgOczmh5aI8aGMXaaU_Kq0BBUyJdpcV3wgzRU4tTR2e-D216DVRsXS59qe8b_XPtDAiFeJpNPjjVw4HUTpRhANhacyi32QnvBjnDujQ54', 'gps-cs-s/ALf8eb6etWTVJ-IjDkIUr9g26KnWKfSSH6Gvuzfchzy0R5l0rjK1pTci6n4D0HaOXHX1lbo_xDPyZ6renrO0rAeY8CCDr-H_VKrxm2NYrJ0mircod0I0jkQEzIjlPWILKoOtvdUcYpPeGQ'];
document.getElementById('pics').innerHTML = PICS.map(p => `<img src="${photo(p, 500)}" alt="Photo of Sandglass Camp" loading="lazy" onerror="this.remove()">`).join('');

// Booking form -> WhatsApp
const form = document.getElementById('form'), date = document.getElementById('date');
const t = new Date(Date.now() + 7 * 864e5); date.value = t.toISOString().slice(0, 10); date.min = new Date().toISOString().slice(0, 10);
function book() {
  const n = +document.getElementById('nights').value, g = +document.getElementById('guests').value;
  const x = [...form.querySelectorAll('input[name=x]:checked')].map(i => i.value);
  const d = date.value ? new Date(date.value + 'T12:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }) : 'soon';
  const msg = `Hi Said! I'd like to stay at Sandglass Camp. Arriving ${d}, ${n} night${n > 1 ? 's' : ''}, ${g} guest${g > 1 ? 's' : ''}.` + (x.length ? ` We'd also like: ${x.join(', ')}.` : '') + ' Is that free?';
  document.getElementById('send').href = wa(PHONE, msg);
  document.getElementById('say').textContent = `${d} · ${n} night${n > 1 ? 's' : ''} · ${g} guest${g > 1 ? 's' : ''}${x.length ? ' · ' + x.join(', ') : ''}`;
}
form.addEventListener('input', book); form.addEventListener('change', book); book();

const S = stage({
  fov: 40,
  poses: phone ? {
    hero: { cx: 0, cy: 2.2, cz: 10, ly: 1.4, hx: 0, hy: -.9, hs: .62, dusk: 0 },
    night: { cx: 0, cy: 4, cz: 16, ly: 1, hx: 0, hy: 6, hs: .5, dusk: .55 },
    book: { cx: 0, cy: 3, cz: 12, ly: 3.5, hx: 0, hy: 5.4, hs: .55, dusk: .8 },
    guests: { cx: 0, cy: 3, cz: 12, ly: 6, hx: 0, hy: 7, hs: .5, dusk: 1 },
    find: { cx: 0, cy: 7, cz: 22, ly: 2, hx: 0, hy: 8, hs: .5, dusk: .25 }
  } : {
    hero: { cx: -1.5, cy: 1.6, cz: 9, ly: 1.4, hx: 2.6, hy: 1.6, hs: 1, dusk: 0 },
    night: { cx: 2, cy: 3.4, cz: 17, ly: .6, hx: -4, hy: 2.2, hs: .7, dusk: .55 },
    book: { cx: -2, cy: 2.6, cz: 12, ly: 1.4, hx: 3.4, hy: 2, hs: .9, dusk: .8 },
    guests: { cx: -3, cy: 2.4, cz: 12, ly: 4.5, hx: -4, hy: 2.4, hs: .8, dusk: 1 },
    find: { cx: 0, cy: 6, cz: 24, ly: 1, hx: -4, hy: 4, hs: .7, dusk: .2 }
  },
  studio: { bg: 0x40283a, lights: [[0xffd2a0, 4, [-5, 4, 4], 5, 5], [0xffffff, 2, [5, 6, 2], 3, 6], [0x6d4a8a, 1.2, [0, -5, 0], 9, 9]] }
});
if (S) go(S); else document.body.classList.add('flat');

function go(S) {
  const { scene, cam } = S, c1 = new T.Color(), c2 = new T.Color();
  // Sky dome with a gradient that slides from sunset to night
  const sky = new T.Mesh(new T.SphereGeometry(90, 32, 16), new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false,
    uniforms: { top: { value: new T.Color() }, bot: { value: new T.Color() } },
    vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform vec3 top,bot;varying vec3 p;void main(){float h=smoothstep(-.05,.6,p.y);gl_FragColor=vec4(mix(bot,top,h),1.);}'
  }));
  scene.add(sky);
  const D = { top: new T.Color('#f4a76a'), bot: new T.Color('#ffd9a8') }, N = { top: new T.Color('#0b0820'), bot: new T.Color('#3a2550') };

  // Stars
  const sg = new T.BufferGeometry(), sp = [];
  for (let i = 0; i < 2600; i++) { const a = rr(0, PI * 2), y = rr(.05, 1), r = Math.sqrt(1 - y * y); sp.push(Math.cos(a) * r * 80, y * 80, Math.sin(a) * r * 80); }
  sg.setAttribute('position', new T.Float32BufferAttribute(sp, 3));
  const stars = new T.Points(sg, new T.PointsMaterial({ color: 0xffffff, size: .32, transparent: true, depthWrite: false, sizeAttenuation: true }));
  scene.add(stars);

  // Sun
  const sun = new T.Mesh(new T.CircleGeometry(4, 48), new T.MeshBasicMaterial({ color: 0xfff0c8, transparent: true, fog: false })); sun.position.set(16, 8, -60); scene.add(sun);

  // Dunes
  const dg = new T.PlaneGeometry(160, 160, 220, 220); dg.rotateX(-PI / 2);
  const P = dg.attributes.position, H = (x, z) => Math.sin(x * .09 + z * .05) * 2.2 + Math.sin(x * .2 - z * .13) * .9 + Math.sin(z * .07) * 1.6 + Math.abs(Math.sin(x * .05 + z * .11)) * 2.4;
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i); P.setY(i, H(x, z) - 2 - Math.max(0, 6 - Math.hypot(x, z - 2) * .9) * .2); }
  dg.computeVertexNormals();
  const sandM = std(0xe8a466, { roughness: .95, envMapIntensity: .4 });
  scene.add(new T.Mesh(dg, sandM));
  scene.fog = new T.Fog(0xffd9a8, 30, 95);

  const hemi = new T.HemisphereLight(0xffe3c4, 0x6a3c5a, 1.2); scene.add(hemi);
  const key = new T.DirectionalLight(0xffc48a, 2.6); key.position.set(16, 8, -20); scene.add(key);
  const moon = new T.DirectionalLight(0x9db2ff, 0); moon.position.set(10, 20, 10); scene.add(moon);

  // Tents with warm light inside
  const tents = new T.Group(); scene.add(tents);
  const tentG = new T.CylinderGeometry(1, 1, 2.6, 3, 1); tentG.rotateX(-PI / 2); tentG.scale(1.25, .8, 1);
  const cloth = std(0x5a4a52, { roughness: .9 }), stripe = std(0xf2e6d8, { roughness: .9 });
  const glows = [];
  [[-7, -13], [-3, -15], [1, -14], [5, -16], [9, -13.5], [-11, -16.5]].forEach(([x, z], i) => {
    const g = new T.Group(), m = new T.Mesh(tentG, i % 2 ? cloth : stripe); m.position.y = .38; g.add(m);
    const door = new T.Mesh(new T.PlaneGeometry(.7, .9), new T.MeshBasicMaterial({ color: 0xffb35c, transparent: true })); door.position.set(0, .3, 1.32); g.add(door); glows.push(door.material);
    g.position.set(x, H(x, z) - 2, z); g.rotation.y = rr(-.3, .3); tents.add(g);
  });
  const lamp = new T.PointLight(0xffa64d, 0, 18, 1.6); lamp.position.set(0, 1.5, -12); scene.add(lamp);

  // The hourglass
  const glass = new T.Group(); scene.add(glass);
  const prof = []; for (let i = 0; i <= 40; i++) { const y = i / 40 * 2 - 1, r = .1 + .78 * Math.pow(Math.abs(y), .8) * (1 - Math.pow(Math.abs(y), 6) * .35); prof.push(new T.Vector2(r, y * 1.45)); }
  const bulb = new T.Mesh(new T.LatheGeometry(prof, 48), new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: .04, transmission: 1, thickness: .25, ior: 1.4, transparent: true, opacity: .6, envMapIntensity: 1.5, side: T.DoubleSide }));
  glass.add(bulb);
  const wood = std(0x6b3d24, { roughness: .45, clearcoat: .4 });
  for (const s of [-1, 1]) { const cap = new T.Mesh(new T.CylinderGeometry(1.05, 1.05, .18, 40), wood); cap.position.y = s * 1.55; glass.add(cap); }
  for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2 + .5, post = new T.Mesh(new T.CylinderGeometry(.06, .06, 3.1, 10), wood); post.position.set(Math.cos(a) * .95, 0, Math.sin(a) * .95); glass.add(post); }
  const sandIn = std(0xf0b070, { roughness: .9 });
  const topSand = new T.Mesh(new T.ConeGeometry(.72, 1, 40, 1, false), sandIn); topSand.rotation.x = PI; glass.add(topSand);
  const botSand = new T.Mesh(new T.ConeGeometry(.8, 1, 40), sandIn); glass.add(botSand);
  const fall = new T.BufferGeometry(), FN = 160, fp = new Float32Array(FN * 3), fs = []; for (let i = 0; i < FN; i++) fs.push(rr(0, 1));
  fall.setAttribute('position', new T.BufferAttribute(fp, 3));
  const stream = new T.Points(fall, new T.PointsMaterial({ color: 0xf6c084, size: .045 })); glass.add(stream);

  let level = .15, flip = 0, flipT = 0;
  addEventListener('pointerdown', e => { if (e.target.closest('a,button,label,input,select,form')) return; if (flipT <= 0) flipT = 1; });

  S.run(dt => {
    const k = S.p.dusk;
    sky.material.uniforms.top.value.copy(D.top).lerp(N.top, k); sky.material.uniforms.bot.value.copy(D.bot).lerp(N.bot, k);
    scene.fog.color.copy(D.bot).lerp(N.bot, k);
    stars.material.opacity = clamp((k - .35) * 2); stars.rotation.y = S.t * .004;
    sun.position.y = lerp(9, -8, clamp(k * 1.4)); sun.material.color.copy(c1.set('#fff0c8').lerp(c2.set('#ff6a3d'), clamp(k * 1.5)));
    key.intensity = lerp(2.6, 0, clamp(k * 1.3)); moon.intensity = lerp(0, .9, k); hemi.intensity = lerp(1.2, .35, k);
    hemi.color.copy(c1.set('#ffe3c4').lerp(c2.set('#6d79c9'), k));
    lamp.intensity = lerp(0, 30, clamp((k - .4) * 2)); glows.forEach(g => g.opacity = clamp((k - .3) * 2) * (.85 + Math.sin(S.t * 9 + g.id) * .08));
    document.body.classList.toggle('dark', k > .45);

    cam.position.set(S.p.cx + S.eye.x * .8, S.p.cy + S.eye.y * .4, S.p.cz); cam.lookAt(S.p.cx * .3, S.p.ly, 0);

    // sand runs out, then the glass turns over by itself
    if (flipT > 0) { flipT -= dt * 1.4; flip += dt * 1.4 * PI; if (flipT <= 0) { flip = 0; level = 1 - level; } }
    else if (!still) { level = Math.min(1, level + dt * .035); if (level >= 1) flipT = 1; }
    const up = flipT > 0 ? 1 - level : 1 - level, down = level;
    topSand.scale.set(Math.sqrt(up) + .001, up * 1.2 + .001, Math.sqrt(up) + .001); topSand.position.y = .12 + up * .6;
    botSand.scale.set(Math.min(1, .3 + down) , down * .9 + .001, Math.min(1, .3 + down)); botSand.position.y = -1.42 + down * .45;
    for (let i = 0; i < FN; i++) { fs[i] = (fs[i] + dt * (still ? 0 : .9)) % 1; const y = .1 - fs[i] * (1.5 - down * .9); fp[i * 3] = rr(-.02, .02); fp[i * 3 + 1] = y; fp[i * 3 + 2] = rr(-.02, .02); }
    fall.attributes.position.needsUpdate = true; stream.visible = up > .02 && flipT <= 0;
    glass.position.set(S.p.hx, S.p.hy + Math.sin(S.t * .8) * .08, 0); glass.scale.setScalar(S.p.hs);
    glass.rotation.set(S.eye.y * .15, S.t * .25 + S.eye.x * .4, flip);
  });
}
