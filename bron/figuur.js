import * as T from 'three';
import MAN from './man.json';
import { V, C, cl, mix, b64, canvasTex } from './basis.js';
/* ---------- het figuur ---------- */
class Man {
  constructor(mats) {
    this.root = new T.Group(); this.bones = {}; const J = MAN.J, list = [];
    this.J = {}; for (const k in J) this.J[k] = V(...J[k]);
    MAN.bones.forEach((n, i) => { const b = new T.Bone(); b.position.set(...MAN.ori[i]); this.bones[n] = b; list.push(b); this.root.add(b); });
    this.root.updateMatrixWorld(true); const sk = this.sk = new T.Skeleton(list);
    for (const n in MAN.parts) {
      const m = MAN.parts[n], g = new T.BufferGeometry(), N = m.n, I = m.m * 3, D = b64(m.d); let o = 0; const rd = (c) => { const r = new Uint16Array(c); for (let i = 0; i < c; i++) r[i] = D[o + i] | D[o + c + i] << 8; o += 2 * c; return r; }, uz = (v) => v & 1 ? -(v + 1) / 2 : v / 2;
      const co = rd(I), rp = rd(N * 3), ro = rd(N * 2), bi = D.subarray(o, o + 2 * N), bw = D.subarray(o + 2 * N), id = new Uint16Array(I), P = new Int32Array(N * 3), O = new Int32Array(N * 2); let nx = 0;
      for (let f = 0; f < I; f += 3) { let v = nx; for (let k = 0, c = nx; k < 3; k++) { id[f + k] = c - co[f + k]; if (!co[f + k]) c++; } for (let k = 0; k < 3; k++) if (id[f + k] === nx) { v = nx; let c = 0; const s = [0, 0, 0, 0, 0]; for (let q = 0; q < 3; q++) { const w = id[f + q]; if (w < v) { c++; for (let e = 0; e < 3; e++) s[e] += P[w * 3 + e]; s[3] += O[w * 2]; s[4] += O[w * 2 + 1]; } } if (!c && v) { c = 1; const w = v - 1; for (let e = 0; e < 3; e++) s[e] = P[w * 3 + e]; s[3] = O[w * 2]; s[4] = O[w * 2 + 1]; } c = c || 1; for (let e = 0; e < 3; e++) P[v * 3 + e] = Math.floor(s[e] / c) + uz(rp[e * N + v]); for (let e = 0; e < 2; e++) O[v * 2 + e] = Math.floor(s[3 + e] / c) + uz(ro[e * N + v]); nx++; } }
      const pos = new Float32Array(N * 3), nor = new Float32Array(N * 3), si = new Uint16Array(N * 4), sw = new Float32Array(N * 4);
      for (let i = 0; i < N; i++) { for (let k = 0; k < 3; k++) pos[i * 3 + k] = m.lo[k] + P[i * 3 + k] / m.q * m.sz[k]; let x = O[i * 2] / 127, y = O[i * 2 + 1] / 127; const z = 1 - Math.abs(x) - Math.abs(y); if (z < 0) { const a = x; x = (1 - Math.abs(y)) * (x >= 0 ? 1 : -1); y = (1 - Math.abs(a)) * (y >= 0 ? 1 : -1); } const l = Math.hypot(x, y, z); nor.set([x / l, y / l, z / l], i * 3); si[i * 4] = bi[i]; si[i * 4 + 1] = bi[N + i]; sw[i * 4] = bw[i] / 63; sw[i * 4 + 1] = 1 - bw[i] / 63; }
      g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3)); g.setAttribute('skinIndex', new T.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(sw, 4)); g.setIndex(new T.BufferAttribute(id, 1));
      if (n === 'head') { // lippen en wangen iets warmer
        const col = new Float32Array(N * 3), hc = V(0, 1.668, .004), base = C('#81594a'), lip = C('#86504c'), chk = C('#8f5f50'), dk = C('#6a473b'), c = new C2();
        for (let i = 0; i < N; i++) { const x = pos[i * 3], y = pos[i * 3 + 1] - hc.y, z = pos[i * 3 + 2] - hc.z, yy = y - 14 * Math.min(x * x, .0009); c.copy(base); const l = Math.exp(-(((yy + .067) / .0105) ** 4 + (x / .031) ** 4)) * (z > .07 ? 1 : 0), k = Math.exp(-(((Math.abs(x) - .05) / .02) ** 2 + ((y + .035) / .02) ** 2)) * (z > .02 ? 1 : 0), e = Math.exp(-(((Math.abs(x) - .034) / .02) ** 2 + ((y - .004) / .014) ** 2)) * (z > .05 ? .6 : 0); c.lerp(chk, k * .6).lerp(dk, e).lerp(lip, l * .85); col.set([c.r, c.g, c.b], i * 3); }
        g.setAttribute('color', new T.BufferAttribute(col, 3));
      }
      const me = new T.SkinnedMesh(g, mats[n] || mats.skin); me.bind(sk, new T.Matrix4()); me.frustumCulled = false; me.castShadow = true; me.receiveShadow = true; this.root.add(me);
    }
    this.face(mats);
  }
  face(mats) {
    const h = this.bones.head, O = V(0, 1.668, .004).sub(this.J.head); this.eyes = []; this.lids = [];
    const iris = canvasTex(256, 256, (g) => { g.fillStyle = '#f3ebe4'; g.fillRect(0, 0, 256, 256); const cx = 64, cy = 128; const r = g.createRadialGradient(cx, cy, 4, cx, cy, 31); r.addColorStop(0, '#0a0504'); r.addColorStop(.42, '#0a0504'); r.addColorStop(.5, '#4a2614'); r.addColorStop(.86, '#6b3a1d'); r.addColorStop(1, '#1d0d07'); g.fillStyle = r; g.beginPath(); g.ellipse(cx, cy, 31, 50, 0, 0, 7); g.fill(); });
    for (const s of [1, -1]) {
      const e = new T.Mesh(new T.SphereGeometry(.0150, 28, 20), new T.MeshPhysicalMaterial({ map: iris, roughness: .12, clearcoat: 1, clearcoatRoughness: .05 })); e.rotation.order = 'YXZ';
      const p = O.clone().add(V(s * .0335, .004, .0865)); const w = new T.Group(); w.position.copy(p); h.add(w); e.rotation.y = 0; w.add(e); this.eyes.push(e);
      const lg = new T.SphereGeometry(.0161, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2); const up = new T.Mesh(lg, mats.lid), lo = new T.Mesh(lg, mats.lid); up.scale.x = lo.scale.x = 1.06; w.add(up, lo); this.lids.push([up, lo]);
      const lash = new T.Mesh(new T.TorusGeometry(.0162, .0009, 6, 26, Math.PI), mats.brow); lash.rotation.x = Math.PI / 2; up.add(lash); lash.scale.x = 1.04;
      const br = new T.CatmullRomCurve3([V(-.019 * s, -.002, .0015), V(-.006 * s, .003, .003), V(.009 * s, .0035, -.001), V(.024 * s, -.002, -.0125)]); const bm = new T.Mesh(new T.TubeGeometry(br, 20, .0032, 8), mats.brow); bm.scale.set(1, 1, .55); bm.position.copy(O).add(V(s * .034, .0315, .0945)); h.add(bm); (this.brows ||= []).push(bm);
    }
  }
  look(blink, gx = 0, gy = 0) { this.eyes.forEach((e) => { e.rotation.y = -Math.PI / 2 * 0 + gx; e.rotation.x = gy; }); this.lids.forEach(([u, l]) => { u.rotation.x = mix(-.24, .46, blink); l.rotation.x = Math.PI + mix(.66, .40, blink); }); this.brows.forEach((b) => { b.position.y = V(0, 1.668, .004).sub(this.J.head).y + .0315; }); }
  /* twee-bots IK: geeft botrotaties terug */
  limb(a, t, l1, l2, pole, B1, B2, restU, restH) {
    const d = t.clone().sub(a); let L = d.length(); const m = l1 + l2 - .002; if (L > m) { t = a.clone().addScaledVector(d, m / L); L = m; } d.normalize();
    const k = pole.clone().addScaledVector(d, -pole.dot(d)).normalize(), c = cl((l1 * l1 + L * L - l2 * l2) / (2 * l1 * L), -1, 1), s = Math.sqrt(1 - c * c), e = a.clone().addScaledVector(d, c * l1).addScaledVector(k, s * l1), h = k.clone().cross(d).normalize();
    B1.position.copy(a); B1.quaternion.copy(basis(e.clone().sub(a), h, restU, restH)); B2.position.copy(e); B2.quaternion.copy(basis(t.clone().sub(e), h, restU, restH)); return t;
  }
  pose(o) {
    const { bones: b, J } = this, q = (y, p, r) => new T.Quaternion().setFromEuler(new T.Euler(p, y, r, 'YXZ'));
    const Rh = q(o.yaw + (o.hipYaw || 0), o.hipPitch || 0, o.hipRoll || 0), Rs = q(o.yaw, o.lean * .5, (o.hipRoll || 0) * -.3), Rc = q(o.yaw + (o.chestYaw || 0), o.lean, o.chestRoll || 0), Rn = q(o.yaw + (o.chestYaw || 0) * .6 + o.headYaw * .4, o.lean * .55 + o.headPitch * .4, 0), Rd = q(o.yaw + o.headYaw, o.headPitch, o.headRoll || 0);
    const at = (p, R, a, c) => p.clone().add(J[c].clone().sub(J[a]).applyQuaternion(R));
    const H = o.hips, S = at(H, Rh, 'hips', 'spine'), Ch = at(S, Rs, 'spine', 'chest'), N = at(Ch, Rc, 'chest', 'neck'), Hd = at(N, Rn, 'neck', 'head');
    const set = (n, p, r) => { b[n].position.copy(p); b[n].quaternion.copy(r); }; set('hips', H, Rh); set('spine', S, Rs); set('chest', Ch, Rc); set('neck', N, Rn); set('head', Hd, Rd);
    for (const sd of ['L', 'R']) {
      const x = sd === 'L' ? 1 : -1, sh = at(Ch, Rc, 'chest', 'sh' + sd), l1 = J['sh' + sd].distanceTo(J['el' + sd]), l2 = J['el' + sd].distanceTo(J['wr' + sd]), u0 = J['wr' + sd].clone().sub(J['el' + sd]).normalize(), h0 = u0.clone().cross(V(0, 0, 1)).normalize(), A = o['arm' + sd];
      const w = this.limb(sh, A.t, l1, l2, A.pole, b['ua' + sd], b['fa' + sd], u0, h0);
      const n0 = V(-u0.y * x * -1, u0.x * x * -1, 0); if (n0.x * x > 0) n0.negate(); n0.normalize();
      b['ha' + sd].position.copy(w); b['ha' + sd].quaternion.copy(A.q || basis(A.u, A.n, u0, n0)); if (A.follow) { const f = b['fa' + sd].quaternion.clone(); b['ha' + sd].quaternion.slerp(f, A.follow); }
      this['hand' + sd] = { u0, n0 };
      const hp = at(H, Rh, 'hips', 'hp' + sd), F = o['foot' + sd], a1 = J['hp' + sd].distanceTo(J['kn' + sd]), a2 = J['kn' + sd].distanceTo(J['an' + sd]);
      const fq = q(F.yaw, F.pitch || 0, 0), an = F.p.clone().add(V(0, 0, 0)); const kp = V(x * .16, 0, 1).applyAxisAngle(V(0, 1, 0), (F.yaw + o.yaw) / 2);
      const hu = J['kn' + sd].clone().sub(J['hp' + sd]).normalize(), hl = J['an' + sd].clone().sub(J['kn' + sd]).normalize();
      const an2 = this.limb(hp, an, a1, a2, kp, b['th' + sd], b['sh' + sd], hu, hu.clone().cross(V(0, 0, -1)).normalize());
      b['ft' + sd].position.copy(an2); b['ft' + sd].quaternion.copy(fq);
    }
  }
  hold(obj, sd, along, up, off, flip = 1) { // zet object in de hand
    const h = this.bones['ha' + sd], { u0, n0 } = this['hand' + sd], p = u0.clone().multiplyScalar(along).addScaledVector(n0, off); obj.position.copy(p.applyQuaternion(h.quaternion).add(h.position));
    const f = V(0, 0, 1), m = new T.Matrix4().makeBasis(up === 'thumb' ? n0.clone().cross(f).negate() : f.clone(), up === 'thumb' ? f : u0, up === 'thumb' ? n0 : f.clone().cross(u0)); obj.quaternion.copy(h.quaternion).multiply(new T.Quaternion().setFromRotationMatrix(m)); if (flip < 0) obj.rotateY(Math.PI);
  }
}
class C2 extends T.Color {}
function basis(u, h, u0, h0) { const M = (a, b) => { const x = a.clone().normalize(), z = x.clone().cross(b).normalize(), y = z.clone().cross(x); return new T.Matrix4().makeBasis(x, y, z); }; return new T.Quaternion().setFromRotationMatrix(M(u, h).multiply(M(u0, h0).transpose())); }


