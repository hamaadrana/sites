import { T, stage, phone, still, lerp, clamp, ease, PI, rr, std, wa } from '../vendor/kit.js';
import { photo } from '../vendor/i18n.js';

const PHONE = '447598829360';
const PICS = ['gps-cs-s/ALf8eb7YIuZf1NaIgPYVs8y4BhE1ufvzQ9U8S12wXPdIW7HRfarL_N_6RmlxATQbUtRVGAtWosxnVRb9mcbFXau9kybDGAtDd_wCnqGMN_Hpsoj2xq1NxEtc5T92VAAHRA6ZbQrAV6zvFSx8WYY', 'gps-cs-s/ALf8eb4YhHS__gurrt_5V4md8PALHE36HBnSBFy_ChM3L4ox_fPMQigSC3dP3u3LouRxynEjZu9rAWrLf_0Y9A7qzvnzzlSZIa3e5e6ExWPfitXchLhAVRM4BPU2u5gGOUYt7_6rr4oQI3ThESY', 'gps-cs-s/ALf8eb5k7vZK8q_tlsVQez1LG-CRU9egDNVjn1iwRKfKpeNdKf2WSQSsVF7suN7uNIMhpDsZHF4cGIRVy2gqTZkIG_XphoUEas8i-raRXckHK8t0Yc6iU1BsNqYhHUR9eqgb-EaB3htd-4SfFXvs', 'gps-cs-s/ALf8eb7M-hOwQh3fds9Y-V8amfz3gLyZR57gbo0c53lq-G56dV7zZje0hCNdRDs2JScYCe5OboPV74bt2fKgBwdtmQL9O5BaGM7UQMVz-ytsIBZxLgLIJF61lHjV50AKZd6xEaHQexmMiWNPnFTT', 'gps-cs-s/ALf8eb6X3J8voV_DWBraUF0xvc-I16JTbEE25o6RUHX9s1nlO0vbSSQGhRkCrl6PefccgpuEYNdGOIR3TjsXygwQzFxJBctYYS537p6y3l1syVXmbf-ZftzDxjXndTCsrgf6m3ofkaEK8leXuco', 'gps-cs-s/ALf8eb7upGB8dtZPDr9eqopLFO2KWWhZmO1SjdubS3p4Lh-GrSYURcVc0RHhUghmluMDWQEMExUnHomVrtNdz7hCJ9blYoAp-8weKqBK9HUDAW4yvZ253F3bgRGj0OxGpC8aKQki0Yh_K4pyoj8', 'gps-cs-s/ALf8eb65PQldP_Lvjo_M_mVmUnnC6Yxnl9uENSGxzeVxVf6p2JA66Nysj1jm-h8u9Yf-GiJlcS06RmHyCQTl4rz33JiBhWJX6Rqoq_0MUpnBuedfMapkwYbiVBiXblBR6yu7D424_RLBcWmgFG7e', 'gps-cs-s/ALf8eb7iKn8dZjcGPK0fSZNCfdgGhueePNpryOUOiopclMUbnCvoaGS3lW4M9S03MFhm33htYnfzbfA3GLPUp0g77eqSLOfj9aAzeqhJMRGUtgf_QiBqB8KnC2XeAhRcGSsbDCrS2th196XXzSY'];
document.getElementById('pics').innerHTML = PICS.map(p => `<img src="${photo(p, 400)}" alt="A garden by B Jackson Landscaping" loading="lazy" onerror="this.remove()">`).join('');

const form = document.getElementById('form');
function quote() {
  const j = [...form.querySelectorAll('input[name=j]:checked')].map(i => i.value), g = form.querySelector('input[name=g]:checked').value, a = document.getElementById('area').value.trim();
  const list = j.length > 1 ? j.slice(0, -1).join(', ') + ' and ' + j.at(-1) : (j[0] || 'some garden work');
  document.getElementById('send').href = wa(PHONE, `Hi Billy, I found you on Google. I'm after ${list} for ${g}${a ? ` in ${a}` : ''}. Could you come round and give me a quote?`);
}
form.addEventListener('input', quote); form.addEventListener('change', quote); quote();

