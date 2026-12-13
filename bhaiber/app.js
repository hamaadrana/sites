import { T, stage, phone, still, lerp, clamp, ease, damp, PI, rr, join, std, tex, wa } from '../vendor/kit.js';

const form = document.getElementById('form'), want = { fade: .4, top: .4, beard: .1 }; let snip = 0;
function write(e) {
  const f = new FormData(form), fade = f.get('fade'), top = f.get('top'), beard = f.get('beard');
  want.fade = { low: .2, mid: .42, high: .64 }[fade]; want.top = { buzzed: .045, short: .17, long: .4 }[top]; want.beard = { 'clean shaven': 0, 'short beard': .075, 'full beard': .27 }[beard]; if (e) snip = 1;
  document.getElementById('send').href = wa('971556913050', `Hi Bhaiber, I'd like a ${fade} fade, ${top} on top, ${beard}. When can I come in?`);
}
form.addEventListener('change', write); form.addEventListener('submit', e => e.preventDefault()); write();

const S = stage({
  fov: 26,
  poses: phone ? {
    cut: { x: .25, y: .5, s: .66, turn: -.5, px: 4.4, py: 0, ps: .5, rz: .3 }, chair: { x: .15, y: 1.35, s: .72, turn: -1.75, px: 4, py: 0, ps: .5, rz: 0 }, say: { x: 0, y: 5, s: .9, turn: -3, px: 0, py: 1.75, ps: .5, rz: 1.25 }, visit: { x: 0, y: 6, s: .9, turn: -3.6, px: .55, py: 1.25, ps: .42, rz: .22 }
  } : {
    cut: { x: .75, y: -.25, s: 1.12, turn: -.6, px: 7, py: 0, ps: 1, rz: .3 }, chair: { x: 2.45, y: -.2, s: 1.25, turn: -1.9, px: 7, py: 0, ps: 1, rz: .1 }, say: { x: 3, y: 6, s: 1.2, turn: -3, px: -2.9, py: 0, ps: 1.2, rz: .16 }, visit: { x: 4, y: 7, s: 1.2, turn: -3.6, px: 2.7, py: -1.15, ps: .92, rz: -.16 }
  },
  studio: { bg: 0xaeb4ba, lights: [[0xffffff, 8, [-5, 3, 3], 1.2, 6], [0xffffff, 8, [5, 4, 2], 1.2, 6], [0xffffff, 5, [0, 6, 1], 5, 1], [0xe0182d, 1.5, [4, -3, -3], 3, 3], [0x14161b, .6, [0, -5, 0], 10, 10]] }
});
if (S) go(S);