function kleding() {
  const ps = { skin: new T.MeshPhysicalMaterial({ color: '#81594a', roughness: .52, sheen: .35, sheenRoughness: .5, sheenColor: '#e8b9a4', clearcoat: .08, clearcoatRoughness: .5 }), hair: new T.MeshStandardMaterial({ color: '#120b0a', roughness: .92 }), pants: new T.MeshPhysicalMaterial({ color: '#3a2826', roughness: .88, sheen: .5, sheenRoughness: .6, sheenColor: '#a86f66' }), sweater: new T.MeshPhysicalMaterial({ color: '#d8c6b6', roughness: .95, sheen: .4, sheenRoughness: .55, sheenColor: '#ffd9c6' }), shoe: new T.MeshPhysicalMaterial({ color: '#f1e8e1', roughness: .5, clearcoat: .15 }), sole: new T.MeshStandardMaterial({ color: '#d99583', roughness: .6 }), brow: new T.MeshStandardMaterial({ color: '#150c0a', roughness: .9 }) };
  ps.head = ps.skin.clone(); ps.head.color.set('#fff'); ps.head.vertexColors = true; ps.lid = ps.skin.clone(); ps.lid.color.set('#75503f');
  // breisteek op de trui, in objectruimte
  ps.sweater.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vR;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvR=position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vR;').replace('#include <color_fragment>', '#include <color_fragment>\nfloat ax=abs(vR.x)>.2?(abs(vR.x)+vR.y)*.7:atan(vR.x,vR.z)*.15;float ay=abs(vR.x)>.2?(abs(vR.x)-vR.y)*.7:vR.y;float rb=abs(fract(ax*85.)-.5)*2.;float st=abs(fract(ay*110.+rb*.6)-.5)*2.;float fw=smoothstep(1.2,.25,fwidth(ax*85.)*2.);diffuseColor.rgb*=1.-fw*(.16*smoothstep(.55,1.,rb)+.10*smoothstep(.6,1.,st));'); };
  return ps;
}


export { Man, kleding };