const S = stage({
  fov: 38,
  poses: phone ? {
    hero: { x: 0, y: 7, z: 20, ty: 0, tz: 0, mow: 0, path: 0 }, how: { x: 6, y: 9, z: 17, ty: 0, tz: 0, mow: .55, path: .3 }, work: { x: -6, y: 13, z: 16, ty: 0, tz: -2, mow: 1, path: 1 }, quote: { x: 0, y: 16, z: 14, ty: 0, tz: -4, mow: 1, path: 1 }
  } : {
    hero: { x: -6, y: 5, z: 16, ty: .6, tz: 0, mow: 0, path: 0 }, how: { x: -8, y: 7, z: 14, ty: 0, tz: 0, mow: .55, path: .3 }, work: { x: 8, y: 10, z: 13, ty: 0, tz: 0, mow: 1, path: 1 }, quote: { x: -9, y: 14, z: 12, ty: 0, tz: -1, mow: 1, path: 1 }
  },
  studio: { bg: 0xcfe3b8, lights: [[0xffffff, 3, [-4, 6, 4], 5, 5], [0xfff2c0, 2, [5, 3, 3], 3, 6]] }
});
if (S) go(S);

function go(S) {
  const { scene, cam } = S; scene.background = new T.Color(0xcfe3b8); scene.fog = new T.Fog(0xcfe3b8, 22, 55);
  scene.add(new T.HemisphereLight(0xfffbe8, 0x4a6b33, 1.3)); const sun = new T.DirectionalLight(0xfff0d0, 2); sun.position.set(-6, 12, 6); scene.add(sun);
  const soil = new T.Mesh(new T.PlaneGeometry(26, 20), std(0x5f7d3a, { roughness: 1 })); soil.rotation.x = -PI / 2; scene.add(soil);
  const onPath = (x, z) => Math.abs(x - Math.sin(z * .25) * 1.2) < 1.1 && z > -9;

  // grass blades, drawn in one go
  const N = phone ? 22000 : 42000, blade = new T.PlaneGeometry(.07, 1, 1, 4); blade.translate(0, .5, 0);
  const g = new T.InstancedBufferGeometry().copy(blade); g.instanceCount = N;
  const off = new Float32Array(N * 3), tall = new Float32Array(N), ph = new Float32Array(N), path = new Float32Array(N);
  for (let i = 0; i < N; i++) { const x = rr(-12, 12), z = rr(-9, 9); off.set([x, 0, z], i * 3); tall[i] = rr(.6, 2) * (Math.random() < .08 ? 1.6 : 1); ph[i] = rr(0, 6.3); path[i] = onPath(x, z) ? 1 : 0; }
  g.setAttribute('off', new T.InstancedBufferAttribute(off, 3)); g.setAttribute('tall', new T.InstancedBufferAttribute(tall, 1)); g.setAttribute('ph', new T.InstancedBufferAttribute(ph, 1)); g.setAttribute('onp', new T.InstancedBufferAttribute(path, 1));
  const U = { t: { value: 0 }, mow: { value: 0 }, path: { value: 0 }, push: { value: new T.Vector3(99, 0, 99) } };
  const grass = new T.Mesh(g, new T.ShaderMaterial({ uniforms: U, side: T.DoubleSide,
    vertexShader: `attribute vec3 off;attribute float tall,ph,onp;uniform float t,mow,path;uniform vec3 push;varying float y;varying float stripe;varying float wild;
      void main(){
        float h=mix(tall,.32+fract(ph*7.)*.06,mow); h*=1.-smoothstep(0.,.6,path*onp);
        vec3 p=position; y=p.y; p.y*=h; p.x*=1.+(1.-mow)*.6;
        float c=cos(ph),s=sin(ph); p.xz=mat2(c,-s,s,c)*p.xz;
        vec3 w=off+p; float k=y*y;
        float sway=sin(t*1.7+off.x*.4+off.z*.3)*.25+sin(t*3.1+ph)*.06;
        w.x+=sway*k*h*(1.-mow*.7); w.z+=(1.-mow)*sin(ph*3.)*k*h*.5;
        vec2 d=off.xz-push.xz; float r=length(d); w.xz+=normalize(d+1e-4)*k*h*smoothstep(2.2,0.,r)*1.2;
        stripe=step(.5,fract(off.x*.25))*mow; wild=1.-mow;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(w,1.);
      }`,
    fragmentShader: `varying float y;varying float stripe;varying float wild;
      void main(){vec3 lo=vec3(.16,.33,.12),hi=mix(vec3(.47,.72,.27),vec3(.62,.66,.3),wild*.6);vec3 c=mix(lo,hi,y);c*=1.+stripe*.14-.07*(1.-wild);gl_FragColor=vec4(c,1.);}` }));
  grass.frustumCulled = false; scene.add(grass);

  // weeds and dandelions that disappear as the clearance happens
  const weeds = []; const flowerM = std(0xffd84a, { roughness: .6 }), puffM = std(0xffffff, { roughness: .9 }), stemM = std(0x3b6b2a);
  for (let i = 0; i < 40; i++) { const w = new T.Group(), h = rr(1.2, 2.6), stem = new T.Mesh(new T.CylinderGeometry(.03, .04, h, 5), stemM); stem.position.y = h / 2; w.add(stem); const head = new T.Mesh(new T.SphereGeometry(rr(.15, .25), 10, 8), i % 3 ? flowerM : puffM); head.position.y = h; w.add(head); w.position.set(rr(-11, 11), 0, rr(-8, 8)); w.userData.d = rr(0, .45); scene.add(w); weeds.push(w); }

  // stepping-stone path that rises out of the ground
  const stones = [], stoneM = std(0xcfc6b5, { roughness: .9 });
  for (let z = 8; z > -9; z -= 1.15) { const s = new T.Mesh(new T.CylinderGeometry(.75, .8, .14, 9), stoneM); s.position.set(Math.sin(z * .25) * 1.2, -.2, z); s.rotation.y = rr(0, 3); s.userData.d = (8 - z) / 17; scene.add(s); stones.push(s); }
  // tidy round shrubs and a fence at the back
  const shrubM = std(0x2f6b35, { roughness: .9 }), shrubs = [];
  [[-9, -7], [-6.5, -7.5], [6, -7.4], [9, -6.8], [10.5, -2]].forEach(([x, z]) => { const s = new T.Mesh(new T.IcosahedronGeometry(1, 2), shrubM); s.position.set(x, .8, z); scene.add(s); shrubs.push(s); });
  const fenceM = std(0x8a6a4a, { roughness: .9 }); for (let x = -12; x <= 12; x += .9) { const p = new T.Mesh(new T.BoxGeometry(.8, 2.2, .1), fenceM); p.position.set(x, 1.1, -9.3); scene.add(p); }
  // a little mower that drives back and forth while the lawn gets cut
  const mower = new T.Group(); const mb = new T.Mesh(new T.BoxGeometry(1, .5, .8), std(0xd8402b, { roughness: .4 })); mb.position.y = .45; mower.add(mb);
  const handle = new T.Mesh(new T.CylinderGeometry(.04, .04, 1.4), std(0x222222)); handle.position.set(-.7, 1, 0); handle.rotation.z = .8; mower.add(handle); scene.add(mower);

  const plane = new T.Plane(new T.Vector3(0, 1, 0), 0), ray = new T.Raycaster(), v2 = new T.Vector2(), hit = new T.Vector3();
  addEventListener('pointermove', e => { v2.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); ray.setFromCamera(v2, cam); if (ray.ray.intersectPlane(plane, hit)) U.push.value.copy(hit); }, { passive: true });

  S.run(dt => {
    U.t.value = S.t; U.mow.value = S.p.mow; U.path.value = S.p.path;
    weeds.forEach(w => { const k = 1 - ease(clamp((S.p.mow - w.userData.d) / .3)); w.scale.setScalar(Math.max(.001, k)); });
    stones.forEach(s => { s.position.y = lerp(-.2, .08, ease(clamp((S.p.path - s.userData.d * .8) / .2))); });
    shrubs.forEach((s, i) => { const k = S.p.mow; s.scale.set(lerp(1.5, 1, k) + Math.sin(i + S.t) * .02 * (1 - k), lerp(1.3, .9, k), lerp(1.5, 1, k)); });
    const m = S.p.mow, on = m > .02 && m < .98; mower.visible = on;
    if (on) { const lane = Math.floor(m * 8), u = (m * 8) % 1, dir = lane % 2 ? -1 : 1; mower.position.set(-11 + lane * 3, 0, dir * lerp(-8, 8, u)); mower.rotation.y = dir > 0 ? -PI / 2 : PI / 2; }
    cam.position.set(S.p.x + S.eye.x * 1.5, S.p.y + S.eye.y * .8, S.p.z); cam.lookAt(0, S.p.ty, S.p.tz);
  });
}
