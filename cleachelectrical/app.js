import { T, stage, phone, still, lerp, clamp, ease, PI, rr, std, tex, wa } from '../vendor/kit.js';
import { photo } from '../vendor/i18n.js';

const PHONE = '447922302928';
const PICS = ['gps-cs-s/ALf8eb5obcMGuRAYYM8m7O4rjNWJrhfKWtEKNTgJAStV0zsDZCvxcBRO9hqoOD6SLIM-BK27OTh4ZwN-PMAmBIfq3AjP4fT3C-_7oPLJx-Q11N22-S1WByG5zGDOmL2_06SzukfYEsqaDbnLrk0', 'gps-cs-s/ALf8eb5Bz4bCBqyD-nkaqn3b_zzjca34JubmzMQJ60C0vXDpUvU1cE1cw00bNgJEn2t9dpP728D4IUBpqOMWNLCTGaWMgAlydCesr7YUYytDvX8RCUu8QboSWLPiGG1s4M73CFOEKEM', 'gps-cs-s/ALf8eb6DGocbuveL9it2JB6Rp6yTzdDdLtbsZ1kPPO0t8IOuNTucrg-zF1NUSz9uBYjtF4L4pbri4lE1JC1-qcB0GNrOI92v4FeW2calAYyIWHSJZbEYiPbCI5Ic03zsZZ4Yohgjq-fc', 'gps-cs-s/ALf8eb5iNERF9rgTFUuAUwY8UWmwuSN2FOAi4nYCF_XPV1txOyv0fNAgu-fqGEXoniiW7CmVhSGfleLuS-7c8pShZv0I2Gw1NdOFhu2EQl_gM8PImQB7hb4RnpolmLxgd3FePCal3TY1fUE2SwM'];
document.getElementById('pics').innerHTML = PICS.map(p => `<img src="${photo(p, 400)}" alt="Work by C Leach Electrical" loading="lazy" onerror="this.remove()">`).join('');

const form = document.getElementById('form');
function quote() {
  const job = form.querySelector('input[name=job]:checked').value, note = document.getElementById('note').value.trim(), pc = document.getElementById('pc').value.trim();
  document.getElementById('send').href = wa(PHONE, `Hi Chris, found you on Google. ${job}${pc ? ` (${pc})` : ''}.${note ? ' ' + note + (/[.!?]$/.test(note) ? '' : '.') : ''} Could you come and have a look?`);
}
form.addEventListener('input', quote); form.addEventListener('change', quote); quote();

const S = stage({
  fov: 30,
  poses: phone ? {
    hero: { x: 0, y: -2.6, z: 15, ry: -.25, rx: .08, lid: .35, s: .62 }, work: { x: 0, y: 2.6, z: 15, ry: .5, rx: .25, lid: 1, s: .55 }, reviews: { x: 0, y: 3, z: 15, ry: -.6, rx: .1, lid: .9, s: .5 }, quote: { x: 0, y: 4.2, z: 15, ry: .2, rx: .5, lid: .2, s: .5 }
  } : {
    hero: { x: 2.6, y: -.6, z: 14, ry: -.35, rx: .06, lid: .35, s: .72 }, work: { x: -2.8, y: -.4, z: 14, ry: .5, rx: .12, lid: 1, s: .66 }, reviews: { x: 2.9, y: -.4, z: 14, ry: -.55, rx: .1, lid: .9, s: .66 }, quote: { x: -2.8, y: -.3, z: 14, ry: .35, rx: .25, lid: .2, s: .64 }
  },
  studio: { bg: 0x0b0d0c, lights: [[0xffffff, 3, [-4, 5, 5], 4, 4], [0xc8ff3d, 1.2, [5, 0, 3], 2, 6], [0x88aaff, 1, [0, -5, 2], 6, 3]] }
});
if (S) go(S);

