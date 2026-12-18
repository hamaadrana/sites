import { T, stage, phone, still, lerp, clamp, PI, rr, std, wa } from '../vendor/kit.js';
import { photo } from '../vendor/i18n.js';

const PHONE = '96897577728';
const PICS = ['gps-cs-s/ALf8eb4lNbqwsI7BvE6WeQXuwRUX79anzLBubw702WDglqR5eFoeeWHbLohKKa1-jVcJbwIHy3PNVSCwc9ClqL8e19p5cr_Mox_Jcy6xWyi3QWjnNZ_HXoaWO2QFYF3ziQgceUqSy0io', 'gps-cs-s/ALf8eb4NuPgqgkPlYRczV1h0prpuoZQIZsAxo_baIxklirvm-i8PZOtyitR0rqU3CooGFSWBL5rF4GSJjZMSv21xqfc_BmITNNNUCr-SQEV_GqA1xSBD3MO7lt8NmvadQda7_pOaSUnO', 'gps-cs-s/ALf8eb7N8V-hPSZFU8Oh1Yr97DImvHgK3HLzocQGDiy9rVm0OYz-BZbRklYxbnkpfMyaXitEv1fi7PTorgYXOo9NwES1gPhvfBM7cPSfnveZKmg4mVlfyYqKeEwyrp0Nv59AWW6544ro', 'gps-cs-s/ALf8eb5aKvHbFCRsoJBrgMovtx-ORWvwnAaBFt-kpH1Q3wqvhAng-Io0Yw8-xgqK26e4xU17qnOig8KyFXOcGiyaLjotDzQcIZ91tivhf4mgTgmyyVVDQUcnV4bsbPij7ea-_dLnFruZ4O2IN8iX'];
document.getElementById('pics').innerHTML = PICS.map(p => `<img src="${photo(p, 400)}" alt="Photo of Jebel Shams View Stay" loading="lazy" onerror="this.remove()">`).join('');

