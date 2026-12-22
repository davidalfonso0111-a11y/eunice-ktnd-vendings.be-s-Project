/* Bron van de introfilm (media/intro-*.mp4). Wordt niet op de site geladen, enkel gebruikt om de film te renderen. */
import * as T from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import { V, C, cl, sm, seg, mix, K, KC, canvasTex, automaat, studio, PEACH, CREAM } from './basis.js';
import { Man, kleding } from './figuur.js';
export const DUR = 9.3;
/* ---------- scène ---------- */
export function create(canvas, { onReady, dpr } = {}) {
  const R = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  R.outputColorSpace = T.SRGBColorSpace; R.toneMapping = T.ACESFilmicToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap;
  let DPR = dpr || Math.min(devicePixelRatio || 1, 2);
  const S = new T.Scene(); S.background = C('#070404'); S.fog = new T.Fog('#070404', 5, 13);
  const cam = new T.PerspectiveCamera(32, 1, .05, 40);

  // omgevingslicht: zachte studiopanelen in rose en crème
  S.environment = studio(R); S.environmentIntensity = .55;

  const { M, mc, F, wcx, rows, SEL, selSpiral, selX, led, tagM, signM, ringM, pulses, scr, binL, flapP, rdY, bottle, phone } = automaat(S);
  /* --- ruimte --- */
  const wall = new T.Mesh(new T.PlaneGeometry(26, 9), new T.ShaderMaterial({ uniforms: { k: { value: 0 } }, vertexShader: 'varying vec2 u;void main(){u=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform float k;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}void main(){vec2 p=u-vec2(.1,-3.2);float r=exp(-dot(p*vec2(.36,.42),p*vec2(.36,.42)));vec3 c=mix(vec3(.010,.006,.006),vec3(.105,.045,.043),r*k);c+=vec3(.045,.020,.018)*k*exp(-pow((u.x-3.4)*.55,2.))*exp(-pow((u.y+2.8)*.3,2.));c+=(h(gl_FragCoord.xy)-.5)*.008;gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' })); wall.position.set(0, 4.4, -1.9); S.add(wall);
  // roségouden bogen achter de automaat
  const arcM = new T.MeshStandardMaterial({ color: '#d99583', metalness: 1, roughness: .25, emissive: '#e8a58c', emissiveIntensity: .0 }); const arcs = [1.55, 1.95].map((r, i) => { const a = new T.Mesh(new T.TorusGeometry(r, .008 + .004 * (1 - i), 10, 160), arcM); a.position.set(.15, 1.0, -1.5 - i * .15); S.add(a); return a; });
  const flr = new Reflector(new T.PlaneGeometry(26, 16), { textureWidth: 1024, textureHeight: 1024, clipBias: .002, multisample: 0, shader: { name: 'vloer', uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, k: { value: 0 } }, vertexShader: 'uniform mat4 textureMatrix;varying vec4 v;varying vec3 w;void main(){v=textureMatrix*vec4(position,1.);w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform sampler2D tDiffuse;uniform float k;varying vec4 v;varying vec3 w;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
void main(){vec2 u=v.xy/v.w;vec3 c=vec3(0.);float a=h(gl_FragCoord.xy)*6.28,s=0.;for(int i=0;i<12;i++){float f=float(i)+.5,r=sqrt(f/12.)*.011,t=f*2.4+a;vec2 o=vec2(cos(t)*.55,sin(t)*1.6)*r;c+=min(texture2D(tDiffuse,u+o).rgb,vec3(4.));}c/=12.;
vec3 e=normalize(cameraPosition-w);float fr=.22+.62*pow(1.-max(e.y,0.),3.);vec3 b=vec3(.016,.010,.0095);float g=exp(-pow(length((w.xz-vec2(-.1,1.0))*vec2(.62,.85)),2.));b+=vec3(.075,.034,.028)*g*k;vec3 o=b+c*fr;float d=smoothstep(4.,9.,length(w.xz));gl_FragColor=vec4(mix(o,vec3(.004,.0025,.0025),d),1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` } }); flr.rotation.x = -Math.PI / 2; flr.position.y = 0; S.add(flr);
  const shad = new T.Mesh(new T.PlaneGeometry(12, 9), new T.ShadowMaterial({ opacity: .55, transparent: true })); shad.rotation.x = -Math.PI / 2; shad.position.set(0, .002, 1.5); shad.receiveShadow = true; S.add(shad);
  // zwevend stof in het licht
  const dN = 130, dP = new Float32Array(dN * 3), rnd = ((s) => () => (s = (s * 16807) % 2147483647) / 2147483647)(77); for (let i = 0; i < dN; i++) dP.set([(rnd() - .4) * 5, rnd() * 2.6, rnd() * 3.4 - .8], i * 3); const dG = new T.BufferGeometry(); dG.setAttribute('position', new T.BufferAttribute(dP, 3)); const dot = canvasTex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,225,205,1)'); r.addColorStop(1, 'rgba(255,225,205,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }); const dust = new T.Points(dG, new T.PointsMaterial({ map: dot, size: .016, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending })); S.add(dust);
  const glowM = new T.SpriteMaterial({ map: dot, color: '#f0a78c', transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending }); const glow = new T.Sprite(glowM); glow.scale.set(3.4, 3.4, 1); glow.position.set(-.1, 1.15, .75); S.add(glow);

  /* --- licht --- */
  const key = new T.SpotLight('#fff3ec', 0, 12, .52, .8, 1.6); key.position.set(2.9, 4.3, 3.9); key.target.position.set(.15, .8, .6); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -.0004; key.shadow.normalBias = .012; key.shadow.radius = 5; key.shadow.camera.near = 2; key.shadow.camera.far = 9; S.add(key, key.target);
  const rim = new T.SpotLight('#ffb3a2', 0, 12, .7, .9, 1.5); rim.position.set(-3.2, 2.7, -.6); rim.target.position.set(.3, 1.1, .9); S.add(rim, rim.target); const rim2 = new T.SpotLight('#ffd6c0', 0, 12, .6, .9, 1.5); rim2.position.set(3.2, 2.5, -.9); rim2.target.position.set(.2, 1.2, .9); S.add(rim2, rim2.target);
  const fill = new T.SpotLight('#fff1e8', 0, 9, .42, 1, 1.4); fill.position.set(-1.9, 2.1, 3.7); fill.target.position.set(.1, 1.45, 1.0); S.add(fill, fill.target); const win = new T.PointLight('#ffe2d2', 0, 4.5, 1.5); win.position.set(-.15, 1.22, .80); S.add(win); const ins = [1.60, 1.18, .74].map((y) => { const l = new T.PointLight('#ffe4d2', 0, 1.3, 1.3); l.position.set(wcx, y, .345); mc.add(l); return l; });

  /* --- figuur --- */
  const ps = kleding();
  const man = new Man(ps); S.add(man.root);

  /* --- beweging --- */
  const D2 = Math.PI / 180, P0 = V(3.70, 0, 1.50), PS = V(.50, 0, 1.03), PG = V(.09, 0, .95), PL = P0.distanceTo(PS), DIR = PS.clone().sub(P0).normalize(), WY = Math.atan2(DIR.x, DIR.z), tW0 = .35, tW1 = 2.95, STR = 1.36;
  const dist = (t) => { const u = cl((t - tW0) / (tW1 - tW0)); return PL * (u < .78 ? u * 1.14 : 1 - (1 - .78 * 1.14) * Math.pow(1 - (u - .78) / .22, 2.23)); };
  const yawOf = (t) => K(t, [[2.35, WY], [3.0, -170 * D2], [4.65, -170 * D2], [5.6, -168 * D2], [6.5, -62 * D2]]);
  const stand = (yaw, x, c, dz = 0) => c.clone().add(V(x * .125, .09, dz).applyAxisAngle(V(0, 1, 0), yaw));
  const CUT1 = 3.62, CUT2 = 4.66;
  function animate(t) {
    const yaw = yawOf(t), d = dist(t), walkA = 1 - seg(t, 2.55, 3.0), base = P0.clone().addScaledVector(DIR, d), zij = seg(t, 3.82, 4.50), shift = K(t, [[5.5, [0, 0, 0]], [6.5, [.02, 0, .14]]]); base.lerp(PG, zij); base.add(V(...shift));
    const ph = d / STR, feet = {};
    for (const [sd, x, o] of [['L', 1, 0], ['R', -1, .5]]) {
      const c = ph + o + .18, k = Math.floor(c), f = c - k, st = .62; const side = V(DIR.z, 0, -DIR.x).multiplyScalar(x * .085); let s, y = .09, pt = 0; const X = (n) => (n - o - .18 + st / 2) * STR;
      if (f < st) { s = X(k); pt = f < .10 ? -(.10 - f) * 3.2 : f > .42 ? (f - .42) / .20 * .62 : 0; y += pt > 0 ? Math.sin(pt) * .125 : -pt * .05; }
      else { const u = (f - st) / (1 - st), e = u * u * (3 - 2 * u); s = mix(X(k), X(k + 1), e); pt = mix(.62, -.32, sm(u)); y += Math.sin(.62) * .125 * (1 - e) + Math.sin(u * Math.PI) * .07 + e * .016; }
      const p = P0.clone().addScaledVector(DIR, s).add(side); p.y = y;
      const e = sd === 'L' ? seg(t, 2.45, 2.85) : seg(t, 2.62, 3.05); const eS = sd === 'L' ? seg(t, 3.82, 4.18) : seg(t, 4.10, 4.50); let F0 = stand(-170 * D2, x, PS.clone().lerp(PG, eS)); F0.y += Math.sin(eS * Math.PI) * .045; let F = p.lerp(F0, e); F.y += Math.sin(e * Math.PI) * .03; let fy = mix(WY, -170 * D2 + x * .12, e); pt *= 1 - e;
      const e2 = sd === 'L' ? seg(t, 5.72, 6.18) : seg(t, 6.0, 6.5), yF = -62 * D2, F2 = stand(yF, x * 1.05, PG.clone().add(V(.02, 0, .14)), x * .05); F.lerp(F2, e2); F.y += Math.sin(e2 * Math.PI) * .07; fy = mix(fy, yF + x * .16, e2); pt += Math.sin(e2 * Math.PI) * .25;
      feet[sd] = { p: F, yaw: fy, pitch: pt };
    }
    const cr = K(t, [[4.50, 0], [5.15, 1], [5.42, 1], [5.95, 0]]), bob = walkA * Math.cos(ph * Math.PI * 4) * .016, br = Math.sin(t * 1.9) * .003;
    const hips = base.clone(); hips.y = .955 - .012 * walkA + bob + br - cr * .49; hips.add(V(0, 0, 1).applyAxisAngle(V(0, 1, 0), yaw).multiplyScalar(-cr * .20)); hips.add(V(1, 0, 0).applyAxisAngle(V(0, 1, 0), yaw).multiplyScalar(Math.sin(ph * Math.PI * 2 + 1.1) * .014 * walkA + seg(t, 6.3, 6.9) * .022));
    const sw = Math.sin((ph + .02) * Math.PI * 2) * walkA, fwd = (a, b, c, y0 = yaw) => V(a, b, c).applyAxisAngle(V(0, 1, 0), y0);
    const o = { hips, yaw, hipYaw: -sw * .10, hipPitch: cr * .35, hipRoll: Math.cos(ph * Math.PI * 2) * .03 * walkA - seg(t, 6.3, 6.9) * .035, lean: .035 + walkA * .085 + cr * .90 + seg(t, 2.9, 3.3) * .05 * (1 - seg(t, 3.8, 4.3)) - seg(t, 6.3, 6.9) * .04, chestYaw: sw * .13 + K(t, [[2.7, 0], [3.25, -.18], [3.70, -.16], [4.3, 0], [4.7, 0], [5.15, -.30], [5.5, -.2], [6.0, 0], [6.8, -.05]]), chestRoll: seg(t, 6.3, 6.9) * .03 - cr * .05,
      headYaw: K(t, [[.8, 0], [2.6, 0], [3.0, .10], [3.55, .10], [3.75, .42], [4.60, .38], [4.7, .15], [5.4, .15], [5.8, .30], [6.35, .42], [6.8, .36]]), headPitch: K(t, [[2.4, .0], [3.1, .16], [3.5, .14], [3.8, .10], [4.25, .16], [4.55, .52], [5.2, .55], [5.8, .1], [6.5, -.02], [7.2, -.05]]) + Math.sin(t * 1.7) * .006, headRoll: K(t, [[6.4, 0], [7.0, -.06]]) };
    // armen
    const shp = (sd) => { const x = sd === 'L' ? 1 : -1; const s = sw * x; return hips.clone().add(fwd(x * (.215 - Math.max(0, -s) * .04), -.085 + Math.abs(s) * .05 * (s < 0 ? 1.6 : .4), -s * .27 + .045)); };
    const idle = (sd) => { const x = sd === 'L' ? 1 : -1; return { t: shp(sd), u: fwd(x * .05, -1, .25 - sw * x * .3), n: fwd(-x, -.1, .05), pole: fwd(x * .12, -.1, -1) }; };
    const lerpA = (a, b, k) => ({ t: a.t.clone().lerp(b.t, k), u: a.u.clone().lerp(b.u, k).normalize(), n: a.n.clone().lerp(b.n, k).normalize(), pole: a.pole.clone().lerp(b.pole, k).normalize() });
    // links: toestel tegen de lezer (shot 1), daarna de fles (shot 3)
    const R_ = idle('R'); let L_ = idle('L'); const tapT = V(.335, rdY - .095, F + .175), kT = K(t, [[2.40, 0], [3.16, .84], [3.38, 1], [3.60, 1], [4.10, 0]]);
    L_ = lerpA(L_, { t: tapT, u: V(.02, .60, -.80).normalize(), n: V(.96, .10, .10).normalize(), pole: V(-.55, -1, .30) }, kT);
    // links: fles nemen en tonen
    const grab = V(-.125, .345, F + .005), kG = K(t, [[4.62, 0], [5.2, 1], [5.36, 1], [5.95, 0]]); L_ = lerpA(L_, { t: grab, u: V(-.05, -.42, -.9).normalize(), n: V(.95, -.25, -.1).normalize(), pole: V(-.9, .1, .5) }, kG);
    const show = K(t, [[5.45, 0], [6.65, 1]]), lift = K(t, [[6.65, 0], [7.15, 1], [8.4, .85]]); const up = hips.clone().add(fwd(.27 + .05 * lift, .27 + .16 * lift, .36 + .04 * lift)); L_ = lerpA(L_, { t: up, u: fwd(-.35, .45, .8).normalize(), n: fwd(-.85, .05, -.40).normalize(), pole: fwd(.8, -1, -.35) }, show);
    o.armL = L_; o.armR = R_; o.footL = feet.L; o.footR = feet.R; man.pose(o); man.root.updateMatrixWorld(true);
    const bl = [1.4, 3.05, 4.62, 6.25, 7.9].reduce((a, b) => Math.max(a, Math.max(0, 1 - Math.abs(t - b) / .085)), 0); man.look(bl, K(t, [[3.6, 0], [3.8, .12], [4.4, .12], [6.3, 0], [6.7, .06]]), K(t, [[3.7, 0], [4.2, .05], [4.6, .22], [5.6, 0]]));
    man.root.visible = t > .45;
    // toestel
    const pv = seg(t, 1.9, 2.2) * (1 - seg(t, 4.22, 4.42)); phone.visible = pv > .02; if (phone.visible) { man.hold(phone, 'L', .098, 'fingers', .024, -1); phone.scale.setScalar(pv); }
    // fles
    const by = rows[SEL.row].y, zz = mix(.255, .352, seg(t, 3.72, 4.12)), tf = 4.14, land = .258; if (selSpiral) selSpiral.rotation.z = -Math.PI * 2 * seg(t, 3.70, 4.14);
    if (t < 5.27) { const u = Math.max(0, t - tf), y0 = by - 4.6 * u * u, hit = Math.sqrt((by - land - .03) / 4.6), a = cl(u / hit); let y = Math.max(y0, land + .03), rx = 0, bx = selX, bz = zz; if (u > 0) rx = a * a * 1.05; if (u > hit) { const v = u - hit; y = land + .031 + Math.abs(Math.sin(v * 13)) * .028 * Math.exp(-v * 7); rx = mix(1.05, Math.PI / 2, sm(v / .16)); bx = selX + .03 * sm(v / .3); bz = mix(.352, .30, sm(v / .2)); } bottle.position.set(bx, y, bz); bottle.rotation.set(u > 0 ? 0 : 0, 0, 0); if (u > 0) { bottle.rotation.set(0, 0, rx); bottle.position.x += Math.sin(rx) * .07; } }
    const kb = seg(t, 5.2, 5.5); if (t >= 5.2) { const p0 = bottle.position.clone(), q0 = bottle.quaternion.clone(); man.hold(bottle, 'L', .083, 'thumb', .040); const off = V(0, -.088, 0).applyQuaternion(bottle.quaternion); bottle.position.add(off); if (kb < 1) { const rest = V(selX + .03 + .07, land + .031, .30), rq = new T.Quaternion().setFromEuler(new T.Euler(0, 0, Math.PI / 2)); bottle.position.lerpVectors(rest, bottle.position, kb); bottle.quaternion.slerpQuaternions(rq, bottle.quaternion.clone(), kb); } }
    flapP.rotation.x = -K(t, [[4.95, 0], [5.15, 1.15], [5.5, 1.15], [5.85, -.10], [6.0, .05], [6.15, 0]]);
    // licht en scherm
    const fl = (a) => seg(t, a, a + .55); const L1 = fl(.32), L2 = fl(.50), L3 = fl(.66), all = (L1 + L2 + L3) / 3, on = seg(t, .3, 1.5);
    ins[0].intensity = .19 * L1; ins[1].intensity = .19 * L2; ins[2].intensity = .19 * L3; led.color.set('#ffdcc6').multiplyScalar(.04 + .96 * all); tagM.color.setScalar(.05 + .95 * all); win.intensity = 1.15 * all; signM.color.setScalar(.04 + 1.15 * fl(.12)); M.inner.emissive?.set('#ffcdb2'); M.inner.emissiveIntensity = .10 * all;
    key.intensity = 3 + 25 * on; rim.intensity = 40 * (.45 + .55 * on); rim2.intensity = 34 * (.3 + .7 * on); fill.intensity = 3 * on + 4.5 * seg(t, 5.7, 6.7); wall.material.uniforms.k.value = .10 + .90 * on; flr.material.uniforms.k.value = on; arcM.emissiveIntensity = .55 * seg(t, .6, 1.9); arcs.forEach((a, i) => { a.rotation.z = t * .04 * (i ? -1 : 1); }); S.environmentIntensity = .16 + .26 * on; glowM.opacity = .085 * all; dust.material.opacity = .42 * on; dust.rotation.y = t * .012; dust.position.y = Math.sin(t * .4) * .03 + t * .008;
    scr(t < .8 ? '' : t < 2.9 ? 'kies' : t < 3.42 ? 'tik' : 'ok', t < 2.9 ? (t > 2.7 ? 1 : 0) : t < 3.42 ? 0 : cl((t - 3.42) / .5)); ringM.color.set(t > 3.40 ? '#bff0c8' : PEACH).multiplyScalar(t > 3.4 ? 1 + .8 * (1 - seg(t, 3.4, 4)) : .5 + .5 * Math.sin(t * 6) * .4 + .3); pulses.forEach((p, i) => { const u = (t - 3.40 - i * .11) / .55; p.material.opacity = u > 0 && u < 1 ? (1 - u) * .9 : 0; p.scale.setScalar(1 + Math.max(0, u) * 1.9); p.position.z = F + .04 + Math.max(0, u) * .05; });
    binL.intensity = K(t, [[4.40, 0], [4.52, 2.4], [4.9, 1.0], [6.4, .5]]) * all;
  }

  /* --- camera: drie shots --- */
  let asp = 1.6; function camera(t) {
    const po = asp < .8, n = asp < 1.15; let p, g, f;
    const L = [[0, [-1.00, .82, 1.75], [-.06, 1.30, .42], 36], [1.7, [-1.75, 1.30, 3.75], [.72, 1.00, .70], 32], [2.75, [-1.55, 1.43, 3.20], [.48, 1.14, .70], 30], [3.45, [-1.10, 1.50, 2.50], [.33, 1.25, .68], 28.5], [4.05, [-.90, 1.24, 1.68], [-.04, 1.16, .54], 35], [4.48, [-.94, 1.00, 1.70], [-.07, .88, .50], 37], [5.15, [-1.46, .70, 2.46], [.0, .74, .64], 34], [5.95, [-1.66, 1.06, 2.82], [-.12, .99, .78], 32], [7.1, [-1.72, 1.42, 2.95], [-.30, 1.24, .90], 30], [9.3, [-1.56, 1.46, 2.72], [-.27, 1.28, .92], 29]];
    const G = [[0, [-.95, .85, 2.2], [-.06, 1.24, .42], 38], [1.6, [-1.55, 1.36, 5.7], [.66, .98, .6], 39], [2.75, [-1.42, 1.42, 4.5], [.55, 1.06, .6], 38], [3.45, [-1.02, 1.50, 3.1], [.45, 1.22, .65], 35], [4.05, [-.80, 1.24, 2.0], [-.04, 1.14, .5], 42], [4.48, [-.76, 1.0, 1.92], [-.05, .90, .5], 43], [5.15, [-1.26, .68, 3.0], [.05, .70, .6], 39], [5.95, [-1.5, 1.02, 3.5], [.07, .80, .72], 38], [7.1, [-1.55, 1.42, 3.8], [.13, .86, .85], 38], [9.3, [-1.42, 1.45, 3.55], [.13, .88, .88], 38]];
    const BA = n ? G : L; p = KC(t, BA.map((q) => [q[0], q[1]])); g = KC(t, BA.map((q) => [q[0], q[2]])); f = KC(t, BA.map((q) => [q[0], q[3]]));
    const w = .006; cam.position.set(p[0] + Math.sin(t * .9) * w, p[1] + Math.sin(t * 1.3 + 1) * w, p[2]); cam.lookAt(g[0], g[1], g[2]); cam.fov = f; cam.updateProjectionMatrix(); R.toneMappingExposure = 1.12;
  }
  function size() { const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight; asp = w / h; cam.aspect = asp; R.setPixelRatio(DPR); R.setSize(w, h, false); }
  const render = (t) => { animate(t); camera(t); R.render(S, cam); };
  size(); R.compile(S, cam);
  let raf = 0, t0 = 0, slow = 0, cnt = 0, last = 0, dead = false; const on = {};
  const api = { DUR, R, render, size, man, cam, scene: S, at: (t, f) => { on[t] = f; }, play() { t0 = 0; const loop = (n) => { if (dead) return; if (!t0) { t0 = n; last = n; } const dt = n - last; last = n; if (dt > 120) t0 += dt - 34; /* haperingen niet overslaan */ if (cnt < 90 && dt > 0) { cnt++; slow += dt; if (cnt === 24 && slow / cnt > 26 && DPR > 1) { DPR = Math.max(1, DPR * .66); flr.getRenderTarget().setSize(512, 512); size(); } else if (cnt === 70 && slow / cnt > 34) { DPR = .75; R.shadowMap.autoUpdate = false; flr.getRenderTarget().setSize(256, 256); size(); } } const t = (n - t0) / 1000; for (const k in on) if (t >= +k) { const f = on[k]; delete on[k]; f(); } render(Math.min(t, DUR + 1.2)); raf = requestAnimationFrame(loop); }; raf = requestAnimationFrame(loop); }, destroy() { dead = true; cancelAnimationFrame(raf); S.traverse((o) => { o.geometry?.dispose?.(); const m = o.material; (Array.isArray(m) ? m : m ? [m] : []).forEach((x) => { x.map?.dispose?.(); x.dispose?.(); }); }); S.environment?.dispose?.(); R.dispose(); R.forceContextLoss?.(); } };
  onReady?.(api); return api;
}