function go(S) {
  const { scene, cam } = S; scene.background = new T.Color(0x0b0d0c);
  scene.add(new T.HemisphereLight(0xffffff, 0x222222, .6));
  const key = new T.DirectionalLight(0xffffff, 1.6); key.position.set(-4, 6, 8); scene.add(key);

  const board = new T.Group(); scene.add(board);
  const white = std(0xeeeeea, { roughness: .35, clearcoat: .4 }), grey = std(0x9a9d9a, { roughness: .5 }), dark = std(0x1c1f1d, { roughness: .5 });
  const box = new T.Mesh(new T.BoxGeometry(6.4, 3.2, 1.2), white); board.add(box);
  const recess = new T.Mesh(new T.BoxGeometry(6, 1.6, .2), dark); recess.position.set(0, 0, .55); board.add(recess);
  const XS = [-2.75, ...Array.from({ length: 9 }, (_, i) => -2.4 + .56 * (i + 1))];
  const label = tex(1024, 64, (g, w, h) => { g.fillStyle = '#f4f4ef'; g.fillRect(0, 0, w, h); g.fillStyle = '#222'; g.font = '600 19px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; ['MAIN', 'COOK', 'SHWR', 'KITCH', 'DN SKT', 'UP SKT', 'LT DN', 'LT UP', 'OUT', 'SPARE'].forEach((t, i) => g.fillText(t, (XS[i] + 2.95) / 5.9 * w, h / 2)); });
  const strip = new T.Mesh(new T.PlaneGeometry(5.9, .36), new T.MeshBasicMaterial({ map: label })); strip.position.set(0, 1.12, .61); board.add(strip);

  // breakers
  const NB = 10, brk = [], levG = new T.BoxGeometry(.22, .5, .22);
  for (let i = 0; i < NB; i++) {
    const g = new T.Group(), main = i === 0, w = main ? .9 : .5;
    const body = new T.Mesh(new T.BoxGeometry(w * .95, 1.4, .5), main ? std(0xf2f2ee, { roughness: .3 }) : white); g.add(body);
    const lever = new T.Mesh(levG, main ? std(0xd8282b, { roughness: .35 }) : dark); lever.position.set(0, 0, .35); g.add(lever);
    const led = new T.Mesh(new T.CircleGeometry(.06, 12), new T.MeshBasicMaterial({ color: 0xc8ff3d })); led.position.set(0, -.5, .26); g.add(led);
    g.position.set(XS[i], 0, .7); board.add(g);
    brk.push({ g, lever, led, on: i !== 4, t: i !== 4 ? 1 : 0 });
  }
  // flap (clear lid), hinged at the top
  const hinge = new T.Group(); hinge.position.set(0, 1.6, .65); board.add(hinge);
  const lid = new T.Mesh(new T.BoxGeometry(6.2, 2.8, .05), new T.MeshPhysicalMaterial({ color: 0xdfe8ee, transmission: 1, roughness: .1, thickness: .05, transparent: true, opacity: .45 })); lid.position.y = -1.4; hinge.add(lid);

  // cables out of the top, carrying pulses of current
  const cableM = [], cables = new T.Group(); board.add(cables);
  for (let i = 0; i < NB; i++) {
    const x = brk[i].g.position.x, pts = [new T.Vector3(x, 1.4, .2), new T.Vector3(x, 2.4, .1), new T.Vector3(x * 1.4 + rr(-1, 1), 4.5, rr(-1, .5)), new T.Vector3(x * 2.4 + rr(-2, 2), 9, rr(-3, 0))];
    const m = new T.ShaderMaterial({ uniforms: { t: { value: 0 }, on: { value: 1 }, o: { value: rr(0, 1) } },
      vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'varying vec2 u;uniform float t,on,o;void main(){float p=smoothstep(.85,1.,fract(u.x*3.-t*1.2+o));vec3 base=vec3(.16,.17,.16);vec3 c=base+vec3(.78,1.,.24)*p*on*1.4+vec3(.05,.06,.02)*on;gl_FragColor=vec4(c,1.);}' });
    cables.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 60, .07, 6), m)); cableM.push(m);
  }

  // sparks when you flip one back on
  const SP = 60, spG = new T.BufferGeometry(), spP = new Float32Array(SP * 3), spV = []; for (let i = 0; i < SP; i++) spV.push(new T.Vector3());
  spG.setAttribute('position', new T.BufferAttribute(spP, 3));
  const sparks = new T.Points(spG, new T.PointsMaterial({ color: 0xc8ff3d, size: .07, transparent: true })); board.add(sparks); let spLife = 0;
  const status = document.getElementById('status');
  const set = () => { const off = brk.filter(b => !b.on).length; status.textContent = off ? `● ${off} circuit${off > 1 ? 's' : ''} tripped` : '● all circuits on. Nice work.'; status.classList.toggle('ok', !off); };
  S.canvas.addEventListener('pointerdown', e => {
    const h = S.hit(e.clientX, e.clientY, board); if (!h) return;
    const b = brk.find(b => { let o = h.object; while (o) { if (o === b.g) return true; o = o.parent; } return false; }); if (!b) return;
    b.on = !b.on; set();
    if (b.on) { spLife = 1; for (let i = 0; i < SP; i++) { spP.set([b.g.position.x, .2, 1], i * 3); spV[i].set(rr(-2, 2), rr(-1, 3), rr(0, 2)); } }
  });
  set();

  S.run(dt => {
    for (let i = 0; i < NB; i++) {
      const b = brk[i]; b.t = lerp(b.t, b.on ? 1 : 0, still ? 1 : 1 - Math.exp(-dt * 18));
      b.lever.position.y = lerp(-.32, .32, b.t); b.lever.rotation.x = lerp(.5, -.5, b.t);
      b.led.material.color.set(b.on ? 0xc8ff3d : 0x551111);
      cableM[i].uniforms.t.value = S.t; cableM[i].uniforms.on.value = brk[0].on ? b.t : 0;
    }
    hinge.rotation.x = -ease(S.p.lid) * 1.9;
    if (spLife > 0) { spLife -= dt * 1.5; for (let i = 0; i < SP; i++) { spV[i].y -= 6 * dt; spP[i * 3] += spV[i].x * dt; spP[i * 3 + 1] += spV[i].y * dt; spP[i * 3 + 2] += spV[i].z * dt; } spG.attributes.position.needsUpdate = true; }
    sparks.material.opacity = Math.max(0, spLife); sparks.visible = spLife > 0;
    board.position.set(S.p.x, S.p.y, 0); board.scale.setScalar(S.p.s);
    board.rotation.set(S.p.rx + S.eye.y * -.12, S.p.ry + S.eye.x * .25, 0);
    cam.position.set(0, 0, S.p.z); cam.lookAt(0, 0, 0);
  });
}