const form = document.getElementById('form'), date = document.getElementById('date');
date.min = new Date().toISOString().slice(0, 10); date.value = new Date(Date.now() + 9 * 864e5).toISOString().slice(0, 10);
const v = id => +document.getElementById(id).value;
function book() {
  const n = v('nights'), r = v('rooms-n'), pp = v('people'), plan = form.querySelector('input[name=plan]:checked').value;
  const d = date.value ? new Date(date.value + 'T12:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }) : 'soon';
  document.getElementById('send').href = wa(PHONE, `Hello! Do you have ${r} room${r > 1 ? 's' : ''} free at Jebel Shams View Stay from ${d} for ${n} night${n > 1 ? 's' : ''}? We're ${pp} ${pp > 1 ? 'people' : 'person'}, planning ${plan}. What's the price?`);
  document.getElementById('say').textContent = `${d} · ${n} night${n > 1 ? 's' : ''} · ${r} room${r > 1 ? 's' : ''} · ${pp} ${pp > 1 ? 'people' : 'person'}`;
}
form.addEventListener('input', book); form.addEventListener('change', book); book();

const S = stage({
  fov: 36,
  poses: phone ? {
    hero: { x: 0, y: 150, z: 150, tx: 0, ty: 0, tz: 20, walk: 0 }, trail: { x: -50, y: 70, z: 90, tx: -3, ty: 6, tz: -2, walk: .5 }, rooms: { x: 25, y: 55, z: 90, tx: -4, ty: 10, tz: 25, walk: .72 },
    book: { x: 0, y: 150, z: 110, tx: 0, ty: 0, tz: -15, walk: 1 }, said: { x: 70, y: 60, z: -80, tx: -2, ty: 6, tz: 0, walk: 1 }
  } : {
    hero: { x: 70, y: 110, z: 110, tx: 12, ty: 0, tz: 4, walk: 0 }, trail: { x: 10, y: 75, z: 75, tx: 22, ty: 4, tz: 0, walk: .5 }, rooms: { x: 40, y: 40, z: 75, tx: 2, ty: 12, tz: 20, walk: .72 },
    book: { x: -80, y: 100, z: 80, tx: -24, ty: 0, tz: 0, walk: 1 }, said: { x: 70, y: 50, z: -70, tx: -14, ty: 6, tz: 0, walk: 1 }
  }
});
if (S) go(S);

function go(S) {
  const { scene, cam } = S; scene.background = new T.Color(0xeef0e6);
  const path = z => 10 + Math.sin(z * .06) * 7;
  const hgt = (x, z) => {
    const peak = 30 * Math.exp(-((x + 26) ** 2 + (z + 14) ** 2) / 600);
    const base = 12 + Math.sin(x * .08) * 2 + Math.sin(z * .07 + x * .03) * 2.5 + peak;
    const d = Math.abs(x - path(z)), cut = clamp(1 - (d - 3) / 11);
    return base - Math.pow(cut, .8) * 30;
  };
  const R = phone ? 200 : 280, g = new T.PlaneGeometry(130, 130, R, R); g.rotateX(-PI / 2);
  const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, hgt(p.getX(i), p.getZ(i)));
  g.computeVertexNormals();
  const terr = new T.ShaderMaterial({
    extensions: { derivatives: true },
    uniforms: { fade: { value: 1 } },
    vertexShader: 'varying float h;varying vec3 n;varying vec2 w;void main(){h=position.y;n=normal;w=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying float h;varying vec3 n;varying vec2 w;
      float line(float v,float s,float k){float f=abs(fract(v/s-.5)-.5)/fwidth(v/s);return 1.-min(f/k,1.);}
      void main(){
        vec3 paper=vec3(.933,.941,.902), pine=vec3(.12,.23,.18);
        float shade=clamp(dot(normalize(n),normalize(vec3(-.6,.8,.4)))*.5+.55,0.,1.);
        vec3 c=mix(paper*vec3(.86,.9,.84),paper,shade);
        c=mix(c,mix(c,vec3(.78,.86,.76),.6),smoothstep(-10.,8.,h)*0.);
        float l=line(h,1.5,1.)*.35+line(h,7.5,1.4)*.6;
        c=mix(c,pine,l);
        float edge=smoothstep(64.,55.,max(abs(w.x),abs(w.y)));
        gl_FragColor=vec4(mix(paper,c,edge),1.);
      }`
  });
  scene.add(new T.Mesh(g, terr));

  // the W6 trail: along the canyon rim from Al Khitaym to As Sab
  const pts = []; for (let z = 34; z >= -40; z -= 2) { const x = path(z) - 13 + Math.sin(z * .25) * .8; pts.push(new T.Vector3(x, 0, z)); }
  pts.forEach(q => q.y = hgt(q.x, q.z) + .5);
  const curve = new T.CatmullRomCurve3(pts), tube = new T.TubeGeometry(curve, 300, .35, 6);
  const trail = new T.Mesh(tube, new T.MeshBasicMaterial({ color: 0xf2662a })); scene.add(trail);
  const ghost = new T.Mesh(tube, new T.MeshBasicMaterial({ color: 0xf2662a, transparent: true, opacity: .18 })); scene.add(ghost);
  const total = tube.index.count;
  const hiker = new T.Mesh(new T.SphereGeometry(1, 20, 12), new T.MeshBasicMaterial({ color: 0xf2662a })); scene.add(hiker);
  const ring = new T.Mesh(new T.RingGeometry(1.4, 1.8, 32), new T.MeshBasicMaterial({ color: 0xf2662a, transparent: true, side: T.DoubleSide })); ring.rotation.x = -PI / 2; scene.add(ring);

  // the guest house: a pin with a little box
  const hx = -4, hz = 30, home = new T.Group(), hy = hgt(hx, hz);
  const box = new T.Mesh(new T.BoxGeometry(3, 2, 2.4), new T.MeshBasicMaterial({ color: 0x1f3b2d })); box.position.y = 1; home.add(box);
  const roof = new T.Mesh(new T.ConeGeometry(2.4, 1.4, 4), new T.MeshBasicMaterial({ color: 0xf2662a })); roof.position.y = 2.7; roof.rotation.y = PI / 4; home.add(roof);
  const stick = new T.Mesh(new T.CylinderGeometry(.08, .08, 8), new T.MeshBasicMaterial({ color: 0x1f3b2d })); stick.position.y = 6; home.add(stick);
  const flag = new T.Mesh(new T.PlaneGeometry(2.4, 1.4), new T.MeshBasicMaterial({ color: 0xf2662a, side: T.DoubleSide })); flag.position.set(1.2, 9.3, 0); home.add(flag);
  home.position.set(hx, hy, hz); scene.add(home);
  // dashed drive from the house to the trailhead
  const road = new T.Line(new T.BufferGeometry().setFromPoints([0, .25, .5, .75, 1].map(t => { const x = lerp(hx, pts[0].x, t), z = lerp(hz, pts[0].z, t); return new T.Vector3(x, hgt(x, z) + .6, z); })), new T.LineDashedMaterial({ color: 0x1f3b2d, dashSize: 1, gapSize: .7 }));
  road.computeLineDistances(); scene.add(road);

  // clouds drifting below the summit
  const clouds = []; for (let i = 0; i < 7; i++) { const c = new T.Mesh(new T.SphereGeometry(1, 16, 10), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .3, depthWrite: false })); c.scale.set(rr(4, 8), rr(.8, 1.4), rr(2, 4)); c.userData = { x: rr(-60, 60), z: rr(-50, 50), s: rr(1, 2.5) }; c.position.y = rr(44, 50); scene.add(c); clouds.push(c); }

  const km = document.getElementById('km'), alt = document.getElementById('alt'), q = new T.Vector3(); let shown = -1;
  S.run(dt => {
    const w = clamp(S.p.walk);
    trail.geometry.setDrawRange(0, Math.floor(total * w / 3) * 3);
    curve.getPointAt(Math.max(.001, w), q); hiker.position.copy(q).y += .6; ring.position.copy(q).y += .3;
    const pulse = (S.t * .8) % 1; ring.scale.setScalar(1 + pulse * 2); ring.material.opacity = 1 - pulse;
    flag.rotation.y = Math.sin(S.t * 3) * .25; flag.scale.x = 1 + Math.sin(S.t * 5) * .04;
    const kmv = (w * 4.8).toFixed(1); if (kmv !== shown) { shown = kmv; km.textContent = kmv + ' km'; alt.textContent = Math.round(1950 + q.y * 3) .toLocaleString('en') + ' m'; }
    clouds.forEach(c => { const u = c.userData; u.x += dt * u.s * (still ? 0 : 1); if (u.x > 70) u.x = -70; c.position.x = u.x; c.position.z = u.z; });
    cam.position.set(S.p.x + S.eye.x * 4, S.p.y + S.eye.y * 2, S.p.z); cam.lookAt(S.p.tx, S.p.ty, S.p.tz);
  });
}
