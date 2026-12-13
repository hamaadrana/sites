import { T, stage, phone, still, lerp, clamp, ease, damp, PI, rr, join, std, wa } from '../vendor/kit.js';

const form = document.getElementById('form');
let pet = 'dog'; const swaps = [...document.querySelectorAll('.swap button')];
function setPet(p) { pet = p; swaps.forEach(b => b.setAttribute('aria-pressed', b.dataset.pet === p)); }
swaps.forEach(b => b.addEventListener('click', () => { setPet(b.dataset.pet); const r = form.querySelector(`[name=pet][value=${b.dataset.pet}]`); r.checked = true; write(); }));
function write() {
  const f = new FormData(form), name = (f.get('name') || '').trim(), needs = f.getAll('need'), kind = f.get('pet');
  const list = needs.length > 1 ? `${needs.slice(0, -1).join(', ')} and ${needs.at(-1)}` : needs[0] || 'a visit';
  document.getElementById('send').href = wa('97450628858', `Hi Fluffies, I'd like to book ${list} for my ${kind}${name ? `, ${name}` : ''}. What times do you have?`);
}
form.addEventListener('input', e => { if (e.target.name === 'pet' && e.target.value !== 'small pet') setPet(e.target.value); write(); }); form.addEventListener('submit', e => e.preventDefault()); write();

const S = stage({
  fov: 28,
  poses: phone ? {
    hero: { x: 0, y: -2.1, z: 20.5, r: 0 }, care: { x: 0, y: -2.2, z: 21, r: .15 }, book: { x: 0, y: -5.2, z: 33, r: 0 }, visit: { x: 0, y: -2.2, z: 21, r: -.1 }
  } : {
    hero: { x: -2.6, y: .1, z: 11.8, r: -.28 }, care: { x: 2.5, y: .1, z: 12, r: .3 }, book: { x: -3.4, y: .1, z: 13, r: -.35 }, visit: { x: 2.5, y: .1, z: 12, r: .3 }
  },
  studio: { bg: 0xbfe3f5, lights: [[0xffffff, 5, [-5, 5, 4], 4, 6], [0xffffff, 3, [5, 2, 4], 2, 6], [0xc9f2d9, 1.5, [0, -5, 0], 10, 10]] }
});
if (S) go(S);

