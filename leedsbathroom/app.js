import { T, stage, phone, still, lerp, clamp, ease, PI, rr, std, tex, wa } from '../vendor/kit.js';
import { photo } from '../vendor/i18n.js';

const PHONE = '447877317955';
const PICS = ['gps-cs-s/ALf8eb72Woq8htrs_mHANHQvqkpwohnzmqjW2kwU-yDAdMf5rbH1kvRt9VvC5YVM69hag6LrYbKU6waMtOQJGaiQIFlrmRUGdcehXtNabXc6aUnw4VnrPOYExy2zUin_M9nW0-wYvNZJQgC89MI', 'gps-cs-s/ALf8eb4PW-vAl9bTYxnUL7Pxj80moCZRtvL-fxJ7-1S7rP1J3fUItjOi1mqgrEu8AjZdv6Wqc9Gvnu-Zh-ccJAqJX1LsNuFcb1LkZgqIQTv7C_PWxog6cu_nhk6snFU05Dq2vpbu5P9UXd3SJT87', 'gps-cs-s/ALf8eb5aMxqG2-S6LslmT_-SOfNhuKwwn_ni1gnnzXTxXfw3uri0r6FoDG5802rBnmabjh5U3W5M7tf63VfigzcleRtgD-3Q5k4AKp8nE4AFzHN35qFm1Y9vpVyMePNGWf_zyaxQ08EFtWYlRKTL', 'gps-cs-s/ALf8eb6I1Hmiy-q1YhI2IRlMl3mp_ksydpfCClWDC_NtZoe90fwSEVAfo40Xl2wKciSLkwTZMIQhDfN2Xvlj1MsN9a1iq3yWa3S05ncgqrqIpJUJeHnVWgF0RaByTinKT0idzXscHX6P'];
document.getElementById('pics').innerHTML = PICS.map(p => `<img src="${photo(p, 400)}" alt="A bathroom fitted by Leeds Bathroom Specialists" loading="lazy" onerror="this.remove()">`).join('');

const form = document.getElementById('form');
function quote() {
  const j = form.querySelector('input[name=j]:checked').value, w = form.querySelector('input[name=w]:checked').value, a = document.getElementById('area').value.trim();
  document.getElementById('send').href = wa(PHONE, `Hi Jason, I found you on Google. I'm looking for ${j}${a ? ` in ${a}` : ''}, ideally ${w}. Could you come and price it up? I can send photos.`);
}
form.addEventListener('input', quote); form.addEventListener('change', quote); quote();

const S = stage({
  fov: 34,
  poses: phone ? {
    hero: { x: 0, y: -4.5, z: 24, ry: .25, flip: 0, wet: 1, sx: 1.4 }, refit: { x: 0, y: 1, z: 22, ry: -.35, flip: .55, wet: .4, sx: 1.4 }, jason: { x: 0, y: 2, z: 22, ry: .35, flip: 1, wet: 0, sx: 1.4 }, quote: { x: 0, y: 3, z: 26, ry: 0, flip: 1, wet: .8, sx: 1.4 }
  } : {
    hero: { x: 5, y: 0, z: 20, ry: -.35, flip: 0, wet: 1, sx: 0 }, refit: { x: -5, y: 0, z: 20, ry: .35, flip: .55, wet: .4, sx: 0 }, jason: { x: 5.5, y: 0, z: 20, ry: -.3, flip: 1, wet: 0, sx: 0 }, quote: { x: -5.5, y: 0, z: 22, ry: .3, flip: 1, wet: .8, sx: 0 }
  },
  studio: { bg: 0xf2efe9, lights: [[0xffffff, 4, [-4, 6, 6], 5, 5], [0xd8f0ec, 2, [6, 2, 4], 3, 6], [0xffffff, 1, [0, -6, 2], 8, 3]] }
});
if (S) go(S);