function go(S) {
  const { scene, cam } = S, WALL = new T.Color('#f3f4f2'), RED = new T.Color('#e0182d'), INK = new T.Color('#14161b'), bg = WALL.clone(); scene.background = bg; cam.position.z = 13;
  scene.add(new T.HemisphereLight(0xffffff, 0x8c929a, 1.2)); const key = new T.DirectionalLight(0xffffff, 2.6); key.position.set(-5, 5, 6); scene.add(key); const rim = new T.DirectionalLight(0xff4a5a, 2.2); rim.position.set(6, 2, -4); scene.add(rim);

  // A plaster barber's head. `scalp` says where hair grows and how high up it is, `jaw` does the same for the beard.
  const SS = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  function skull(v) {
    let { x, y, z } = v; const front = Math.max(0, z), low = Math.max(0, -y); let X = x * (.8 - low * .2), Y = y * 1.08, Z = z * (z > 0 ? .9 : .98);
    X *= 1 + .05 * SS(.1, .6, y) * (z < .3 ? 1 : .4); Z += front * .06 * Math.exp(-((y - .2) ** 2) * 60) - front * .075 * Math.exp(-((y - .06) ** 2) * 55 - (Math.abs(x) - .34) ** 2 * 40); Z += front * .13 * SS(.45, .95, low) * Math.exp(-x * x * 5); if (z < 0) { Z *= 1 - .22 * SS(.3, 1, low); } Y -= front * .06 * SS(.6, 1, low);
    Z += front * .03 * Math.exp(-((y + .42) ** 2) * 260 - x * x * 14) + front * .035 * Math.exp(-((y + .52) ** 2) * 260 - x * x * 16); return new T.Vector3(X, Y, Z);
  }
  const scalp = v => { const line = v.z > 0 ? lerp(-.2, .5, SS(.12, .62, v.z)) + (v.z > .5 ? -.02 + Math.abs(v.x) * .12 : 0) : lerp(-.2, -.52, SS(0, .55, -v.z)); const ear = Math.hypot((v.y + .02) * 1.1, v.z + .08) < .24 && Math.abs(v.x) > .7; return v.y > line && !ear ? clamp((v.y + .42) / 1.12) : -1; };
  const jaw = v => { if (v.z < -.02 || v.y > .02 || v.y < -.97) return 0; const cheek = lerp(.0, -.36, SS(.12, .62, v.z)), mouth = Math.abs(v.x) < .25 && v.y > -.56 && v.y < -.39 && v.z > 0, philtrum = Math.abs(v.x) < .34 && v.y > -.4 && v.y < -.29 && v.z > .5; if (mouth) return 0; if (philtrum) return .55; return v.y < cheek ? lerp(.35, 1, SS(-.2, -.75, v.y)) : 0; };
  const U = { uFade: { value: .42 }, uTop: { value: .02 }, uBeard: { value: 0 }, uT: { value: 0 }, uSway: { value: 0 } };
  const head = new T.Group(), man = new T.Group(); scene.add(man); man.add(head);
  const g = new T.SphereGeometry(1, 110, 84), p = g.attributes.position, hA = new Float32Array(p.count), jA = new Float32Array(p.count), v = new T.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); hA[i] = scalp(v); jA[i] = jaw(v); const q = skull(v); p.setXYZ(i, q.x, q.y, q.z); } g.setAttribute('aH', new T.BufferAttribute(hA, 1)); g.setAttribute('aJ', new T.BufferAttribute(jA, 1)); g.computeVertexNormals();
  const plaster = std(0xe9e6e0, { roughness: .55, clearcoat: .25, envMapIntensity: .5 }), skin = plaster.clone();
  skin.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = 'attribute float aH;attribute float aJ;varying float vH2;varying float vJ;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvH2=aH;vJ=aJ;'); s.fragmentShader = 'varying float vH2;varying float vJ;uniform float uFade,uBeard;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\nfloat dk=smoothstep(uFade-.3,uFade+.08,vH2)*step(0.,vH2);dk=max(dk,smoothstep(.2,.7,vJ)*smoothstep(.0,.07,uBeard)*.85);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.035,.032,.035),dk*.93);'); };
  head.add(new T.Mesh(g, skin));
  const nose = new T.SphereGeometry(1, 28, 22), np = nose.attributes.position; for (let i = 0; i < np.count; i++) { const y = np.getY(i), k = lerp(1, .42, SS(-.5, .9, y)); np.setXYZ(i, np.getX(i) * .135 * k, y * .27, np.getZ(i) * .2 * lerp(1, .35, SS(-.45, .95, y))); } nose.computeVertexNormals(); nose.translate(0, -.12, .9); head.add(new T.Mesh(nose, plaster));
  for (const s of [-1, 1]) {
    const e = new T.Group(); e.add(new T.Mesh(new T.SphereGeometry(1, 24, 18).scale(.07, .23, .15), plaster), new T.Mesh(new T.TorusGeometry(.15, .04, 12, 36).scale(.85, 1.35, 1).rotateY(PI / 2).translate(.04, .01, 0), plaster), new T.Mesh(new T.SphereGeometry(.065, 14, 12).translate(.03, -.2, .04), plaster)); if (s < 0) e.scale.x = -1; e.position.set(s * .79, -.03, -.08); e.rotation.y = -s * .32; head.add(e);
    const lid = new T.Mesh(new T.TubeGeometry(new T.QuadraticBezierCurve3(new T.Vector3(-.13, 0, -.035), new T.Vector3(0, -.065, .03), new T.Vector3(.13, 0, -.035)), 18, .013, 8), std(0x2a2626)); lid.position.set(s * .3, .06, .795); lid.rotation.y = s * .32; head.add(lid, new T.Mesh(new T.SphereGeometry(1, 20, 16).scale(.15, .095, .08).translate(s * .295, .08, .745), plaster));
  }
  const smile = new T.Mesh(new T.TubeGeometry(new T.QuadraticBezierCurve3(new T.Vector3(-.2, .035, -.06), new T.Vector3(0, -.035, .05), new T.Vector3(.2, .035, -.06)), 22, .011, 8), std(0x6b5f5c)); smile.position.set(0, -.505, .885); head.add(smile);
  const V = a => a.map(q => new T.Vector2(...q)); man.add(new T.Mesh(new T.CylinderGeometry(.44, .52, 1.1, 40).translate(0, -1.25, -.12), plaster));
  man.add(new T.Mesh(new T.LatheGeometry(new T.SplineCurve(V([[.5, -1.42], [.56, -1.5], [.95, -1.72], [1.65, -2.1], [2.05, -2.9], [2.15, -4.2]])).getPoints(40), 72).scale(1, 1, .72), std(0x16181d, { roughness: .5, clearcoat: .5, side: T.DoubleSide })), new T.Mesh(new T.TorusGeometry(.52, .06, 12, 48).rotateX(PI / 2).translate(0, -1.43, -.04), std(0xffffff, { roughness: .9 })));

  // Hair: each strand knows its height on the head, so the fade is one number in the shader
  const hair = std(0x17151a, { roughness: .5, envMapIntensity: .9 });
  hair.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = 'attribute vec4 aS;uniform float uFade,uTop,uBeard,uT,uSway;varying float vK;\n' + s.vertexShader.replace('#include <begin_vertex>', `
      vec3 transformed=position;float h=position.y,r=aS.y;vK=h;float L;
      if(aS.z<.5){float t=smoothstep(uFade-.02,uFade+.34,aS.x);L=mix(.0,.045,smoothstep(uFade-.2,uFade,aS.x))+(uTop-.03)*t*t*mix(.28,1.,smoothstep(.62,.93,aS.x))*(1.+aS.w*.5);}
      else L=uBeard*aS.x;
      L*=.78+.44*r;if(L<.006)transformed*=0.;transformed.y*=L;`).replace('#include <project_vertex>', `
      vec4 mvPosition=instanceMatrix*vec4(transformed,1.);
      float b=h*h*L;if(aS.z<.5){mvPosition.z-=b*1.5*(1.-aS.w*.75);mvPosition.y+=b*(aS.w*.35-.3)-b*.8*(1.-smoothstep(.6,.95,aS.x));mvPosition.x+=b*(.2*(r-.5)+sin(uT*3.+r*9.)*uSway);}
      else{mvPosition.y-=b*.85;mvPosition.z+=b*.25;mvPosition.x+=b*.35*(r-.5);}
      mvPosition=modelViewMatrix*mvPosition;gl_Position=projectionMatrix*mvPosition;`);
    s.fragmentShader = 'varying float vK;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb*=mix(.55,1.9,vK);');
  };
  {
    const K = phone ? .6 : 1, spots = [], G = PI * (3 - Math.sqrt(5)), NN = Math.round(19000 * K); for (let i = 0; i < NN; i++) { const y = 1 - (i + .5) / NN * 2, r = Math.sqrt(1 - y * y), a = i * G; v.set(Math.cos(a) * r, y, Math.sin(a) * r); const h = scalp(v), j = jaw(v); if (h >= 0) spots.push([v.clone(), h, 0, SS(.35, .75, v.z) * SS(.45, .7, v.y)]); else if (j > 0 && rr(0, 1) < Math.min(1, j * 1.4)) spots.push([v.clone(), j, 1, 0]); }
    const m = new T.InstancedMesh(new T.ConeGeometry(.0135, 1, 4, 5, true).translate(0, .5, 0), hair, spots.length), at = new Float32Array(spots.length * 4), M = new T.Matrix4(), Q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), n = new T.Vector3();
    spots.forEach(([d, h, k, f], i) => { const q = skull(d); n.set(d.x / .8, d.y / 1.08, d.z / .93).normalize(); Q.setFromUnitVectors(up, n); M.compose(q.addScaledVector(n, -.01), Q, new T.Vector3(1, 1, 1)); m.setMatrixAt(i, M); at.set([h, rr(0, 1), k, f], i * 4); });
    m.geometry.setAttribute('aS', new T.InstancedBufferAttribute(at, 4)); m.frustumCulled = false; head.add(m);
  }
  // Clippings fall when the cut changes
  const NC = 90, bits = new T.InstancedMesh(new T.CapsuleGeometry(.008, .09, 2, 5), hair.clone(), NC); bits.material = std(0x17151a); bits.frustumCulled = false; scene.add(bits); const fall = [...Array(NC)].map(() => ({ p: new T.Vector3(0, -99, 0), v: new T.Vector3(), r: rr(0, 6) })); const M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), one = new T.Vector3(1, 1, 1);

  // Barber's pole
  const pole = new T.Group(); scene.add(pole);
  const stripes = tex(512, 512, g => { g.fillStyle = '#f7f7f5'; g.fillRect(0, 0, 512, 512); const band = (c, o) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, o); g.lineTo(512, o - 512); g.lineTo(512, o - 372); g.lineTo(0, o + 140); g.fill(); }; for (const o of [0, 512, 1024]) { band('#e0182d', o); band('#14161b', o + 256); } }); stripes.wrapS = stripes.wrapT = T.RepeatWrapping; stripes.repeat.set(1, 2.6);
  const chrome = std(0xf0f3f5, { metalness: 1, roughness: .08, envMapIntensity: 1.3 }); pole.add(new T.Mesh(new T.CylinderGeometry(.62, .62, 5.4, 56, 1, true), std(0xffffff, { map: stripes, roughness: .22, clearcoat: 1, clearcoatRoughness: .04, envMapIntensity: .6 })));
  for (const s of [-1, 1]) { const c = new T.Group(); c.add(new T.Mesh(new T.LatheGeometry(V([[0, 1.02], [.3, .98], [.52, .8], [.58, .58], [.5, .44], [.72, .38], [.78, .26], [.78, .1], [.7, 0], [.62, 0]]), 56), chrome)); c.scale.y = s; c.position.y = s * 2.68; chrome.side = T.DoubleSide; pole.add(c); }

  let drag = 0, vel = 0, rest = 9; S.drag(e => { vel = e.dx * .011; drag += vel; rest = 0; }); S.canvas.style.cursor = 'grab'; const cur = { fade: .42, top: .02, beard: 0 }; let twirl = 0;
  S.run(dt => {
    const wide = phone ? 1 : clamp(cam.aspect / 1.68, .72, 1.15); cam.position.set(S.eye.x * .2, S.eye.y * .12, 13); cam.lookAt(0, 0, 0);
    const red = S.w('chair'), night = S.w('visit') + S.w('say') * 0; bg.copy(WALL).lerp(RED, red).lerp(INK, night); document.body.classList.toggle('night', red > .5 || night > .5); rim.intensity = lerp(2.2, 0, red);
    const grow = still ? 1 : ease(clamp((S.t - .5) / 1.6)); for (const k in cur) cur[k] = damp(cur[k], want[k] * (k === 'fade' ? 1 : grow), 4.5, dt); U.uFade.value = cur.fade; U.uTop.value = Math.max(.03, cur.top); U.uBeard.value = cur.beard; U.uT.value = S.t;
    if (snip) { snip = 0; twirl = 1; fall.forEach(b => { const a = rr(0, 6.3); b.p.set(man.position.x + Math.cos(a) * rr(.5, 1), man.position.y + rr(-.4, .9), Math.sin(a) * .9 + .3); b.v.set(Math.cos(a) * rr(.2, 1.3), rr(.2, 1.8), Math.sin(a) * rr(0, 1)); }); }
    twirl = damp(twirl, 0, 2.4, dt); rest += S.held ? 0 : dt; if (!S.held) { vel *= Math.exp(-dt * 3); drag += vel * .6; if (rest > 2.5) drag = damp(drag, Math.round(drag / (2 * PI)) * 2 * PI, 1.2, dt); }
    U.uSway.value = .05 + Math.min(.5, Math.abs(vel) * 4) + twirl * .25;
    man.visible = S.p.y < 4.6; man.position.set(S.p.x * wide, S.p.y + Math.sin(S.t * 1.1) * .015, 0); man.scale.setScalar(S.p.s); head.rotation.set(-S.eye.y * .1 + .04 * Math.sin(S.t * .7), S.p.turn + drag + S.eye.x * .28 + Math.sin(S.t * .4) * .16 + Math.sin(twirl * PI) * .7, 0);
    for (let i = 0; i < NC; i++) { const b = fall[i]; if (b.p.y > -9) { b.v.y -= dt * 5; b.v.multiplyScalar(1 - dt * .8); b.p.addScaledVector(b.v, dt); } E.set(b.r + S.t * 3, b.r, S.t * 2 + b.r); M.compose(b.p, Q.setFromEuler(E), one); bits.setMatrixAt(i, M); } bits.instanceMatrix.needsUpdate = true;
    stripes.offset.y -= still ? 0 : dt * .16; stripes.offset.x += still ? 0 : dt * .12; pole.visible = Math.abs(S.p.px) < 6.8; pole.position.set(S.p.px * wide, S.p.py, -.8); pole.scale.setScalar(S.p.ps); pole.rotation.set(0, S.eye.x * .3, S.p.rz + S.eye.x * .04);
  });
}