function go(S) {
  const { scene, cam } = S, bg = new T.Color('#8fd3f5'), BG = { hero: new T.Color('#8fd3f5'), care: new T.Color('#c9f2d9'), book: new T.Color('#8fd3f5'), visit: new T.Color('#ffd5c9') }; scene.background = bg;
  scene.add(new T.HemisphereLight(0xfffaf2, 0xd8c3ae, 2.1)); const sun = new T.DirectionalLight(0xfff4e2, 2.2); sun.position.set(-4, 7, 6); scene.add(sun);

  // Fur: thousands of strands, each rooted on a soft shape, leaning the way it was last brushed
  const U = { uT: { value: 0 }, uTidy: { value: 0 }, uWind: { value: new T.Vector3() } };
  const blade = new T.ConeGeometry(.034, 1, 4, 3, true).translate(0, .5, 0);
  const tmp = new T.Object3D(), up = new T.Vector3(0, 1, 0), n = new T.Vector3(), q = new T.Quaternion();
  function fur(list, count, pick) {
    const total = list.reduce((a, b) => a + b.w, 0), m = new T.InstancedMesh(blade, hair, count), seedA = new Float32Array(count), tidy = new Float32Array(count), c = new T.Color(); let i = 0;
    const roots = [];
    for (const s of list) {
      const k = Math.round(count * s.w / total), G = PI * (3 - Math.sqrt(5));
      for (let j = 0; j < k && i < count; j++, i++) {
        const y = 1 - (j + .5) / k * 2, r = Math.sqrt(1 - y * y), a = j * G + rr(-.1, .1); n.set(Math.cos(a) * r, y, Math.sin(a) * r);
        const p = new T.Vector3(n.x * s.r[0], n.y * s.r[1], n.z * s.r[2]); n.set(n.x / s.r[0], n.y / s.r[1], n.z / s.r[2]).normalize();
        if (s.e) { const e = new T.Euler(...s.e); p.applyEuler(e); n.applyEuler(e); } p.add(new T.Vector3(...s.p));
        const hidden = s.skip?.(p, n); tmp.position.copy(p).addScaledVector(n, -.03); tmp.quaternion.setFromUnitVectors(up, n); const L = hidden ? .001 : s.l * rr(.75, 1.25); tmp.scale.set(hidden ? .001 : s.f || 1, L, hidden ? .001 : s.f || 1); tmp.updateMatrix(); m.setMatrixAt(i, tmp.matrix);
        seedA[i] = rr(0, 1); pick(c, p, n, s); m.setColorAt(i, c); roots.push(p.clone());
      }
    }
    m.count = i; m.geometry = blade.clone(); m.geometry.setAttribute('aS', new T.InstancedBufferAttribute(seedA, 1)); const tA = new T.InstancedBufferAttribute(tidy, 1); tA.setUsage(T.DynamicDrawUsage); m.geometry.setAttribute('aT', tA); m.frustumCulled = false;
    return Object.assign(m, { roots, tidy: tA });
  }
  const hair = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 1, envMapIntensity: .06 });
  hair.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = 'attribute float aS;attribute float aT;uniform float uT;uniform vec3 uWind;varying float vH;\n' + s.vertexShader.replace('#include <begin_vertex>', `
      vec3 transformed=position;float h=position.y;vH=h;float t=aT;
      float a=aS*6.283*7.;vec3 mess=vec3(cos(a),0.,sin(a))*(.8+.7*fract(aS*37.));
      vec3 neat=vec3(.0,0.,.18);
      vec3 lean=mix(mess,neat+mess*.16,t)*h*h*.42;lean+=uWind*h*h*(.5+aS*.5);lean.x+=sin(uT*2.+aS*20.)*.025*h;
      transformed.xz+=lean.xz/ max(.25,1.);transformed.y*=mix(.7+.6*fract(aS*91.),.8,t);`);
    s.fragmentShader = 'varying float vH;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb*=mix(.5,1.12,smoothstep(0.,.85,vH));');
  };

  const eyeM = std(0x1a120e, { roughness: .08, clearcoat: 1, envMapIntensity: 1.4 }), shine = new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), noseM = std(0x2a1a18, { roughness: .25, clearcoat: 1 }), pink = std(0xf08a92, { roughness: .5 });
  const ball = (r, p, s = [1, 1, 1], m) => { const x = new T.Mesh(new T.SphereGeometry(r, 26, 20), m); x.position.set(...p); x.scale.set(...s); return x; };
  const face = (p, n, pts) => pts.some(([x, y, z, r]) => Math.hypot(p.x - x, p.y - y, p.z - z) < r);
  const K = phone ? .62 : 1;

  function build(kind) {
    const g = new T.Group(), head = new T.Group(), ears = [], lids = []; head.position.set(0, .72, .25); g.add(head);
    const dog = kind === 'dog', A = new T.Color(dog ? '#f1d9b0' : '#f2f0ee'), B = new T.Color(dog ? '#fff7e8' : '#8e949f'), D = new T.Color(dog ? '#c98f52' : '#5f6672');
    const eyes = dog ? [[-.42, .14, .95, .27], [.42, .14, .95, .27], [0, -.14, 1.36, .27]] : [[-.44, .1, .9, .34], [.44, .1, .9, .34], [0, -.16, 1.1, .17]];
    const base = (r, p, e, c) => { const m = ball(1, p, r, new T.MeshStandardMaterial({ color: c, roughness: 1 })); if (e) m.rotation.set(...e); return m; };
    const H = [{ p: [0, 0, 0], r: [1.08, .98, .95], l: dog ? .4 : .24, w: 5, skip: (p, n) => face(p, n, eyes) }];
    if (dog) H.push({ p: [0, -.27, .86], r: [.46, .34, .42], l: .2, w: 1.1, f: .8, skip: (p, n) => face(p, n, [[0, -.1, 1.28, .22], [0, -.5, 1.2, .16]]) }, { p: [0, .82, .22], r: [.45, .3, .4], l: .55, w: .9 });
    else H.push({ p: [-.17, -.27, .92], r: [.25, .2, .2], l: .11, w: .35, f: .7 }, { p: [.17, -.27, .92], r: [.25, .2, .2], l: .11, w: .35, f: .7 });
    H.forEach(s => head.add(base(s.r, s.p, s.e, A)));
    const hf = fur(H, Math.round((dog ? 7800 : 7600) * K), (c, p, n, s) => { const k = dog ? clamp((p.z - .55) * 1.4) : clamp(.5 + .5 * Math.sin(p.x * 13) * (p.y > .12 ? 1 : 0) - (p.z > .8 && Math.abs(p.x) < .4 ? 1 : 0)); c.copy(A).lerp(B, dog ? k : k * .85); c.multiplyScalar(rr(.9, 1.06)); }); head.add(hf);
    const furs = [hf];
    for (const s of [-1, 1]) {
      const ear = new T.Group(); ear.position.set(s * (dog ? .88 : .6), dog ? .5 : .72, dog ? .02 : .05); head.add(ear);
      if (dog) { const L = [{ p: [s * .16, -.5, 0], r: [.24, .62, .3], l: .42, w: 1, e: [0, 0, s * .16] }]; ear.add(base(L[0].r, L[0].p, L[0].e, D)); const f = fur(L, Math.round(1700 * K), c => c.copy(D).multiplyScalar(rr(.85, 1.1))); ear.add(f); furs.push(f); }
      else { const cone = new T.Mesh(new T.ConeGeometry(.46, 1.05, 20).scale(1, 1, .5).translate(0, .42, 0), new T.MeshStandardMaterial({ color: B, roughness: 1 })); const inn = new T.Mesh(new T.ConeGeometry(.28, .72, 16).scale(1, 1, .3).translate(0, .4, .19), pink); ear.rotation.z = -s * .28; ear.add(cone, inn); const f = fur([{ p: [0, .14, -.02], r: [.36, .3, .17], l: .15, w: 1 }], Math.round(650 * K), c => c.copy(B).multiplyScalar(rr(.9, 1.1))); ear.add(f); furs.push(f); }
      ears.push([ear, s]);
      const e = new T.Group(); e.position.set(s * (dog ? .42 : .44), dog ? .14 : .1, dog ? .98 : .92); head.add(e);
      if (dog) e.add(ball(.165, [0, 0, 0], [1, 1.08, .7], eyeM), ball(.05, [-.05, .07, .11], [1, 1, .6], shine), ball(.022, [.05, -.05, .115], [1, 1, .6], shine));
      else e.add(ball(.215, [0, 0, 0], [1, 1, .6], std(0x7fc65a, { roughness: .1, clearcoat: 1 })), ball(.12, [0, 0, .075], [.62, 1.25, .6], eyeM), ball(.045, [-.06, .08, .14], [1, 1, .5], shine));
      lids.push(e);
    }
    if (dog) { head.add(ball(.17, [0, -.12, 1.3], [1.15, .85, .8], noseM)); const t = ball(.15, [0, -.56, 1.1], [.95, 1.35, .35], pink); t.rotation.x = -.35; head.add(t); g.userData.tongue = t; }
    else { head.add(ball(.07, [0, -.14, 1.13], [1.25, .8, .7], pink)); const w = std(0xffffff); for (const s of [-1, 1]) for (let i = -1; i < 2; i++) { const h = new T.Mesh(new T.CylinderGeometry(.004, .011, 1, 5).translate(0, .5, 0), w); h.position.set(s * .25, -.25 + i * .05, 1.05); h.rotation.set(0, s * -.3, -s * (PI / 2 - i * .16)); head.add(h); } }
    const bodyL = [{ p: [0, -1.35, -.25], r: [1.02, 1.12, .95], l: dog ? .48 : .3, w: 4.4 }, { p: [-.46, -2.25, .55], r: [.33, .24, .42], l: .22, w: .5 }, { p: [.46, -2.25, .55], r: [.33, .24, .42], l: .22, w: .5 }, { p: [0, -.75, .45], r: [.62, .6, .5], l: .5, w: 1.3 }];
    bodyL.forEach(s => g.add(base(s.r, s.p, s.e, A))); const bf = fur(bodyL, Math.round(7000 * K), (c, p, nn, s) => { const k = dog ? clamp((p.z - .1) * 1.2) : clamp(.5 + .5 * Math.sin(p.y * 9) - clamp(p.z * 1.4)); c.copy(A).lerp(B, k * (dog ? 1 : .85)).multiplyScalar(rr(.88, 1.06)); }); g.add(bf); furs.push(bf);
    const tail = new T.Group(); tail.position.set(dog ? .7 : .75, -1.75, -.75); const TL = dog ? [{ p: [.35, .4, 0], r: [.28, .55, .28], l: .5, w: 1, e: [0, 0, -.6] }] : [{ p: [.35, .25, 0], r: [.2, .6, .2], l: .3, w: 1, e: [0, 0, -.7] }, { p: [.75, .95, 0], r: [.19, .5, .19], l: .32, w: .9 }]; TL.forEach(s => tail.add(base(s.r, s.p, s.e, A))); const tf = fur(TL, Math.round(1900 * K), c => c.copy(dog ? D : B).multiplyScalar(rr(.9, 1.08))); tail.add(tf); furs.push(tf); g.add(tail);
    const collar = new T.Mesh(new T.TorusGeometry(.78, .085, 12, 48).rotateX(PI / 2).scale(1, 1, .92), std(0xff5c39, { roughness: .4 })); collar.position.set(0, -.28, .1); collar.rotation.x = .22; g.add(collar); const tag = new T.Mesh(new T.CylinderGeometry(.17, .17, .04, 28).rotateX(PI / 2), std(0xf6c945, { metalness: .9, roughness: .25, envMapIntensity: 1.2 })); tag.position.set(0, -.62, 1.22); g.add(tag);
    scene.add(g); return { g, head, ears, lids, tail, furs, tag, show: 0 };
  }
  const pets = { dog: build('dog'), cat: build('cat') };
  const shade = new T.Mesh(new T.CircleGeometry(1.9, 48).rotateX(-PI / 2), new T.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec2 v;void main(){v=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 v;void main(){gl_FragColor=vec4(.05,.2,.32,.32*smoothstep(.5,.08,length(v)));}' })); shade.position.y = -2.52; shade.visible = !phone; scene.add(shade);

  // Brushing: strands near the pointer turn tidy and stay that way
  const comb = new T.Group(); comb.add(new T.Mesh(new T.CapsuleGeometry(.17, .85, 6, 16).rotateZ(PI / 2), std(0xff5c39, { roughness: .35, clearcoat: .7 })), new T.Mesh(new T.CapsuleGeometry(.1, 1, 6, 14).translate(0, -.85, .1), std(0x173a5e, { roughness: .4 })), new T.Mesh(join([...Array(24)].map((_, i) => new T.CylinderGeometry(.012, .012, .26, 5).rotateX(PI / 2).translate(-.48 + (i % 8) * .137, -.08 + Math.floor(i / 8) * .08, -.2))), std(0xffffff))); scene.add(comb);
  const bar = document.getElementById('bar'), mood = document.getElementById('mood'); let score = 0, lastHit = null, auto = 0, words = '';
  const target = new T.Vector3(), loc = new T.Vector3(), wind = U.uWind.value; let blink = 2, brushing = 0;
  S.drag(() => {});
  S.run(dt => {
    const wide = phone ? 1 : clamp(cam.aspect / 1.68, .72, 1.12); cam.position.set(S.p.x * wide, S.p.y, S.p.z); cam.rotation.set(0, 0, 0);
    bg.copy(BG[S.a]).lerp(BG[S.b], S.k); U.uT.value = S.t;
    const now = pets[pet];
    for (const k in pets) { const o = pets[k]; o.show = damp(o.show, k === pet ? 1 : 0, 7, dt); o.g.visible = o.show > .02; const s = ease(clamp(o.show)); o.g.scale.set(lerp(.6, 1, s) * (k === pet ? 1 : s), s, lerp(.6, 1, s)); o.g.position.y = -(1 - s) * 2.5; }
    const g = now.g, breathe = Math.sin(S.t * 2.2) * .012; g.rotation.y = S.p.r + S.eye.x * .12; now.furs[0].parent.position.y = .72 + breathe * 2;
    const hx = S.eye.x - (phone ? 0 : -S.p.x * .12), hy = S.eye.y; now.head.rotation.set(clamp(-hy * .35 + .05, -.4, .4) + (phone ? -.1 : 0), clamp(hx * .65, -.75, .75) - S.p.r * .6, Math.sin(S.t * .7) * .05 + brushing * Math.sin(S.t * 5) * .04);
    now.ears.forEach(([e, s]) => { const w = Math.sin(S.t * 3 + s) * .04 + brushing * .12; if (pet === 'dog') e.rotation.z = s * w; else e.rotation.x = -w; });
    now.tail.rotation.z = Math.sin(S.t * (5 + brushing * 8)) * (.18 + brushing * .25); now.tag.rotation.z = Math.sin(S.t * 3) * .15;
    if (g.userData.tongue) g.userData.tongue.scale.y = 1.35 + Math.sin(S.t * 6) * .07;
    blink -= dt; if (blink < -.14) blink = rr(2, 5); now.lids.forEach(e => { e.scale.y = blink < 0 ? .12 : brushing > .5 ? .62 : 1; });

    const fresh = performance.now() - S.moved < 160 || S.held; let h = null;
    if (S.moved && (S.w('hero') > .4 || S.w('care') > .4) && (!phone || S.held || fresh)) h = S.hit(S.px.x, S.px.y, g.children[0].children[0]) || g.children.filter(c => c.isMesh && !c.isInstancedMesh).map(c => S.hit(S.px.x, S.px.y, c)).find(Boolean);
    if (h) target.lerp(h.point, lastHit ? .5 : 1); const on = h && fresh; brushing = damp(brushing, on ? 1 : 0, 5, dt);
    if (lastHit && h) { loc.copy(h.point).sub(lastHit).clampLength(0, .25); wind.lerp(loc.multiplyScalar(5), .3); } else wind.multiplyScalar(Math.exp(-dt * 4)); lastHit = h ? h.point.clone() : null;
    comb.visible = !!h; if (h) { comb.position.copy(h.point).addScaledVector(h.face.normal.clone().transformDirection(h.object.matrixWorld), .62); comb.lookAt(cam.position); comb.rotateZ(.3); comb.rotateY(PI); }
    auto += dt; const sweep = !S.moved && auto > 1 && !still; let sum = 0, cnt = 0;
    now.furs.forEach((f, fi) => {
      const a = f.tidy.array; let dirty = false; if (on) loc.copy(target), f.worldToLocal(loc);
      for (let i = 0; i < a.length; i += 1) { if (on) { const p = f.roots[i]; if (p) { const d = (p.x - loc.x) ** 2 + (p.y - loc.y) ** 2 + (p.z - loc.z) ** 2; if (d < .5) { a[i] = Math.min(1, a[i] + dt * 9 * (1 - d / .5)); dirty = true; } } } if (fi === 0 && (i & 15) === 0 && f.roots[i]?.z > .1) { sum += a[i]; cnt++; } }
      if (dirty) f.tidy.needsUpdate = true;
    });
    score = damp(score, cnt ? clamp(sum / cnt * 1.35) : 0, 4, dt); bar.style.width = `${4 + score * 96}%`;
    const say = score < .12 ? 'Very scruffy' : score < .4 ? 'Getting there' : score < .75 ? 'Looking handsome' : 'Fluffy. Ten out of ten.'; if (say !== words) mood.textContent = words = say;
    shade.position.x = 0; shade.scale.setScalar(1);
  });
}
