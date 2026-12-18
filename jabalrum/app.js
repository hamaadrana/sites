import { T, stage, phone, still, lerp, clamp, PI, rr, std, wa } from '../vendor/kit.js';
import { photo } from '../vendor/i18n.js';

const PHONE = '962777500567';
const PICS = ['gps-cs-s/ALf8eb67CfsTUCHkrkyBJ2TpRVnaPMhAQ7jvpBqNdBqEDYO4CXwEIVauz6RUhZwh84D6mGhCph382jSViHYDH02YkWknSSQmzdByVzsXMrkPuL0zPrse_HwA8gagwYEf32N8GAoz5w2cSHjK8nvF', 'gps-cs-s/ALf8eb7-yVhwAJZYt3CRsFHgWwHhXlpgLwjRiO_1DU5f7kkvOPlEk45yZHBUyE9MPzwulsRjqbdSdoKgSmhmWkpxsYZjqJVoetZZKZuiuwJCixxgSDZTmPdFkfahgfSw6ZId-hN6Nyz3', 'gps-cs-s/ALf8eb78y8Py7K3q1ecM5akCfPDh5NjtvSegYEYN0B8KQs0cKqF5iLcIGvDKj7ULdn0pwF6oNUrAowwn8xyovFJBhNPtOwStWyX3FR5VrDNJ2YgInHrL1ieM0BAeXtpRh1vNeldvHHLNWwM91PTg', 'gps-cs-s/ALf8eb7Dcex2AG9X75p0d8uzOUYXJ1FFhIPGikFpy7luF8nQ8RBDH9z-n6vS6xjnFqii2_ybqen6ox7mSMyLVbGmMPye3hBHCS3ZBSvgaevY6cJmQANFYJb2tHfa4NnQRF79kb_c9L7f4w', 'gps-cs-s/ALf8eb6gb1So8-UFur2wM-HE5lfVUh2UAPhSB3SzmVdJ5Fqeko9dOHtIWrO57izDoy-Y9K11LYOTiKQjr2VEUi1RKrgJVdgKWXLg90FddYIb7KFd8hYtl1xkoYaPcPyVb6wfbb1DM9IVEg', 'gps-cs-s/ALf8eb73VL-JVcDO72HYZsBTCNtPKnuGGVxPjovxlR6ltsSzUrQXweQ-_DEsFMsW0k8JC_LXUwVOpc4X2zka7qHSf-p5Vefm2LVSqR2o4CBj3mrqndqUQA0r0gvl4DoVSEEpPD7wNll2'];
document.getElementById('pics').innerHTML = PICS.map(p => `<img src="${photo(p, 400)}" alt="Photo of Jabal Rum Camp" loading="lazy" onerror="this.remove()">`).join('');