function go(S) {
  const { scene, cam } = S; scene.background = new T.Color(0xf2efe9);
  scene.add(new T.HemisphereLight(0xffffff, 0xc9c2b4, .8)); const key = new T.DirectionalLight(0xffffff, 1.6); key.position.set(-5, 6, 9); scene.add(key);

  const oldT = tex(256, 256, (g, w, h) => { g.fillStyle = '#e6d6b3'; g.fillRect(0, 0, w, h); g.strokeStyle = '#b89e70'; g.lineWidth = 10; g.strokeRect(22, 22, w - 44, h - 44); g.fillStyle = '#8f6e44'; g.beginPath(); g.arc(w / 2, h / 2, 26, 0, 7); g.fill(); g.fillStyle = '#d0bc93'; for (let i = 0; i < 200; i++) g.fillRect(Math.random() * w, Math.random() * h, 2, 2); });
  const newT = tex(512, 512, (g, w, h) => {
    g.fillStyle = '#f7f6f2'; g.fillRect(0, 0, w, h);
    for (let k = 0; k < 9; k++) { g.strokeStyle = `rgba(110,120,118,${.12 + Math.random() * .18})`; g.lineWidth = Math.random() * 2.5 + .5; g.beginPath(); let x = Math.random() * w, y = 0; g.moveTo(x, y); while (y < h) { x += (Math.random() - .45) * 40; y += 18; g.lineTo(x, y); } g.stroke(); }
  });
  const grout = std(0xd8d4cc, { roughness: .9 });
  const faceOld = std(0xffffff, { map: oldT, roughness: .5 }), faceNew = std(0xffffff, { map: newT, roughness: .12, clearcoat: 1, clearcoatRoughness: .08 });
  const faceTeal = std(0x0f3b3a, { roughness: .15, clearcoat: 1 });
  // box faces: +x,-x,+y,-y,+z(front),-z(back)
  const C = 12, R = 9, sz = 1, N = C * R, geo = new T.BoxGeometry(.96, .96, .12);
  const wallA = new T.InstancedMesh(geo, [grout, grout, grout, grout, faceOld, faceNew], N);
  const wallB = new T.InstancedMesh(geo, [grout, grout, grout, grout, faceOld, faceTeal], N);
  const wall = new T.Group(); wall.add(wallA, wallB); scene.add(wall);
  const cells = []; let na = 0, nb = 0;
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
    const teal = r === 3 || (r === 4 && c % 2 === 0);
    cells.push({ x: (c - (C - 1) / 2) * sz, y: (r - (R - 1) / 2) * sz, m: teal ? wallB : wallA, i: teal ? nb++ : na++, d: (c + (R - r) * .7) / (C + R * .7) });
  }
  wallA.count = na; wallB.count = nb;
  const back = new T.Mesh(new T.PlaneGeometry(C * sz + .2, R * sz + .2), grout); back.position.z = -.1; wall.add(back);

  // chrome rain shower
  const chrome = std(0xffffff, { metalness: 1, roughness: .08, envMapIntensity: 1.6 });
  const shower = new T.Group(); wall.add(shower);
  const arm = new T.Mesh(new T.CylinderGeometry(.07, .07, 2.2, 16), chrome); arm.rotation.x = PI / 2; arm.position.set(0, 3.6, 1.1); shower.add(arm);
  const head = new T.Mesh(new T.CylinderGeometry(.9, .9, .1, 48), chrome); head.position.set(0, 3.55, 2.2); shower.add(head);
  const plate = new T.Mesh(new T.CylinderGeometry(.85, .85, .02, 48), std(0x333333, { roughness: .4 })); plate.position.set(0, 3.49, 2.2); shower.add(plate);
  // water
  const WN = 500, wp = new Float32Array(WN * 6), drops = []; for (let i = 0; i < WN; i++) { const a = rr(0, 6.3), r = Math.sqrt(rr(0, 1)) * .8; drops.push({ x: Math.cos(a) * r, z: 2.2 + Math.sin(a) * r, y: rr(-4.5, 3.4), v: rr(9, 12) }); }
  const wg = new T.BufferGeometry(); wg.setAttribute('position', new T.BufferAttribute(wp, 3));
  const water = new T.LineSegments(wg, new T.LineBasicMaterial({ color: 0x6aa9a2, transparent: true, opacity: .5 })); shower.add(water);
  const tray = new T.Mesh(new T.BoxGeometry(4, .15, 3), std(0xffffff, { roughness: .2, clearcoat: 1 })); tray.position.set(0, -4.55, 1.5); wall.add(tray);

  const ray = new T.Raycaster(), v2 = new T.Vector2(), hit = new T.Vector3(), plane = new T.Plane(new T.Vector3(0, 0, 1), 0); let touch = new T.Vector3(99, 99, 0), touchT = -9;
  addEventListener('pointermove', e => { v2.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); ray.setFromCamera(v2, cam); const inv = new T.Matrix4().copy(wall.matrixWorld).invert(); const r2 = ray.ray.clone().applyMatrix4(inv); if (r2.intersectPlane(plane, hit)) { touch.copy(hit); touchT = S.t; } }, { passive: true });

  const M = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), p = new T.Vector3(), one = new T.Vector3(1, 1, 1);
  S.run(dt => {
    const f = S.p.flip;
    for (const c of cells) {
      const k = ease(clamp((f - c.d * .7) / .3)), dx = c.x - touch.x, dy = c.y - touch.y, dist = Math.hypot(dx, dy);
      const wave = Math.max(0, 1 - (S.t - touchT) * .7) * Math.sin(dist * 2.2 - S.t * 6) * Math.exp(-dist * .45) * .25;
      p.set(c.x, c.y, Math.sin(k * PI) * .8 + wave); e.set(wave * .3, k * PI, 0); q.setFromEuler(e); M.compose(p, q, one); c.m.setMatrixAt(c.i, M);
    }
    wallA.instanceMatrix.needsUpdate = wallB.instanceMatrix.needsUpdate = true;
    const wet = S.p.wet; water.material.opacity = .5 * wet; water.visible = wet > .02;
    if (water.visible) for (let i = 0; i < WN; i++) { const d = drops[i]; if (!still) d.y -= d.v * dt; if (d.y < -4.4) d.y = 3.4; wp.set([d.x, d.y, d.z, d.x, d.y + .35, d.z], i * 6); }
    wg.attributes.position.needsUpdate = true;
    wall.position.set(S.p.x, S.p.y, 0); wall.rotation.set(S.eye.y * -.08, S.p.ry + S.eye.x * .15, 0); wall.scale.setScalar(phone ? .7 : .84);
    cam.position.set(0, 0, S.p.z); cam.lookAt(0, 0, 0);
  });
}
