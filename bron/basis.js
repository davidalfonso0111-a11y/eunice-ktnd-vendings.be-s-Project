import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
/* KTND Vendings 3D: gedeelde hulpmiddelen en de automaat */
const V = (x, y, z) => new T.Vector3(x, y, z), C = (h) => new T.Color(h);
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), sm = (x) => { x = cl(x); return x * x * x * (x * (6 * x - 15) + 10); };
const seg = (t, a, b) => sm((t - a) / (b - a)), mix = (a, b, t) => a + (b - a) * t;
/* keyframes: [[t, v|[x,y,z]], ...] met zachte overgang */
function K(t, k) { if (t <= k[0][0]) return k[0][1]; for (let i = 1; i < k.length; i++) if (t <= k[i][0]) { const u = seg(t, k[i - 1][0], k[i][0]), a = k[i - 1][1], b = k[i][1]; return Array.isArray(a) ? a.map((v, j) => mix(v, b[j], u)) : mix(a, b, u); } return k[k.length - 1][1]; }

function KC(t, k) { const n = k.length; if (t <= k[0][0]) return k[0][1]; if (t >= k[n - 1][0]) return k[n - 1][1]; let i = 1; while (t > k[i][0]) i++; const A = k[i - 1], B = k[i], h = B[0] - A[0], u = (t - A[0]) / h, D = (a, b, e) => (Array.isArray(b[1]) ? b[1][e] - a[1][e] : b[1] - a[1]) / (b[0] - a[0]), m = (q, e) => { if (q <= 0 || q >= n - 1) return 0; const d0 = D(k[q - 1], k[q], e), d1 = D(k[q], k[q + 1], e); return d0 * d1 <= 0 ? 0 : 3 * d0 * d1 / (2 * Math.max(Math.abs(d0), Math.abs(d1)) + Math.min(Math.abs(d0), Math.abs(d1))) * Math.sign(1) * (1); }, f = (a, b, e) => { const u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * a + (u3 - 2 * u2 + u) * h * m(i - 1, e) + (-2 * u3 + 3 * u2) * b + (u3 - u2) * h * m(i, e); }; return Array.isArray(A[1]) ? A[1].map((v, e) => f(v, B[1][e], e)) : f(A[1], B[1], 0); }

const ROSE = '#B76E79', PEACH = '#E8A58C', CREAM = '#F6D2BE';

/* ---------- hulpmiddelen ---------- */
function canvasTex(w, h, draw, opt = {}) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; Object.assign(t, opt); return t; }
const goldGrad = (g, x0, y0, x1, y1) => { const l = g.createLinearGradient(x0, y0, x1, y1); l.addColorStop(0, ROSE); l.addColorStop(.55, PEACH); l.addColorStop(1, CREAM); return l; };
const b64 = (s) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };


/* ---------- de automaat (gedeeld door intro en pagina) ---------- */
function automaat(S) {
  const M = {
    body: new T.MeshPhysicalMaterial({ color: '#0d0909', roughness: .28, metalness: .1, clearcoat: 1, clearcoatRoughness: .06 }),
    gold: new T.MeshPhysicalMaterial({ color: '#d99583', roughness: .22, metalness: 1 }),
    dark: new T.MeshStandardMaterial({ color: '#0a0707', roughness: .6 }), inner: new T.MeshStandardMaterial({ color: '#3a2622', roughness: .7, metalness: .1 }),
    steel: new T.MeshStandardMaterial({ color: '#cfb8ae', roughness: .3, metalness: 1 }),
  };
  const add = (g, m, x, y, z, p = S) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  const RB = (w, h, d, r = .02, s = 4) => new RoundedBoxGeometry(w, h, d, s, r);

  /* --- automaat --- */
  const mc = new T.Group(); S.add(mc); const W = 1.06, H = 2.0, F = .42; const scharnier = new T.Group(), dr = new T.Group(); scharnier.position.set(-W / 2, 0, F - .06); dr.position.set(W / 2, 0, -(F - .06)); scharnier.add(dr); mc.add(scharnier); // voorkant z = F
  const wx0 = -.455, wx1 = .165, wy0 = .60, wy1 = 1.70, wcx = (wx0 + wx1) / 2, wcy = (wy0 + wy1) / 2, ww = wx1 - wx0, wh = wy1 - wy0;
  { // omhulsel met echte opening
    const front = new T.Shape(), rr = (s, x, y, w, h, r) => { s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); };
    rr(front, -W / 2, .05, W, H - .05, .055); const h1 = new T.Path(); rr(h1, wx0, wy0, ww, wh, .03); const h2 = new T.Path(); rr(h2, -.40, .25, .52, .22, .03); front.holes.push(h1, h2);
    const fg = new T.ExtrudeGeometry(front, { depth: .05, bevelEnabled: true, bevelSize: .008, bevelThickness: .008, bevelSegments: 4, curveSegments: 10 }); add(fg, M.body, 0, 0, F - .058, dr);
    add(RB(.02, H - .07, .80, .009), M.body, -W / 2 + .002, .05 + (H - .05) / 2, -.03, mc); add(RB(.02, H - .07, .80, .009), M.body, W / 2 - .002, .05 + (H - .05) / 2, -.03, mc);
    add(RB(W, .02, .80, .009), M.body, 0, H - .006, -.03, mc); add(RB(W - .02, H - .1, .02, .005), M.dark, 0, 1, -.42, mc); add(new T.BoxGeometry(W - .1, .05, .7), M.dark, 0, .025, -.03, mc);
    // gouden sierlijsten
    const frame = (x, y, w, h, r, th, z, mat = M.gold) => { const s = new T.Shape(); rr(s, x, y, w, h, r); const i = new T.Path(); rr(i, x + th, y + th, w - th * 2, h - th * 2, Math.max(.004, r - th)); s.holes.push(i); return add(new T.ExtrudeGeometry(s, { depth: .010, bevelEnabled: true, bevelSize: .002, bevelThickness: .003, bevelSegments: 2, curveSegments: 10 }), mat, 0, 0, z, dr); };
    frame(wx0 - .012, wy0 - .012, ww + .024, wh + .024, .040, .013, F - .002); frame(-.412, .238, .544, .244, .038, .010, F - .002); frame(-W / 2 + .012, .066, W - .024, H - .08, .05, .006, F + .001);
  }
  add(new T.BoxGeometry(.335, 1.90, .70), M.dark, .352, 1.0, -.02, mc); add(new T.BoxGeometry(W - .06, .24, .70), M.dark, 0, 1.855, -.02, mc); add(new T.BoxGeometry(.68, .09, .66), M.dark, -.155, .532, -.02, mc); add(new T.BoxGeometry(.68, .18, .66), M.dark, -.155, .14, -.02, mc);
  // binnenkant
  add(new T.BoxGeometry(ww + .04, wh + .06, .02), M.inner, wcx, wcy, -.26, mc); add(new T.BoxGeometry(.02, wh + .06, .62), M.inner, wx0 - .02, wcy, .05, mc); add(new T.BoxGeometry(.02, wh + .06, .62), M.inner, wx1 + .02, wcy, .05, mc); add(new T.BoxGeometry(ww + .06, .02, .62), M.inner, wcx, wy1 + .03, .05, mc);
  const led = new T.MeshBasicMaterial({ color: C('#ffe2cf') }); led.toneMapped = false;
  for (const x of [wx0 + .006, wx1 - .006]) add(new T.BoxGeometry(.008, wh - .04, .012), led, x, wcy, F - .075, mc).castShadow = false; add(new T.BoxGeometry(ww - .03, .010, .02), led, wcx, wy1 - .008, F - .08, mc).castShadow = false;
  // legborden, spiralen en producten
  const rows = [{ y: 1.475, k: 'bag', n: 4 }, { y: 1.275, k: 'bar', n: 6 }, { y: 1.030, k: 'bot', n: 7 }, { y: .795, k: 'bot2', n: 7 }, { y: .635, k: 'can', n: 7 }];
  const lathe = (p, s = 28) => new T.LatheGeometry(p.map((a) => new T.Vector2(a[0], a[1])), s);
  const botP = [[0, 0], [.024, 0], [.0295, .005], [.031, .014], [.031, .050], [.0295, .056], [.0295, .108], [.031, .114], [.0308, .128], [.027, .150], [.018, .170], [.0135, .180], [.0130, .192]];
  const G = { bot: lathe(botP), cap: lathe([[0, 0], [.0148, 0], [.0150, .002], [.0150, .015], [.0135, .0175], [0, .0178]]), liq: lathe([[0, .003], [.0265, .004], [.0285, .016], [.0285, .050], [.027, .056], [.027, .108], [.0285, .114], [.0283, .128], [.0246, .149], [.0165, .166], [0, .1665]]), label: new T.CylinderGeometry(.0302, .0302, .050, 40, 1, true), can: lathe([[0, .003], [.022, .002], [.026, 0], [.031, .010], [.031, .098], [.0265, .110], [.0262, .1135], [.0245, .1125], [.024, .110], [0, .110]]) };
  G.bag = (() => { const g = new T.PlaneGeometry(.112, .155, 18, 22), p = g.attributes.position; const g2 = []; for (let i = 0; i < p.count; i++) { const x = p.getX(i) / .056, y = p.getY(i) / .0775, d = Math.pow(Math.max(0, 1 - Math.abs(y) ** 3.2), .6) * Math.pow(Math.max(0, 1 - x * x), .55); p.setZ(i, d * .026 + .0014 * Math.sin(x * 14 + y * 5) * d + .001 * Math.sin(y * 26)); p.setX(i, p.getX(i) * (1 - .07 * d)); } g.computeVertexNormals(); return g; })();
  G.bar = RB(.062, .135, .016, .006, 2);
  const lab = (t, a, b, ink = '#1a0d0d', w = 512, h = 160) => canvasTex(w, h, (g) => { const l = g.createLinearGradient(0, 0, w, h); l.addColorStop(0, a); l.addColorStop(1, b); g.fillStyle = l; g.fillRect(0, 0, w, h); g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle'; for (const x of [w * .25, w * .75]) { g.font = `600 ${h * .40}px "Cormorant Garamond",Georgia,serif`; g.fillText('KTND', x, h * .40); g.font = `500 ${h * .12}px Montserrat,Arial,sans-serif`; g.fillText(t, x, h * .74); } });
  const pack = (t, a, b, ink, w = 300, h = 420) => canvasTex(w, h, (g) => { const l = g.createLinearGradient(0, 0, w * .4, h); l.addColorStop(0, a); l.addColorStop(1, b); g.fillStyle = l; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.10)'; g.beginPath(); g.ellipse(w * .5, h * 1.02, w * .75, h * .40, 0, 0, 7); g.fill(); g.fillStyle = ink; g.textAlign = 'center'; g.font = `600 ${w * .25}px "Cormorant Garamond",Georgia,serif`; g.fillText('KTND', w / 2, h * .40); g.font = `600 ${w * .082}px Montserrat,Arial,sans-serif`; g.fillText(t, w / 2, h * .52); g.fillRect(w * .40, h * .44, w * .2, 2); });
  const bottles = []; // {label, kleur}
  const DR = [['ICE TEA', '#a8501c', '#f7dcc8', '#eeb394'], ['WATER', '#bcd6da', '#ffffff', '#e9dcd4'], ['FRUITSAP', '#c96a1c', '#ffe9cf', '#f3bf7c'], ['ROZENWATER', '#d8687c', '#fbe0de', '#e9a3a6'], ['COLA', '#2a0f0a', '#b76e79', '#7d3a45']];
  const petM = new T.MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: .20, roughness: .05, metalness: 0, clearcoat: 1, clearcoatRoughness: .03, envMapIntensity: 2.2, depthWrite: false });
  const liqM = DR.map((d) => new T.MeshPhysicalMaterial({ color: d[1], roughness: .12, transparent: d[0] === 'WATER', opacity: d[0] === 'WATER' ? .35 : 1, emissive: d[1], emissiveIntensity: .10, clearcoat: .6 })), labM = DR.map((d) => new T.MeshStandardMaterial({ map: lab(d[0], d[2], d[3], d[0] === 'COLA' ? '#fff3ea' : '#2a1414'), roughness: .5 }));
  const bagM = [['CHIPS', '#e2a084', '#a8525f', '#fff5ee'], ['PAPRIKA', '#c4505c', '#6d2030', '#ffe6da'], ['NOTENMIX', '#f3dcc8', '#d3a184', '#4a2018'], ['POPCORN', '#3b2220', '#130a0a', '#f0b79d']].map((a) => new T.MeshPhysicalMaterial({ map: pack(...a), roughness: .30, metalness: .25, side: 2, clearcoat: .5, clearcoatRoughness: .3 }));
  const barM = [['MELK', '#8b4a3a', '#5a2a22', '#f9ddca'], ['PUUR', '#2c1614', '#120807', '#e8a58c'], ['NOOT', '#eccbb2', '#c98f74', '#3a1812'], ['WAFEL', '#d98e7a', '#b0606b', '#fff3ea']].map((a) => new T.MeshPhysicalMaterial({ map: pack(...a), roughness: .28, metalness: .35 }));
  const canM = [['BRUIS', '#f6d2be', '#e8a58c'], ['COLA', '#5b1f2a', '#24090d', '#ffe9dd'], ['TONIC', '#cfe0dc', '#9fbcb8']].map((a) => new T.MeshPhysicalMaterial({ map: lab(a[0], a[1], a[2], a[3], 512, 260), roughness: .25, metalness: .6 }));
  const inst = (g, m, L) => { if (!L.length) return; const I = new T.InstancedMesh(g, m, L.length); L.forEach((p, i) => { I.setMatrixAt(i, p[0]); (prod[p[1]] ||= []).push([I, i, p[0]]); }); I.receiveShadow = true; I.frustumCulled = false; mc.add(I); return I; }; const prod = []; let pid = -1;
  const mat4 = (x, y, z, ry = 0, s = 1, rx = 0) => new T.Matrix4().compose(V(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, 0)), V(s, s, s));
  const acc = new Map(), push = (g, m, x) => { const k = g.uuid + m.uuid; if (!acc.has(k)) acc.set(k, [g, m, []]); acc.get(k)[2].push([x, pid]); };
  const helix = (() => { const pts = []; for (let i = 0; i <= 150; i++) { const a = i / 150 * Math.PI * 2 * 5; pts.push(V(Math.cos(a) * .033, Math.sin(a) * .033, i / 150 * .42)); } return new T.TubeGeometry(new T.CatmullRomCurve3(pts), 220, .0016, 5); })();
  const SEL = { row: 2, col: 3 }; let selSpiral, selX = 0;
  const strip = new T.MeshBasicMaterial({ color: C('#ffd9c4') }); strip.toneMapped = false;
  const tagTex = canvasTex(1024, 48, (g) => { g.fillStyle = '#120b0a'; g.fillRect(0, 0, 1024, 48); g.font = '600 25px Montserrat,Arial'; g.textAlign = 'center'; g.fillStyle = '#ffd9c4'; const pr = ['1,50', '1,80', '1,20', '2,00', '1,60', '2,20', '1,40']; for (let i = 0; i < 7; i++) g.fillText('€ ' + pr[i], (i + .5) * 1024 / 7, 33); });
  const tagM = new T.MeshBasicMaterial({ map: tagTex }); tagM.toneMapped = false;
  rows.forEach((r, ri) => {
    add(new T.BoxGeometry(ww, .008, .52), M.steel, wcx, r.y - .010, .04, mc); add(new T.BoxGeometry(ww, .020, .004), tagM, wcx, r.y - .016, .303, mc).castShadow = false;
    for (let c = 0; c < r.n; c++) {
      const x = wx0 + (c + .5) * ww / r.n; const sel = ri === SEL.row && c === SEL.col;
      const hs = r.k === 'bag' ? 1.35 : r.k === 'bar' ? 1.0 : 1.12; const sp = new T.Mesh(helix, M.steel); sp.position.set(x, r.y + .034 * hs, -.13); sp.scale.set(hs, hs, 1); if (sel) { selSpiral = sp; selX = x; } mc.add(sp);
      for (let d = 0; d < 4; d++) { const z = .255 - d * .084; if (sel && d === 0) continue; pid++;
        if (r.k === 'bag') push(G.bag, bagM[c % 4], mat4(x, r.y + .082, z - .01, .05 * Math.sin(c * 7 + d), 1, -.05));
        else if (r.k === 'bar') push(G.bar, barM[(c + (c > 2)) % 4], mat4(x, r.y + .070, z, .06 * Math.sin(c * 5 + d), 1, -.04));
        else if (r.k === 'can') { if (d < 3) push(G.can, canM[Math.floor(c / 2.4) % 3], mat4(x, r.y, z, -Math.PI / 2 + .1 * Math.sin(c * 9 + d * 3))); }
        else { const q = (r.k === 'bot' ? [1, 1, 0, 0, 2, 2, 2] : [3, 3, 4, 4, 4, 1, 1])[c], a = mat4(x, r.y, z, .12 * Math.sin(c * 3 + d * 5)); push(G.liq, liqM[q], a); push(G.label, labM[q], a.clone().multiply(new T.Matrix4().makeTranslation(0, .082, 0)).multiply(new T.Matrix4().makeRotationY(Math.PI / 2 * -1))); push(G.cap, M.gold, a.clone().multiply(new T.Matrix4().makeTranslation(0, .184, 0))); push(G.bot, petM, a); } }
    }
  });
  acc.forEach(([g, m, L]) => inst(g, m, L));
  let vulNu = 1; const _m = new T.Matrix4(), _n = new T.Matrix4(); const vul = (k) => { if (Math.abs(k - vulNu) < .0004) return; vulNu = k; const N = prod.length, vuil = new Set(); prod.forEach((L, i) => { if (!L) return; const u = sm((k * 1.12 - i / N) / .12); _n.makeTranslation(0, 0, (1 - u) * .55); for (const [I, n, m] of L) { _m.copy(m).premultiply(_n); if (u < .999) _m.scale(new T.Vector3(1, 1, 1).multiplyScalar(Math.max(u, .0001))); I.setMatrixAt(n, _m); vuil.add(I); } }); vuil.forEach((I) => { I.instanceMatrix.needsUpdate = true; }); };
  // glas
  const glassM = new T.MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: .055, roughness: .02, envMapIntensity: 1.6, clearcoat: 1, depthWrite: false }); const glass = add(new T.PlaneGeometry(ww, wh), glassM, wcx, wcy, F - .012, dr); glass.castShadow = false; glass.receiveShadow = false; glass.renderOrder = 5;
  // uitgiftevak
  add(new T.BoxGeometry(.56, .02, .34), M.inner, -.14, .245, .24, mc); add(new T.BoxGeometry(.56, .28, .02), M.inner, -.14, .36, .08, mc); for (const x of [-.41, .13]) add(new T.BoxGeometry(.02, .28, .34), M.inner, x, .36, .24, mc);
  const flapP = new T.Group(); flapP.position.set(-.14, .462, F - .020); dr.add(flapP); const flap = add(RB(.50, .195, .008, .003, 2), new T.MeshPhysicalMaterial({ color: '#2a1a18', transparent: true, opacity: .42, roughness: .08, clearcoat: 1 }), 0, -.100, 0, flapP); flap.castShadow = false;
  const binL = new T.PointLight('#ffb99d', 0, 1.2, 1.6); binL.position.set(-.14, .43, .30); mc.add(binL);
  // lichtbak met merknaam
  const signT = canvasTex(1400, 300, (g, w, h) => { g.fillStyle = '#0b0706'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = goldGrad(g, w * .3, 0, w * .7, h * .7); g.font = '600 190px "Cormorant Garamond",Georgia,serif'; try { g.letterSpacing = '26px'; } catch { } g.fillText('KTND', w / 2 + 13, 172); g.fillStyle = CREAM; g.font = '500 46px Montserrat,Arial,sans-serif'; try { g.letterSpacing = '30px'; } catch { } g.fillText('VENDINGS', w / 2 + 15, 246); });
  const signM = new T.MeshBasicMaterial({ map: signT }); signM.toneMapped = false; add(new T.PlaneGeometry(.92, .197), signM, 0, 1.838, F + .0085, dr).castShadow = false;
  // bedieningspaneel
  const sc = document.createElement('canvas'); sc.width = 420; sc.height = 560; const sg = sc.getContext('2d'), scT = new T.CanvasTexture(sc); scT.colorSpace = T.SRGBColorSpace; scT.anisotropy = 8; const scM = new T.MeshBasicMaterial({ map: scT }); scM.toneMapped = false;
  add(RB(.262, .36, .016, .012), M.dark, .344, 1.47, F + .008, dr); add(new T.PlaneGeometry(.234, .312), scM, .344, 1.475, F + .0172, dr).castShadow = false;
  const rdY = 1.175; add(RB(.150, .150, .036, .018), M.dark, .344, rdY, F + .014, dr); const ringM = new T.MeshBasicMaterial({ color: PEACH }); ringM.toneMapped = false; add(new T.TorusGeometry(.050, .0030, 12, 64), ringM, .344, rdY, F + .0335, dr).castShadow = false;
  const waveT = canvasTex(256, 256, (g) => { g.strokeStyle = '#fff'; g.lineWidth = 15; g.lineCap = 'round'; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(68, 128, 30 + i * 32, -.62, .62); g.stroke(); } }); const waveM = new T.MeshBasicMaterial({ map: waveT, transparent: true }); waveM.toneMapped = false; add(new T.PlaneGeometry(.055, .055), waveM, .344, rdY, F + .0335, dr).castShadow = false;
  const pulses = [0, 1, 2].map(() => { const m = new T.MeshBasicMaterial({ color: CREAM, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending }); m.toneMapped = false; const o = add(new T.TorusGeometry(.05, .0022, 8, 64), m, .344, rdY, F + .05, dr); o.castShadow = false; return o; });
  for (let i = 0; i < 9; i++) add(RB(.042, .026, .010, .006, 2), M.gold, .294 + (i % 3) * .050, 1.035 - Math.floor(i / 3) * .036, F + .010, dr);
  add(RB(.15, .012, .012, .004, 2), M.gold, .344, .90, F + .010, dr);
  let lastScr = ''; const scr = (st, k = 0) => { const id = st + Math.round(k * 30); if (id === lastScr) return; lastScr = id; const g = sg, w = 420, h = 560; g.fillStyle = '#120a09'; g.fillRect(0, 0, w, h); if (!st) { scT.needsUpdate = true; return; } g.textAlign = 'center'; const F1 = (s, y, z, c = CREAM, f = 'Montserrat,Arial,sans-serif', wt = 500) => { g.font = `${wt} ${z}px ${f}`; g.fillStyle = c; g.fillText(s, w / 2, y); };
    if (st === 'kies') { F1('Kies je', 120, 58, CREAM, '"Cormorant Garamond",Georgia,serif', 600); F1('verfrissing', 178, 58, CREAM, '"Cormorant Garamond",Georgia,serif', 600); ['#c9692f', '#bcd6da', '#d8687c', '#e58a2a'].forEach((c, i) => { const x = 54 + (i % 2) * 164, y = 226 + Math.floor(i / 2) * 150; g.fillStyle = i === 0 && k > .5 ? PEACH : '#2a1a17'; g.beginPath(); g.roundRect(x, y, 148, 134, 22); g.fill(); g.fillStyle = c; g.beginPath(); g.roundRect(x + 57, y + 34, 34, 74, 9); g.fill(); g.fillRect(x + 66, y + 20, 16, 14); }); }
    if (st === 'tik') { F1('Ice tea', 130, 62, CREAM, '"Cormorant Garamond",Georgia,serif', 600); F1('€ 1,80', 232, 74, PEACH, 'Montserrat,Arial,sans-serif', 600); F1('Hou je toestel', 380, 32, '#cbbfb9'); F1('tegen de lezer', 424, 32, '#cbbfb9'); }
    if (st === 'ok') { g.strokeStyle = PEACH; g.lineWidth = 12; g.beginPath(); g.arc(w / 2, 220, 92, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * cl(k * 1.6)); g.stroke(); if (k > .4) { const u = cl((k - .4) / .5); g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = CREAM; g.lineWidth = 15; g.beginPath(); g.moveTo(168, 222); const a = cl(u * 2.4), b = cl((u - .42) * 1.75); g.lineTo(168 + 30 * a, 222 + 32 * a); if (b > 0) g.lineTo(198 + 60 * b, 254 - 68 * b); g.stroke(); } F1('Betaald', 404, 58, CREAM, '"Cormorant Garamond",Georgia,serif', 600); F1('Geniet ervan', 458, 30, '#cbbfb9'); }
    if (st.startsWith('#')) { const [a, b, c] = st.slice(1).split('|'); const fit = (s, z, f, wt) => { g.font = `${wt} ${z}px ${f}`; while (g.measureText(s).width > 360 && z > 20) { z -= 2; g.font = `${wt} ${z}px ${f}`; } return z; }; const sf = '"Cormorant Garamond",Georgia,serif', mf = 'Montserrat,Arial,sans-serif'; F1(a, 250, fit(a, 150, sf, 600), PEACH, sf, 600); F1(b, 360, fit(b, 46, mf, 500), CREAM, mf, 500); if (c) F1(c, 412, fit(c, 32, mf, 500), '#cbbfb9', mf, 500); }
    scT.needsUpdate = true; };

  /* --- de verkochte fles --- */
  const bottle = new T.Group(); bottle.add(new T.Mesh(G.liq, liqM[0])); { const l = new T.Mesh(G.label, labM[0]); l.position.y = .082; l.rotation.y = -Math.PI / 2; bottle.add(l); const c = new T.Mesh(G.cap, M.gold); c.position.y = .184; bottle.add(c); bottle.add(new T.Mesh(G.bot, petM)); } bottle.traverse((o) => { o.castShadow = o.material !== petM; }); S.add(bottle);
  const phone = new T.Group(); { const b = new T.Mesh(RB(.072, .150, .0085, .004, 3), new T.MeshPhysicalMaterial({ color: '#d99583', metalness: .9, roughness: .25 })); b.castShadow = true; phone.add(b); const pT = canvasTex(256, 520, (g, w, h) => { const l = g.createLinearGradient(0, 0, w, h); l.addColorStop(0, '#2a1614'); l.addColorStop(1, '#0d0706'); g.fillStyle = l; g.fillRect(0, 0, w, h); g.fillStyle = goldGrad(g, 20, 120, 230, 260); g.beginPath(); g.roundRect(24, 120, 208, 130, 18); g.fill(); g.fillStyle = '#1a0d0d'; g.font = '600 42px "Cormorant Garamond",Georgia,serif'; g.fillText('Betaal', 44, 178); g.fillStyle = CREAM; g.textAlign = 'center'; g.font = '500 24px Montserrat,Arial'; g.fillText('Klaar', w / 2, 330); }); const pm = new T.MeshBasicMaterial({ map: pT }); const s = new T.Mesh(new T.PlaneGeometry(.066, .143), pm); s.position.z = .0046; phone.add(s); } S.add(phone); phone.visible = false;

  return { M, G, mc, F, W, H, wcx, wcy, rows, SEL, selSpiral, selX, led, tagM, signM, ringM, pulses, scr, binL, flapP, rdY, bottle, phone, scharnier, vul, add, RB, lathe, lab, pack, petM, liqM, labM, bagM, barM, canM, dr };
}
/* zachte studiopanelen in rose en crème */
function studio(R) { const e = new T.Scene(), P = (c, i, w, h, x, y, z) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: C(c).multiplyScalar(i), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 1, 0); e.add(m); }; e.background = C('#0b0707'); P('#ffe3d2', 9, 5, 2.2, 0, 7, 1); P('#ffb79c', 7, 1.1, 5, 6, 2.5, 2.5); P('#d77f8d', 6, 1.0, 5, -6, 2.2, 1.5); P('#ffffff', 5, .5, 4, 3.5, 3, 6); P('#f6d2be', 2.4, 6, 1, -1, 1.6, 7); return new T.PMREMGenerator(R).fromScene(e, .03).texture; }


export { V, C, cl, sm, seg, mix, K, KC, b64, canvasTex, goldGrad, automaat, studio, ROSE, PEACH, CREAM };