const form = document.getElementById('form'), date = document.getElementById('date');
date.min = new Date().toISOString().slice(0, 10); date.value = new Date(Date.now() + 12 * 864e5).toISOString().slice(0, 10);
function book() {
  const t = form.querySelector('input[name=t]:checked').value, n = +document.getElementById('nights').value, g = Math.max(1, +document.getElementById('guests').value || 1), j = document.getElementById('jeep').checked;
  const d = date.value ? new Date(date.value + 'T12:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }) : 'soon';
  document.getElementById('send').href = wa(PHONE, `Hi Ehab! I'd like ${t} at Jabal Rum Camp on ${d}, ${n} night${n > 1 ? 's' : ''}, ${g} ${g > 1 ? 'guests' : 'guest'}.${j ? ' Could you also tell me about a jeep tour?' : ''} Is it available and how much is it?`);
  document.getElementById('say').textContent = `${d} · ${n} night${n > 1 ? 's' : ''} · ${g} ${g > 1 ? 'guests' : 'guest'}`;
}
form.addEventListener('input', book); form.addEventListener('change', book); book();

const S = stage({
  fov: 42,
  poses: phone ? {
    hero: { x: 0, y: 1.6, z: 14, tx: 0, ty: 6, tz: -20, in: 0 }, bubble: { x: 0, y: 1.2, z: 4.5, tx: 0, ty: 1.2, tz: 0, in: 1 }, book: { x: -6, y: 3, z: 12, tx: 0, ty: 1, tz: 0, in: 0 }, said: { x: 6, y: 2, z: 10, tx: 0, ty: 4, tz: -10, in: 0 }, find: { x: 0, y: 30, z: 40, tx: 0, ty: 0, tz: -10, in: 0 }
  } : {
    hero: { x: -2, y: 1.5, z: 13, tx: 0, ty: 5, tz: -20, in: 0 }, bubble: { x: -2.2, y: 1.2, z: 4.2, tx: -.6, ty: 1.5, tz: 0, in: 1 }, book: { x: 7, y: 3, z: 11, tx: 3, ty: 1.4, tz: 0, in: 0 }, said: { x: -7, y: 2, z: 9, tx: -3, ty: 4, tz: -10, in: 0 }, find: { x: 0, y: 30, z: 40, tx: 0, ty: 0, tz: -10, in: 0 }
  },
  studio: { bg: 0x1a0b14, lights: [[0xff8a5c, 2, [-4, 3, 4], 4, 4], [0xb0a8ff, 2, [5, 6, 2], 4, 6], [0xffffff, 1, [0, 8, 0], 6, 6]] }
});
if (S) go(S);

function go(S) {
  const { scene, cam } = S;
  // night sky with a Milky Way band, drawn in a shader
  const sky = new T.Mesh(new T.SphereGeometry(150, 48, 24), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: { t: { value: 0 } },
    vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 p;uniform float t;
      float h(vec3 q){return fract(sin(dot(q,vec3(127.1,311.7,74.7)))*43758.5453);}
      float n(vec3 q){vec3 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
      void main(){
        vec3 q=p; float band=exp(-pow(dot(q,normalize(vec3(1.,.1,.25))),2.)*14.);
        float cl=n(q*6.)*.6+n(q*14.)*.3+n(q*30.)*.15;
        vec3 c=mix(vec3(.05,.02,.06),vec3(.16,.05,.12),smoothstep(.4,-.1,q.y));
        c+=band*cl*vec3(.75,.6,.85)*1.1+band*vec3(.12,.06,.14); c-=band*smoothstep(.55,.75,n(q*9.))*.15;
        float s=h(floor(q*420.)); float tw=.6+.4*sin(t*2.+s*60.);
        c+=step(.9965,s)*tw*vec3(1.,.95,.9)*(.6+band);
        c+=smoothstep(.1,-.05,q.y)*vec3(.35,.1,.12)*.6;
        gl_FragColor=vec4(c,1.);
      }` }));
  scene.add(sky);
  scene.fog = new T.Fog(0x2a0f1c, 40, 140);
  scene.add(new T.HemisphereLight(0x8a7cff, 0x5a1a1a, .7));
  const moon = new T.DirectionalLight(0xc9c2ff, .9); moon.position.set(-10, 20, 10); scene.add(moon);

  // red sand floor
  const fg = new T.PlaneGeometry(200, 200, 160, 160); fg.rotateX(-PI / 2); const fp = fg.attributes.position;
  for (let i = 0; i < fp.count; i++) { const x = fp.getX(i), z = fp.getZ(i); fp.setY(i, Math.sin(x * .15) * .3 + Math.sin(z * .11 + x * .07) * .5); }
  fg.computeVertexNormals(); scene.add(new T.Mesh(fg, std(0xa8442c, { roughness: 1, envMapIntensity: .2 })));

  // sandstone jebels: tall lumpy towers
  const rockM = std(0xb04a30, { roughness: .95, flatShading: true, envMapIntensity: .25 });
  const jebel = (x, z, s) => { const g = new T.CylinderGeometry(s * .7, s * 1.1, s * 2.2, 14, 10); const q = g.attributes.position; for (let i = 0; i < q.count; i++) { const a = Math.atan2(q.getZ(i), q.getX(i)), y = q.getY(i), k = 1 + Math.sin(a * 5 + y) * .12 + Math.sin(y * 2.5 + a * 2) * .1 + rr(-.04, .04); q.setX(i, q.getX(i) * k); q.setZ(i, q.getZ(i) * k); if (y > s * .9) q.setY(i, y + Math.sin(a * 3) * s * .15); } g.computeVertexNormals(); const m = new T.Mesh(g, rockM); m.position.set(x, s * 1.05, z); m.rotation.y = rr(0, 3); scene.add(m); };
  [[-30, -70, 5], [-12, -85, 7], [16, -80, 6], [36, -66, 4.5], [-52, -50, 4], [55, -45, 5], [2, -110, 9], [-60, -95, 7]].forEach(a => jebel(...a));

  // bubble tents
  const bubbleM = new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: .05, transmission: 1, thickness: .1, ior: 1.2, transparent: true, opacity: .55, side: T.DoubleSide, envMapIntensity: 1.2, clearcoat: 1 });
  const bed = std(0xf4ece4, { roughness: .9 }), blanket = std(0x8b2c3a, { roughness: .9 }), frame = std(0x2a1a16);
  const bubbles = [];
  [[0, 0], [-6, -4], [6, -3], [-12, -9], [11, -10], [0, -12]].forEach(([x, z], i) => {
    const b = new T.Group(); const dome = new T.Mesh(new T.SphereGeometry(2.2, 40, 24, 0, PI * 2, 0, PI * .55), bubbleM); b.add(dome);
    const base = new T.Mesh(new T.CylinderGeometry(2.25, 2.3, .2, 40), frame); base.position.y = .1; b.add(base);
    const mat = new T.Mesh(new T.BoxGeometry(1.6, .35, 2), bed); mat.position.set(0, .4, -.1); b.add(mat);
    const cov = new T.Mesh(new T.BoxGeometry(1.62, .08, 1.2), blanket); cov.position.set(0, .6, .3); b.add(cov);
    const lamp = new T.PointLight(0xffa060, 5, 6, 1.5); lamp.position.set(.9, .8, -.8); b.add(lamp);
    const bulb = new T.Mesh(new T.SphereGeometry(.07, 8, 6), new T.MeshBasicMaterial({ color: 0xffc080 })); bulb.position.copy(lamp.position); b.add(bulb);
    b.position.set(x, 0, z); scene.add(b); bubbles.push({ lamp, o: i });
  });
  // firepit
  const fire = new T.PointLight(0xff6a2a, 25, 14, 1.5); fire.position.set(0, .6, 4.5); scene.add(fire);

  S.run(dt => {
    sky.material.uniforms.t.value = S.t; sky.rotation.y = S.t * .006;
    bubbles.forEach(b => b.lamp.intensity = 4.5 + Math.sin(S.t * 2 + b.o) * .5);
    fire.intensity = 22 + Math.sin(S.t * 15) * 4 + Math.sin(S.t * 6.3) * 3;
    cam.position.set(S.p.x + S.eye.x * .7, S.p.y + S.eye.y * .4, S.p.z);
    cam.lookAt(S.p.tx + S.eye.x * 2 * S.p.in, S.p.ty + S.p.in * (6 + S.eye.y * 3), S.p.tz - S.p.in * 6);
  });
}
