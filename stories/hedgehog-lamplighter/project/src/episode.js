// episode.js: "ประกายไฟของลูกเกด" (hedgehog lamplighter). Sets: lake village (VIL), lamp corner close set (LMP), end letters.
import { THREE, cl, lerp, ease, eout, back, rng, mat, ell, circ, rr, poly, tri, star, heart, hill, cloud, ring, piece, glow, label, lantern, setLantern, pine, house, setHouse, hangStar, animal, scarf, waveStitch, scallopPath, fence, snowman, bush, bulbs, icicles, rock, logs, wreath, parcel, puff, faceExtras } from './kit.js';
import { PI, L, CUT, M, scene, mountains, tinyHouse, hsh, run } from './stage.js';
const WT = (li, w, n = 0) => { let k = 0; for (const x of L[li].words) if (x.w === w && k++ === n) return x.t; throw new Error('word ' + w); };
const snowC = ['#c4d1f5', '#93a6e6', '#6f84d6', '#e6ecfc'];
const stS = { in: .12, dash: .12, gap: .1, w: .022 };
const bulbSets = [], smokes = [];
let WIND = 0;
// ---------- shared props
function lampPost(h = 1.45, s = .75) {
  const g = new THREE.Group(); piece(rr(.09, h, .03, 0, h / 2), '#3b2a35', { d: .04, to: g, st: '#8a7a9a', sto: { in: .025, dash: .04, gap: .04, w: .01 } });
  piece(rr(.36, .06, .03, .14, h - .02), '#3b2a35', { d: .04, to: g }); piece(cloud(.3, .05, 2), '#f6f9ff', { d: .03, z: .02, x: .12, y: h + .01, to: g });
  piece(rr(.2, .06, .03, 0, .03), '#3b2a35', { d: .05, to: g }); const l = lantern(s); l.position.set(.27, h - .02 - .29 * s, .05); g.add(l);
  return { g, l };
}
function lakeRefl(x, y, z) { const r = glow('#ffb84d', 1, .45); r.scale.set(.55, 1.5, 1); r.position.set(x, y, z); return r; }
function reeds(n, w) { const g = new THREE.Group(), r = rng(n * 7 + 3); for (let i = 0; i < n; i++) { const x = (r() - .5) * w, h = .5 + r() * .5; piece(rr(.03, h, .01, x, h / 2), '#5a6aa0', { d: .02, to: g, rot: (r() - .5) * .2 }); if (r() < .6) piece(rr(.07, .2, .035, x, h - .05), '#7a4a3a', { d: .03, z: .021, to: g, felt: true }); } return g; }
function iceDecor(G, y0, z, x0, x1, seed) { // shards, cracks, skate loops on a lake band whose top is ~y0
  const r = rng(seed);
  for (let i = 0; i < 12; i++) { const x = x0 + (x1 - x0) * (i + r() * .6) / 12, y = y0 - .25 - r() * .6, w = .5 + r() * .7; G.add(piece(poly([[x - w / 2, y], [x - w * .2, y + .14], [x + w * .3, y + .09], [x + w / 2, y - .05], [x, y - .12]]), '#d6e4ff', { d: .01, z: z + .085, noShadow: true })); }
  for (let k = 0; k < 6; k++) { const p = new THREE.Path(), x = x0 + (x1 - x0) * (k + .3) / 6, y = y0 - .3 - r() * .4; p.moveTo(x, y); for (let i = 1; i <= 5; i++) p.lineTo(x + i * .22 * (r() < .5 ? -1 : 1) * .6 + i * .1, y - i * .12 + (i % 2 ? .05 : -.03)); const w = waveStitch(p, '#eef4ff', { dash: .06, gap: .05, w: .014 }); w.position.z = z + .1; G.add(w); }
  for (const off of [-.35, -.75]) { const w = waveStitch(scallopPath(x0, x1, () => y0, 26, -.05, off), '#b9cdfa', { dash: .1, gap: .09, w: .016 }); w.position.z = z + .09; G.add(w); }
}
function match() { // stick pointing along -y of its parent (hand), tip object for the flame
  const g = new THREE.Group(); piece(rr(.045, .44, .02, 0, -.22), '#f0d9a8', { d: .025, to: g, rot: 0 });
  const hm = mat('#d63a3a', { felt: true, own: true }); piece(ell(.042, .06, 0, -.45), '#d63a3a', { d: .035, z: -.005, to: g, mat: hm });
  const tip = new THREE.Object3D(); tip.position.set(0, -.5, .05); g.add(tip); g.userData = { hm, tip }; return g;
}
function flame(s = 1) {
  const g = new THREE.Group(); piece(tri(.16 * s, .3 * s, .3), '#ff8a2a', { d: .02, to: g, em: 1.6, own: true, noShadow: true }); piece(tri(.08 * s, .17 * s, .3), '#ffe27a', { d: .02, z: .022, y: .01, to: g, em: 2, own: true, noShadow: true });
  const gl = glow('#ffb84d', 1.6 * s, .8); gl.position.set(0, .1 * s, .1); g.add(gl); scene.add(g); return g;
}
function fire() { // campfire on the logs
  const g = new THREE.Group(); [[-.14, .8, -.2], [.12, 1, .15], [0, 1.25, 0], [-.04, .7, .3]].forEach(([x, s, r], i) => { piece(tri(.26 * s, .5 * s, .3), i % 2 ? '#ff7a2a' : '#ff9a3a', { d: .02, x, z: i * .022, rot: r * .3, to: g, em: 1.5, own: true, noShadow: true }); });
  piece(tri(.16, .34, .3), '#ffe27a', { d: .02, z: .1, to: g, em: 2, own: true, noShadow: true }); const gl = glow('#ffa040', 1.8, .35); gl.position.set(0, .25, .2); g.add(gl); return g;
}
function matchbox() { const g = new THREE.Group(); piece(rr(.26, .17, .03), '#e0a93b', { d: .05, to: g, st: '#7a3b2e', sto: { in: .025, dash: .03, gap: .03, w: .01 } }); piece(rr(.18, .08, .02), '#c9463d', { d: .02, z: .051, to: g }); piece(star(.035), '#ffe27a', { d: .02, z: .072, to: g }); return g; }
function blanket(w, h) { const g = new THREE.Group(); piece(rr(w, h, .06, 0, -h / 2), '#c9463d', { d: .03, to: g, felt: true, st: '#ffe0c0', sto: { in: .06, dash: .06, gap: .05, w: .016 } });
  for (let i = 1; i < 4; i++) { piece(rr(w - .04, .05, 0, 0, -h * i / 4), '#e0a93b', { d: .01, z: .031, to: g, felt: true }); piece(rr(.05, h - .04, 0, -w / 2 + w * i / 4, -h / 2), '#8a2f3a', { d: .01, z: .036, to: g, felt: true }); }
  for (let i = 0; i < 7; i++) piece(rr(.035, .12, .015, -w / 2 + .1 + i * (w - .2) / 6, -h - .05), '#e0a93b', { d: .02, to: g }); return g; }
function stones() { const g = new THREE.Group(); piece(poly([[-.1, -.07], [.09, -.08], [.12, .03], [.02, .09], [-.1, .04]]), '#8f96b8', { d: .05, to: g, st: '#d0d6f0', sto: { in: .02, dash: .025, gap: .025, w: .008 } }); return g; }
function sled() { const g = new THREE.Group(); piece(rr(1.0, .12, .05, 0, .3), '#c9463d', { d: .05, to: g, st: '#ffd9c7', sto: { in: .03, dash: .04, gap: .04, w: .012 } }); for (const x of [-.3, .3]) piece(rr(.05, .22, .01, x, .17), '#6f4526', { d: .04, z: -.01, to: g }); const run_ = new THREE.Shape(); run_.moveTo(-.5, .06); run_.lineTo(.45, .06); run_.quadraticCurveTo(.62, .06, .6, .22); run_.lineTo(.55, .22); run_.quadraticCurveTo(.56, .11, .45, .11); run_.lineTo(-.5, .11); piece(run_, '#3b2a35', { d: .04, z: .02, to: g }); const p = parcel(.3, .24, '#4f7fd1', '#ffd47a'); p.position.set(-.15, .36, .05); g.add(p); const p2 = parcel(.22, .18, '#e9c9a0', '#3fa37a'); p2.position.set(.2, .36, .07); g.add(p2); return g; }
function bench() { const g = new THREE.Group(); piece(rr(1.3, .1, .03, 0, .42), '#8a5a3a', { d: .2, z: -.1, to: g, st: '#e9c9a0', sto: { in: .025, dash: .04, gap: .04, w: .01 } }); piece(rr(1.3, .1, .03, 0, .7), '#8a5a3a', { d: .04, z: -.12, to: g }); piece(rr(1.3, .1, .03, 0, .88), '#8a5a3a', { d: .04, z: -.12, to: g }); for (const x of [-.55, .55]) piece(rr(.08, .9, .02, x, .45), '#3b2a35', { d: .04, z: .1, to: g }); piece(cloud(1.25, .08, 5), '#f6f9ff', { d: .03, z: .11, y: .47, to: g }); piece(cloud(1.25, .07, 5), '#f6f9ff', { d: .03, z: -.07, y: .93, to: g }); const ic = icicles(1.2, 9); ic.position.set(0, .37, .11); g.add(ic); return g; }

// ================= VILLAGE BY THE FROZEN LAKE
const VIL = new THREE.Group(); scene.add(VIL);
const f0 = x => .95 + .25 * Math.sin(x * .33 + .4), f1 = x => 2.5 + .7 * Math.sin(x * .27 + 1.2), f2 = x => 3.9 + .8 * Math.sin(x * .2 + 2.6), LAKE = .3;
mountains(VIL, -6, [[-12, 11, 8, '#2e3c9c'], [-4, 10, 6.6, '#3646ad'], [4.5, 11, 7.6, '#2e3c9c'], [12, 10, 10.6, '#3a4bb5'], [20, 12, 7, '#2e3c9c']]);
const peakH = tinyHouse(.6); peakH.position.set(12, 10.35, -5.9); VIL.add(peakH);
VIL.add(piece(hill(-26, 26, f2, 16, .3), snowC[2], { d: .06, z: -3.2, st: '#eef3ff', sto: { top: 1, ...stS } }));
VIL.add(piece(hill(-26, 26, f1, 20, .26), snowC[1], { d: .06, z: -1.6, st: '#f6f9ff', sto: { top: 1, ...stS } }));
VIL.add(piece(hill(-26, 26, f0, 26, .2), snowC[0], { d: .08, z: 0, st: '#b9c6f5', sto: { top: 1, ...stS, w: .024 } }));
VIL.add(piece(hill(-26, 26, x => LAKE + .03 * Math.sin(x * 2), 40, .02), '#7f9de6', { d: .08, z: 1.0, st: '#dbe6ff', sto: { top: 1, in: .08, dash: .14, gap: .1, w: .02 } }));
iceDecor(VIL, LAKE, 1.0, -16, 16, 5);
VIL.add(piece(hill(-26, 26, x => -1.05 + .25 * Math.sin(x * .5), 22, .2), snowC[3], { d: .08, z: 2.4, st: '#b9c6f5', sto: { top: 1, ...stS, w: .024 } }));
for (const [x, n] of [[-9, 9], [-3.5, 6], [2.6, 8], [8.5, 9]]) { const r = reeds(n, 1.2); r.position.set(x, -1.05 + .25 * Math.sin(x * .5) - .12, 2.35); VIL.add(r); }
const houses = [];
const HS = [[-8.2, 1, '#2f9c95', '#27506b', 1.05], [-1.2, 1, '#e0a93b', '#7a3b2e', 1], [3.3, 1, '#d9627a', '#5a3550', 1.1], [8.3, 1, '#4f7fd1', '#2c3470', 1], [-11.5, 2, '#c9463d', '#5a3550', .85], [-5, 2, '#8d6fc0', '#3d2a52', .8], [0.8, 2, '#3fa37a', '#24523f', .85], [6.2, 2, '#e0a93b', '#7a3b2e', .8], [11.5, 2, '#d9627a', '#5a3550', .85]];
for (const [x, Lv, c, rc, s] of HS) { const h = house({ c, rc, w: 1.3 + (x * 7 % 3) * .12, h: 1 + (x * 5 % 2) * .2, door: Lv === 1 }); h.scale.setScalar(s); h.position.set(x, (Lv === 1 ? f1(x) : f2(x)) - .12, Lv === 1 ? -1.5 : -3.1); VIL.add(h); houses.push(h); }
{ const r = rng(21); for (let i = 0; i < 16; i++) { const Lv = i % 3, x = -14 + i * 1.85 + r() * .8, p = pine(1.5 + r() * 1.1); const f = [f0, f1, f2][Lv]; if (Lv === 0 && x > -7 && x < -2.5) continue; p.position.set(x, f(x) - .15, [.12, -1.5, -3.1][Lv] + r() * .1 - (Lv === 0 ? .25 : 0)); p.scale.setScalar([1, .85, .7][Lv]); VIL.add(p); } }
// lamplighter's cottage
const LC = new THREE.Group(); LC.position.set(-4.8, f0(-4.8) - .12, .02); VIL.add(LC);
const lcH = house({ w: 2.1, h: 1.4, c: '#2f5fb3', rc: '#7a3b2e', dc: '#7a3b2e' }); LC.add(lcH); houses.push(lcH);
{ const sg = new THREE.Group(); sg.position.set(0, 1.66, .2); piece(rr(1.7, .46, .08), '#fbf1d8', { d: .04, to: sg, st: '#2f5fb3', sto: { in: .04, dash: .05, gap: .04, w: .014 } }); const l = label(['บ้านจุดโคม'], { font: 'Chonburi', px: 110, color: '#7a3b2e', h: .44, lh: 2 }); l.position.z = .05; sg.add(l); LC.add(sg);
  const lad = new THREE.Group(); lad.position.set(1.3, 0, .18); for (const x of [-.14, .14]) piece(rr(.05, 1.3, .02, x, .65), '#c9a777', { d: .03, to: lad }); for (let i = 0; i < 5; i++) piece(rr(.3, .04, .01, 0, .15 + i * .26), '#c9a777', { d: .02, z: .031, to: lad }); lad.rotation.z = -.12; LC.add(lad);
  const mb = matchbox(); mb.scale.setScalar(1.4); mb.position.set(-1.45, .3, .2); LC.add(mb); const mb2 = matchbox(); mb2.scale.setScalar(1.2); mb2.position.set(-1.5, .55, .22); mb2.rotation.z = .2; LC.add(mb2); }
const posts = []; for (const x of [-12, -9.6, -7.2, -2.4, 0, 2.4, 4.8, 7.2, 9.6, 12]) { const p = lampPost(); p.g.position.set(x, f0(x) - .1, .3); VIL.add(p.g); const rf = lakeRefl(x + .27, LAKE - .55, 1.12); VIL.add(rf); posts.push({ l: p.l, x, lx: x + .27, rf }); }
// jetty, frozen boat, ice-fishing hole
{ const j = new THREE.Group(); j.position.set(5.6, LAKE - .02, 1.12); for (let i = 0; i < 7; i++) piece(rr(.24, .5, .03, -.9 + i * .3, -.25), i % 2 ? '#9a6a45' : '#8a5a3a', { d: .03, to: j, st: '#e9c9a0', sto: { in: .03, dash: .04, gap: .04, w: .01 } }); piece(cloud(2.1, .06, 7), '#f6f9ff', { d: .02, z: .032, y: -.01, to: j }); for (const x of [-.95, .95]) piece(rr(.1, .5, .02, x, .1), '#6f4526', { d: .05, z: .03, to: j }); VIL.add(j);
  const b = new THREE.Group(); b.position.set(-7.5, LAKE - .55, 1.13); piece(poly([[-.7, .3], [.7, .3], [.5, -.05], [-.5, -.05]]), '#c9463d', { d: .04, to: b, st: '#ffd9c7', sto: { in: .04, dash: .05, gap: .04, w: .012 } }); piece(rr(1.1, .06, .02, 0, .22), '#fbf1d8', { d: .02, z: .041, to: b }); piece(cloud(1.3, .07, 5), '#f6f9ff', { d: .02, z: .05, y: .3, to: b }); piece(rr(.05, .8, .02, .2, .35), '#6f4526', { d: .03, z: -.02, rot: -.5, to: b }); VIL.add(b);
  const ho = new THREE.Group(); ho.position.set(1.4, LAKE - .7, 1.13); piece(ell(.36, .1), '#1d2a6a', { d: .01, to: ho, st: '#eef4ff', sto: { in: .02, dash: .03, gap: .03, w: .01 } }); piece(rr(.03, .6, .01, .45, .2), '#6f4526', { d: .02, to: ho }); piece(tri(.2, .18, .1), '#e0a93b', { d: .02, x: .52, y: .5, rot: -PI / 2, to: ho }); VIL.add(ho); }
// detail: wave stitches, fences, snowmen, bushes, bulbs, smoke, wreaths, clouds
for (const [f, z, n, c] of [[f2, -3.2, 16, '#a9b8f0'], [f1, -1.6, 20, '#c9d5fa']]) for (const off of [-.55, -1.05, -1.6]) { const w = waveStitch(scallopPath(-26, 26, f, n * 2, .1, off), c); w.position.z = z + .065; VIL.add(w); }
{ const w = waveStitch(scallopPath(-26, 26, f0, 52, .06, -.32), '#eef3ff'); w.position.z = .085; VIL.add(w); }
for (const [x, n, Lv] of [[-10.5, 6, 1], [1.2, 6, 1], [5.4, 6, 1], [-2.2, 5, 2], [8.8, 5, 2]]) { const fc = fence(n); const f = Lv === 1 ? f1 : f2; fc.position.set(x, f(x + n * .1) - .14, Lv === 1 ? -1.42 : -3.02); fc.rotation.z = Math.atan((f(x + n * .2) - f(x)) / (n * .2)); fc.scale.setScalar(Lv === 1 ? .85 : .7); VIL.add(fc); }
for (const [x, s, Lv] of [[-6.3, .7, 0], [3.6, .75, 0], [-3.4, .7, 1], [9.6, .7, 1]]) { const m = snowman(s); const f = Lv ? f1 : f0; m.position.set(x, f(x) - .12, Lv ? -1.38 : .2); VIL.add(m); }
for (const [x, w, Lv] of [[-10.8, .9, 0], [1.3, .6, 0], [6.1, .8, 0], [10.8, .8, 0], [-6, .7, 1], [5.2, .7, 1], [-2.6, .6, 2], [3.4, .6, 2]]) { const b = bush(w); const f = [f0, f1, f2][Lv]; b.position.set(x, f(x) - .1, [.18, -1.4, -3][Lv]); VIL.add(b); }
for (const [a, b] of [[-2.4, 0], [0, 2.4], [2.4, 4.8], [-12, -9.6]]) { const bs = bulbs(a + .1, f0(a) + 1.38, b + .1, f0(b) + 1.38, 9, .35); bs.position.z = .34; VIL.add(bs); bulbSets.push(bs); }
{ const bs = bulbs(-1.05, 1.32, 1.05, 1.32, 9, .2); bs.position.z = .2; LC.add(bs); bulbSets.push(bs); const wr = wreath(.18); wr.position.set(-.46, .74, .1); LC.add(wr); }
HS.forEach(([x, Lv, c, rc, s], i) => { const h = houses[i], w = h.userData.w, hh = h.userData.h; for (let k = 0; k < 3; k++) { const p = puff(.14); h.parent.add(p); smokes.push({ p, x: x + w * .34 * s, y: h.position.y + (hh + w * .62) * s, z: h.position.z + .05, k, s, set: VIL }); } if (Lv === 1) { const wr = wreath(.12); wr.position.set(-w * .22, .62, .09); h.add(wr); } });
for (const [x, y, z] of [[-3, 7.2, -4.5], [2.5, 8, -4.8], [7, 6.6, -4.4]]) VIL.add(piece(cloud(2.6, .55, 4), '#5565c8', { d: .04, x, y, z, st: '#aab6ff', sto: { in: .07, dash: .07, gap: .07, w: .016 }, noShadow: true }));

// ================= LAMP CORNER (close set on the lake shore)
const LMP = new THREE.Group(); scene.add(LMP);
const g0 = x => .5 + .1 * Math.sin(x * .6), gm = x => 1.5 + .35 * Math.sin(x * .5 + 1), gb = x => 2.7 + .5 * Math.sin(x * .35 + 2), LK = 0;
mountains(LMP, -6, [[-9, 10, 7, '#2e3c9c'], [-1, 9, 5.8, '#3646ad'], [7, 11, 8, '#2e3c9c'], [15, 10, 6.5, '#3a4bb5']]);
LMP.add(piece(hill(-20, 20, gb, 14, .26), snowC[2], { d: .06, z: -3.2, st: '#eef3ff', sto: { top: 1, ...stS } }));
LMP.add(piece(hill(-20, 20, gm, 18, .24), snowC[1], { d: .06, z: -1.6, st: '#f6f9ff', sto: { top: 1, ...stS } }));
LMP.add(piece(hill(-20, 20, g0, 26, .16), snowC[0], { d: .08, z: 0, st: '#b9c6f5', sto: { top: 1, ...stS, w: .024 } }));
LMP.add(piece(hill(-20, 20, x => LK + .02 * Math.sin(x * 2.3), 40, .02), '#7f9de6', { d: .08, z: 1.5, st: '#dbe6ff', sto: { top: 1, in: .08, dash: .14, gap: .1, w: .02 } }));
iceDecor(LMP, LK, 1.5, -8, 8, 9);
LMP.add(piece(hill(-20, 20, x => -1.15 + .18 * Math.sin(x * .7), 24, .16), snowC[3], { d: .08, z: 2.9, st: '#b9c6f5', sto: { top: 1, ...stS, w: .024 } }));
for (const [x, n] of [[-3.6, 8], [-.2, 5], [3.4, 9]]) { const r = reeds(n, 1.1); r.position.set(x, -1.15 + .18 * Math.sin(x * .7) - .1, 2.85); LMP.add(r); }
for (const off of [-.25, -.55]) { const w = waveStitch(scallopPath(-20, 20, g0, 60, .05, off), '#eef3ff'); w.position.z = .085; LMP.add(w); }
for (const [f, z] of [[gm, -1.6], [gb, -3.2]]) for (const off of [-.5, -1]) { const w = waveStitch(scallopPath(-20, 20, f, 36, .08, off), '#c9d5fa'); w.position.z = z + .065; LMP.add(w); }
const lHouses = [];
for (const [x, c, rc, s, Lv] of [[-4.2, '#c9463d', '#5a3550', 1.1, 1], [-.9, '#3fa37a', '#24523f', .95, 1], [3.2, '#e0a93b', '#7a3b2e', 1.15, 1], [6.6, '#8d6fc0', '#3d2a52', 1, 1], [-6.5, '#4f7fd1', '#2c3470', .8, 2], [-2.4, '#d9627a', '#5a3550', .75, 2], [1.4, '#2f9c95', '#27506b', .8, 2], [5, '#c9463d', '#5a3550', .75, 2]]) {
  const h = house({ c, rc, w: 1.3, h: 1.05, door: Lv === 1 }); h.scale.setScalar(s); h.position.set(x, (Lv === 1 ? gm(x) : gb(x)) - .12, Lv === 1 ? -1.5 : -3.1); LMP.add(h); lHouses.push(h);
  for (let k = 0; k < 3; k++) { const p = puff(.13); LMP.add(p); smokes.push({ p, x: x + 1.3 * .34 * s, y: h.position.y + (1.05 + 1.3 * .62) * s, z: h.position.z + .05, k, s, set: LMP }); } }
for (const [x, s, z, f] of [[-5.6, 1.1, -1.4, gm], [-2.6, .9, -1.4, gm], [1.3, 1, -1.4, gm], [4.9, .95, -1.45, gm], [-7.6, .8, -3, gb], [3.2, .8, -3, gb], [8.4, .9, -1.4, gm], [-5.6, 1.15, .1, g0], [4.6, 1.25, .1, g0]]) { const p = pine(1.9); p.scale.setScalar(s); p.position.set(x, f(x) - .12, z); LMP.add(p); }
const BIG = lampPost(1.75, 1.05); BIG.g.position.set(0, g0(0) - .1, .3); LMP.add(BIG.g); const bigL = BIG.l; const bigRefl = lakeRefl(.28, LK - .55, 1.62); bigRefl.scale.set(.8, 2, 1); LMP.add(bigRefl);
{ const wr = wreath(.14); wr.position.set(0, .9, .06); BIG.g.add(wr); const bs = bulbs(.05, 1.7, 3.0, 1.85, 10, .4); bs.position.set(0, 0, -.05); BIG.g.add(bs); bulbSets.push(bs); const pole = piece(rr(.07, 1.7, .03, 3.05, .85), '#3b2a35', { d: .04 }); BIG.g.add(pole); }
{ const bn = bench(); bn.position.set(-3.1, g0(-3.1) - .14, .05); LMP.add(bn); const sm = snowman(.9); sm.position.set(2.7, g0(2.7) - .12, .12); LMP.add(sm);
  const fc = fence(8); fc.position.set(1.6, g0(2.3) - .14, -.2); LMP.add(fc); const fc2 = fence(7); fc2.position.set(-6.6, g0(-6) - .14, -.2); LMP.add(fc2);
  for (const [x, w] of [[-1.6, .75], [3.8, .9], [-4.9, .7]]) { const b = bush(w); b.position.set(x, g0(x) - .1, .15); LMP.add(b); }
  const sl = sled(); sl.position.set(4.6, g0(4.6) - .12, .35); LMP.add(sl);
  const lg = logs(); lg.scale.setScalar(.8); lg.position.set(-2.3, g0(-2.3) + .3, -.25); LMP.add(lg);
  const sg = new THREE.Group(); sg.position.set(-4.4, g0(-4.4) - .1, .25); piece(rr(.08, 1.1, .03, 0, .55), '#5b3d32', { d: .04, to: sg }); piece(poly([[-.6, .78], [.42, .78], [.62, .96], [.42, 1.14], [-.6, 1.14]]), '#e9c9a0', { d: .04, z: .02, to: sg, st: '#8a5a3a', sto: { in: .04, dash: .04, gap: .04, w: .012 } }); const l = label(['ทะเลสาบ'], { font: 'Mali', wt: '700', px: 90, color: '#5a3b2a', h: .3, lh: 2 }); l.position.set(-.06, .96, .07); sg.add(l); LMP.add(sg);
  for (const [x, y, z] of [[-4, 6.8, -4.6], [3.5, 7.4, -4.8]]) LMP.add(piece(cloud(2.6, .55, 4), '#5565c8', { d: .04, x, y, z, st: '#aab6ff', sto: { in: .07, dash: .07, gap: .07, w: .016 }, noShadow: true })); }
const logPile = logs(); logPile.scale.setScalar(.75); scene.add(logPile); const camp = fire(); scene.add(camp);
const wind = blanket(1.7, 1.15); scene.add(wind); const cape = blanket(.8, .55); scene.add(cape);

// ================= characters
const heg = animal('hedgehog'); scarf(heg, '#e0a93b');
{ const s = new THREE.Group(); s.position.set(-.24, heg.by - .14, 2.4 * heg.Z); heg.g.add(s); piece(rr(.3, .24, .06), '#3f8fd1', { d: .03, to: s, felt: true, st: '#cfe0ff', sto: { in: .03, dash: .035, gap: .035, w: .01 } }); piece(rr(.3, .1, .04, 0, .07), '#2f5fb3', { d: .02, z: .031, to: s, felt: true }); piece(rr(.04, .62, .02, .14, .3), '#2f5fb3', { d: .02, z: -.3 * heg.Z, rot: -.7, to: s, felt: true }); const mb = matchbox(); mb.scale.setScalar(.55); mb.position.set(.02, .16, -.01); mb.rotation.z = .15; s.add(mb); }
const ott = animal('otter'); scarf(ott, '#3fa37a');
const goat = animal('goat'); scarf(goat, '#4f7fd1');
const pen = animal('penguin'); scarf(pen, '#d9627a');
const CH = [heg, ott, goat, pen]; CH.forEach(c => { scene.add(c.g); faceExtras(c); });
const hm = match(); heg.handR.add(hm); const hFl = flame(.75); const mbox = matchbox(); mbox.position.set(0, -.08, .03); heg.handL.add(mbox);
const ottLogs = logs(); ottLogs.scale.setScalar(.55); ottLogs.position.set(-.13, ott.by - .3, .26); ott.g.add(ottLogs);
const st1 = stones(), st2 = stones(); st1.position.set(0, -.05, .05); st2.position.set(0, -.05, .05); st2.rotation.z = 2; goat.handR.add(st1); goat.handL.add(st2);
const penBl = blanket(.42, .3); penBl.position.set(-.25, .08, .07); pen.handR.add(penBl);
const hOwn = [ott, goat, pen, heg], hLan = hOwn.map(c => { const l = lantern(.6); l.position.set(0, -.2, .06); c.handR.add(l); return l; });
// sparks
const sparks = Array.from({ length: 10 }, (_, i) => { const s = piece(star(.05 + (i % 3) * .02), i % 2 ? '#ffe27a' : '#ffb84d', { d: .01, em: 2, own: true, noShadow: true }); const g = glow('#ffcf6a', .5, .7); g.position.z = .02; s.add(g); scene.add(s); return s; });
const ember = (() => { const g = new THREE.Group(); piece(circ(.05), '#ffe27a', { d: .01, to: g, em: 2.2, own: true, noShadow: true }); const gl = glow('#ffb84d', .9, .9); g.add(gl); scene.add(g); return g; })();
const smokeP = puff(.12); scene.add(smokeP);
const dropF = piece(star(.07, .5), '#ffffff', { d: .01, noShadow: true }); scene.add(dropF);
// ================= END letters
const END = new THREE.Group(); scene.add(END); const eL = [['ฝั', '#ff8a3d'], ['น', '#fbf1d8'], ['ดี', '#bfe07a'], ['นะ', '#ff8a3d']].map(([t, c], i) => { const g = new THREE.Group(); const l = label([t], { font: 'Chonburi', px: 240, color: c, h: 5.2, lh: 2.3, em: .55, emc: c }); l.position.y = -1.9; g.add(l); const s = new THREE.Mesh(new THREE.BoxGeometry(.02, 12, .01), new THREE.MeshBasicMaterial({ color: '#cfd6ff' })); s.position.y = 5.6; g.add(s); g.userData.x = [-3.3, -1.3, .65, 3.2][i]; END.add(g); return g; });

// ================= helpers
const place = (c, x, y, z, s = 1, flip = 1) => { c.g.visible = true; c.g.position.set(x, y, z); c.g.scale.set(s * flip, s, s); c.g.rotation.set(0, 0, 0); c.armL.rotation.z = -.25; c.armR.rotation.z = .25; c.legL.rotation.z = c.legR.rotation.z = 0; c.head.rotation.z = 0; c.body.scale.y = 1; };
const onV = (x, z, s, c, flip = 1) => place(c, x, f0(x) - .16, z, s, flip), onL = (x, z, s, c, flip = 1) => place(c, x, g0(x) - .14, z, s, flip);
const sit = c => { c.g.position.y -= .2 * c.g.scale.y; c.legL.rotation.z = -1.3; c.legR.rotation.z = 1.3; };
const OFFC = new THREE.Color('#4a4466'), ONC = new THREE.Color('#ffc65a'), WOFF = new THREE.Color('#3c3a62'), WON = new THREE.Color('#ffd47a');
const setLamp = (l, k) => { setLantern(l, k); l.userData.lit.color.copy(OFFC).lerp(ONC, cl(k)); };
const setHome = (h, k) => { setHouse(h, k); h.userData.wm.color.copy(WOFF).lerp(WON, cl(k * 1.4)); };
let BULB = 1;
const vilLight = (kp, kh) => { posts.forEach((p, i) => { const k = typeof kp === 'function' ? kp(p, i) : kp; setLamp(p.l, k); p.rf.material.opacity = .45 * k; }); houses.forEach((h, i) => setHome(h, typeof kh === 'function' ? kh(h, i) : kh)); setHouse(peakH, 1); };
const lmpLight = (k, kh = 1) => { setLamp(bigL, k); bigRefl.material.opacity = .5 * k; lHouses.forEach(h => setHome(h, kh)); };
const flick = (t, a) => (hsh(Math.floor(t * 10), a) > .45 ? 1 : .25);
let FL = 0, FLs = .75; // flame on match: 0 off, 1 on
let SPK = null; // spark burst {x,y,z,t0,n}
const WD = { n: .35, sp: .9, wind: 0 };
const storm = (k) => ({ n: lerp(.35, 1, k), sp: lerp(.9, 4.3, k), wind: lerp(0, 6.5, k) });
const lampLitAt = (x0, x1, t0, d) => posts.map(p => t0 + d * ((p.x - .4) - x0) / (x1 - x0)); // shot 3: when the hedgehog reaches each post
const S3 = { x0: -8.6, x1: -1.0 };
// ================= shots (one per script line)
const SH = [
  // 1 wide: village of little lamps by the frozen lake
  (u, t) => { VIL.visible = true; vilLight(p => 1, 1); onV(-4.0, .62, .62, heg); heg.idle(t); heg.armR.rotation.z = 2.4; FL = 1;
    return { c: [lerp(1.8, .8, u), 4.3, lerp(19.5, 16.8, ease(u)), lerp(1.8, .8, u), 3.6], m: M({ warm: 4, wp: [-4.8, 2.4, 2], snow: { n: .3, sp: .8, wind: 0 } }) }; },
  // 2 meet Luk-ked the lamplighter: she lights the big lamp on "จุดโคม"
  (u, t, d, lt) => { LMP.visible = true; const tl = WT(1, 'จุดโคม'), k = cl((t - tl - .35) / .25); lmpLight(k ? .25 + .75 * k : 0, 1); onL(-.42, .7, 1.1, heg); heg.idle(t);
    const wave = t > WT(1, 'ลูกเกด') - .2 && t < tl - .3; heg.armL.rotation.z = wave ? -2.6 - Math.sin(t * 9) * .3 : -.3; heg.armR.rotation.z = t > tl - .4 ? lerp(.6, 2.55, eout((t - tl + .4) / .45)) : .6; heg.smile(true); heg.g.position.y += wave ? Math.abs(Math.sin(t * 4)) * .05 : 0; FL = t > tl - .1 ? 1 : 0; mbox.visible = false;
    return { c: [lerp(-.6, -.1, u), 1.45, lerp(5.6, 4.6, ease(u)), lerp(-.5, -.05, u), 1.3], m: M({ hemi: 1.0, key: 1.3, warm: 1.5 + 3 * k, wp: [.3, 1.8, 1.6], exp: 1.02 }) }; },
  // 3 every evening she walks along the shore lighting lamps one by one
  (u, t, d) => { VIL.visible = true; const hx = lerp(S3.x0, S3.x1, u); vilLight(p => p.x < S3.x0 - .2 ? 1 : cl((hx - (p.x - .4)) / .15) > 0 ? .3 + .7 * cl((hx - (p.x - .4)) / .2) : 0, 1); onV(hx, .62, .85, heg); heg.walk(t, 8); const near = posts.some(p => Math.abs(hx - (p.x - .4)) < .35); heg.armR.rotation.z = near ? 2.55 : 2.0; FL = 1; mbox.visible = false;
    return { c: [hx + 1.1, 2.5, 8.6, hx + 1.0, 1.75], m: M({ hemi: .95, key: 1.25, exp: 1.0, warm: 3, wp: [hx + .6, 2, 2], snow: { n: .35, sp: .8, wind: .2 } }) }; },
  // 4 one night the cold wind blows hard and every lamp goes out at once
  (u, t, d) => { VIL.visible = true; const tout = WT(3, 'ดับลง'), k = cl((t - CUT[3]) / 1.4); WIND = k; const fl = t < WT(3, 'โคม') ? 1 : t < tout ? flick(t, 3) : 0; vilLight(p => fl * (t < tout ? 1 : 0), t < tout ? 1 : lerp(1, .12, cl((t - tout) / .3))); const sh = t > tout && t < tout + .5 ? Math.sin(t * 50) * .04 : 0;
    const dark = cl((t - tout) / .4); BULB = t < tout ? fl : 0; return { c: [lerp(1.2, .4, u) + sh, lerp(4.4, 3.9, u), lerp(18.5, 15.5, ease(u)), lerp(1.2, .4, u), 3.5], m: M({ hemi: lerp(.9, .42, dark), key: lerp(1.1, .5, dark), sky: lerp(.6, .34, dark), exp: lerp(1, .86, dark), moon: lerp(.4, .1, k), snow: storm(k) }) }; },
  // 5 her last match is wet with snow and will not light
  (u, t, d) => { BULB = 0; LMP.visible = true; WIND = 1; lmpLight(0, .12); onL(-.3, .75, 1.15, heg); heg.idle(t); const tw = WT(4, 'เปียก'), ts = WT(4, 'จุด');
    let ar = lerp(.6, 1.75, eout((t - CUT[4]) / .5)); if (t > ts - .15 && t < ts + .25) ar = 1.75 + Math.sin((t - ts + .15) / .4 * PI) * -.9; heg.armR.rotation.z = ar; heg.armL.rotation.z = -1.35; FL = 0;
    hm.userData.hm.color.set(t > tw + .2 ? '#6e2a2a' : '#d63a3a'); const qd = cl((t - tw + .5) / .6); dropF.visible = qd > 0 && qd < 1; if (dropF.visible) { const tp = new THREE.Vector3(); hm.userData.tip.getWorldPosition(tp); dropF.position.set(tp.x + (1 - qd) * .3, tp.y + (1 - qd) * 1.2, tp.z + .05); dropF.rotation.z = qd * 3; }
    if (t > ts + .25) { SPK = { t0: ts + .25, n: 3, fade: true }; } heg.head.rotation.z = t > ts + .7 ? -.14 : 0; heg.smile(false);
    return { c: [lerp(-.1, .1, u), 1.3, lerp(5.9, 5.1, ease(u)), lerp(-.05, .1, u), 1.18], m: M({ hemi: .7, key: .8, sky: .45, exp: .98, moon: .15, snow: { n: .85, sp: 3.6, wind: 5.5 } }) }; },
  // 6 she sits beside the dark lamp, shivering
  (u, t) => { BULB = 0; LMP.visible = true; WIND = 1; lmpLight(0, .12); onL(-.42, .7, 1.05, heg); sit(heg); heg.idle(t); heg.armR.rotation.z = -.75; heg.armL.rotation.z = .75; heg.head.rotation.z = -.1; heg.g.position.x += Math.sin(t * 31) * .012; heg.g.rotation.z = Math.sin(t * 27) * .02; hm.visible = false; mbox.visible = false;
    return { c: [lerp(-.3, .4, u), lerp(1.3, 2.4, u), lerp(4.8, 10.5, ease(u)), lerp(-.3, .4, u), lerp(1.0, 1.7, u)], m: M({ hemi: .5, key: .6, sky: .36, exp: .92, moon: .1, snow: { n: 1, sp: 4.2, wind: 6.5 } }) }; },
  // 7 then her friends come: otter with firewood, goat with flint, penguin with a blanket
  (u, t) => { st1.visible = st2.visible = true; BULB = 0; LMP.visible = true; lmpLight(0, lerp(.12, .3, u)); const tO = WT(6, 'นาก'), tG = WT(6, 'แพะ'), tP = WT(6, 'เพนกวิน'); WIND = lerp(1, .6, u);
    onL(-.35, .7, 1.05, heg); hm.visible = false; mbox.visible = false; if (t < tO + .3) { sit(heg); heg.armR.rotation.z = -.75; heg.armL.rotation.z = .75; heg.head.rotation.z = t > WT(6, 'ก็มา') ? .12 : -.1; } else { heg.idle(t); heg.smile(t > tP); heg.armL.rotation.z = t > tG ? -2.4 - Math.sin(t * 8) * .25 : -.3; }
    const arr = (c, t0, x0, x1, z, sc, i, flip = 1) => { const q = cl((t - t0 + .55) / 1.0); onL(lerp(x0, x1, eout(q)), z, sc, c, flip); if (q < 1) c.walk(t, 9); else c.idle(t, i); return q; };
    const qo = arr(ott, tO, -6.5, -2.3, .62, 1.0, 1); ott.armR.rotation.z = .45; ott.armL.rotation.z = -.45; ottLogs.visible = true;
    const qg = arr(goat, tG, 6, 1.35, .6, 1.05, 2, -1); goat.armR.rotation.z = 1.0; goat.armL.rotation.z = -1.0;
    const qp = arr(pen, tP, -6.5, -1.25, .86, .9, 3); pen.armR.rotation.z = .8; if (qp < 1) pen.g.rotation.z = Math.sin(t * 9) * .1; penBl.visible = true;
    [ott, goat, pen].forEach((c, i) => c.smile([qo, qg, qp][i] >= 1));
    return { c: [lerp(-1.2, -.4, ease(u)), 1.6, lerp(8.4, 7.4, u), lerp(-1.2, -.4, ease(u)), 1.2], m: M({ hemi: lerp(.55, .8, u), key: lerp(.65, .95, u), sky: lerp(.38, .55, u), exp: .97, moon: lerp(.12, .4, u), snow: storm(lerp(.95, .55, u)) }) }; },
  // 8 they hold up the blanket against the wind and knock the stones: pok, pok
  (u, t) => { st1.visible = st2.visible = true; BULB = 0; LMP.visible = true; lmpLight(0, .3); WIND = .55; const tg = WT(7, 'กาง'), k1 = WT(7, 'ป๊อก'), k2 = WT(7, 'ป๊อก', 1);
    onL(-.35, .7, 1.05, heg); heg.idle(t); hm.visible = false; mbox.visible = false; heg.armL.rotation.z = -.6; heg.armR.rotation.z = .9; heg.head.rotation.z = -.06;
    onL(-2.5, .62, 1.0, ott); ott.idle(t, 1); onL(-1.05, .86, .9, pen); pen.idle(t, 3); const q = eout((t - tg + .2) / .6); ott.armR.rotation.z = lerp(.9, 2.7, q); ott.armL.rotation.z = -lerp(.9, 2.5, q); pen.armL.rotation.z = -lerp(.8, 2.7, q); pen.armR.rotation.z = lerp(.8, 2.4, q); ottLogs.visible = false; penBl.visible = false;
    wind.visible = true; wind.position.set(lerp(-1.8, -1.78, q), g0(-1.8) + .5 + lerp(.3, 1.25, q), .45); wind.scale.set(Math.max(.05, q), lerp(.3, 1, q), 1); wind.rotation.z = Math.sin(t * 5) * .02;
    logPile.visible = true; logPile.position.set(.55, g0(.55) - .1, .95);
    onL(1.35, .6, 1.05, goat, -1); goat.idle(t, 2); goat.smile(false); const hit = tt => Math.exp(-Math.abs(t - tt) * 9); const sw = Math.max(hit(k1), hit(k2)); goat.armR.rotation.z = 1.25 + sw * .7; goat.armL.rotation.z = -1.25 - sw * .7;
    if (t > k1) SPK = { t0: t > k2 ? k2 : k1, n: 8, at: goat }; [ott, pen].forEach(c => c.smile(false));
    return { c: [lerp(-.9, -.4, u), 1.55, lerp(7.6, 6.6, ease(u)), lerp(-.8, -.3, u), 1.25], m: M({ hemi: .8, key: .95, sky: .55, exp: 1, moon: .4, warm: 1.5 * Math.max(hit(k1), hit(k2)), wp: [1, 1.4, 1.8], snow: { n: .55, sp: 2.2, wind: 3.2 } }) }; },
  // 9 a tiny spark lights the first lamp again
  (u, t, d) => { st1.visible = st2.visible = true; LMP.visible = true; WIND = .2; const tj = WT(8, 'จุด'), k = cl((t - tj) / .35); const lp = new THREE.Vector3(); bigL.getWorldPosition(lp);
    onL(-.35, .7, 1.05, heg); heg.idle(t); hm.visible = false; mbox.visible = false; heg.smile(k > .5); heg.armL.rotation.z = -.4; heg.armR.rotation.z = .5; cape.visible = true;
    onL(-2.5, .62, 1.0, ott); ott.idle(t, 1); onL(-1.05, .86, .9, pen); pen.idle(t, 3); onL(1.35, .6, 1.05, goat, -1); goat.idle(t, 2); ottLogs.visible = penBl.visible = false; [ott, pen, goat].forEach(c => { c.smile(k > .5); if (k > .5) { c.armR.rotation.z = 2.3 + Math.sin(t * 7 + c.hr * 30) * .3; c.g.position.y += Math.abs(Math.sin(t * 4 + c.hr * 20)) * .06; } });
    logPile.visible = true; logPile.position.set(.55, g0(.55) - .1, .95); camp.visible = k > 0; camp.position.set(.55 + .18, g0(.55) + .22, 1.1); camp.scale.setScalar(Math.max(.01, eout(k)));
    // ember flies from the goat's stones into the lantern, then glows until "จุด"
    const qa = cl((t - CUT[8]) / .7), gp = new THREE.Vector3(); goat.handR.getWorldPosition(gp); ember.visible = k < 1; ember.position.set(lerp(gp.x, lp.x, ease(qa)), lerp(gp.y, lp.y - .05, ease(qa)) + Math.sin(qa * PI) * .5, lp.z + .25); ember.scale.setScalar(.7 + .3 * Math.sin(t * 20));
    lmpLight(qa >= 1 ? .2 + .8 * k : 0, lerp(.3, 1, k)); const zc = ease(cl((t - tj + .3) / (d * .6)));
    BULB = k; return { c: [lerp(lp.x + .2, -.2, zc), lerp(lp.y + .4, 1.5, zc), lerp(4.8, 7.4, zc), lerp(lp.x + .1, -.2, zc), lerp(lp.y + .1, 1.2, zc)], m: M({ hemi: lerp(.75, 1.0, k), key: lerp(.85, 1.2, k), sky: lerp(.55, .8, k), exp: lerp(.98, 1.0, k), moon: lerp(.4, .8, k), warm: .8 + 2.2 * k, wp: [lp.x, lp.y, 1.8], warm2: 1.2 * k, wp2: [.7, .9, 2.2], snow: { n: .3, sp: .8, wind: .3 } }) }; },
  // 10 she passes the flame to her friends, one by one, until the whole village is bright
  (u, t, d) => { VIL.visible = true; WIND = 0; const tf = [WT(9, 'ต่อ'), WT(9, 'ให้'), WT(9, 'เพื่อนๆ')], tv = WT(9, 'จน'), tend = L[9].t1;
    const litAt = p => tv + (tend - tv) * Math.min(1, Math.abs(p.lx - .1) / 12); vilLight(p => (p.x === 0 ? 1 : cl((t - litAt(p)) / .2)), (h, i) => .12 + .88 * cl((t - tv - Math.abs(h.position.x) / 12 * (tend - tv)) / .3));
    const xs = [[heg, -.75, .78, .95], [ott, -2.0, .62, .95], [goat, .75, .6, 1.0], [pen, 1.85, .86, .85]];
    xs.forEach(([c, x, z, s], i) => { onV(x, z, s, c, c === goat ? -1 : 1); c.idle(t, i); c.smile(true); }); hm.visible = false; mbox.visible = false; cape.visible = true;
    hLan.forEach((l, i) => { l.visible = true; setLamp(l, i === 3 ? 1 : cl((t - tf[i]) / .2)); }); heg.armR.rotation.z = 1.4; heg.armL.rotation.z = -.4; [ott, goat, pen].forEach((c, i) => { c.armR.rotation.z = t > tf[i] ? 2.2 + Math.sin(t * 5 + i) * .15 : 1.3; });
    const zc = ease(cl((t - tv + .4) / 2.2));
    return { c: [lerp(-.1, .3, zc), lerp(1.95, 4.2, zc), lerp(7.2, 17.5, zc), lerp(-.1, .3, zc), lerp(1.65, 3.5, zc)], m: M({ hemi: lerp(.85, 1.15, zc), key: lerp(1, 1.45, zc), sky: lerp(.75, 1, zc), warm: lerp(2.2, 6, zc), wp: [0, 2, 2.2], exp: lerp(1.0, 1.08, zc), snow: { n: .3, sp: .7, wind: 0 } }) }; },
  // 11 every home is warm; good night under Luk-ked's lamps, tilt up to the stars
  (u, t, d, lt) => { VIL.visible = true; WIND = 0; vilLight(1.1, 1.2); const xs = [[heg, -.75, .78, .85], [ott, -1.85, .62, .82], [goat, .45, .6, .86], [pen, 1.5, .86, .76]];
    xs.forEach(([c, x, z, s], i) => { onV(x, z, s, c, c === goat ? -1 : 1); c.idle(t, i); c.smile(true); c.armR.rotation.z = 2.0 + Math.sin(t * 3 + i) * .15; }); hm.visible = false; mbox.visible = false; cape.visible = true; hLan.forEach(l => { l.visible = true; setLamp(l, 1); }); heg.armL.rotation.z = -2.4 - Math.sin(t * 5) * .2;
    const tu = ease(cl((lt - (d - 4.6)) / 2.6)); END.visible = tu > .05; eL.forEach((g, i) => { const q = cl((lt - (d - 3.6) - i * .16) / .7); g.position.set(g.userData.x + .3, 13.6 + (1 - back(q)) * 7, -2.5); g.rotation.z = Math.sin(t * 1.6 + i) * .04 * q; });
    const cy = lerp(lerp(3.0, 3.8, u), 11.2, tu); return { c: [lerp(-.3, .3, u), cy, lerp(12, 17.5, ease(u)), lerp(-.3, .3, u), cy - .5 + tu * .9], m: M({ hemi: 1.2, key: 1.45, warm: 7, wp: [-.5, 2.2, 2.2], warm2: 5, wp2: [-4.8, 2.4, 2], exp: 1.1, snow: { n: .3, sp: .7, wind: 0 } }) }; },
];
function animDetail(t) {
  smokes.forEach(o => { const ph = (t * .22 + o.k / 3 + o.x * .13) % 1; o.p.position.set(o.x + Math.sin(ph * 5 + o.k) * .12 * o.s + ph * (.25 + WIND * 2.2), o.y + ph * 1.25 * o.s * (1 - WIND * .5), o.z); o.p.scale.setScalar(o.s * (.45 + ph * .9) * (ph > .85 ? (1 - ph) / .15 : 1) + .001); });
  bulbSets.forEach((b, j) => b.userData.bl.forEach(([m, g], i) => { const on = BULB > .5 && ((Math.floor(t * 2) + i + j) % 3) !== 0; m.emissiveIntensity = on ? 1.5 : BULB > .5 ? .35 : .08; g.opacity = on ? .5 : .08; }));
}
const tmpV = new THREE.Vector3();
run({ sets: [VIL, LMP, END], chars: CH, shots: SH,
  reset: () => { st1.visible = st2.visible = false; BULB = 1; FL = 0; SPK = null; WIND = 0; hm.visible = true; mbox.visible = true; hm.userData.hm.color.set('#d63a3a'); ottLogs.visible = penBl.visible = false; hLan.forEach(l => l.visible = false); wind.visible = cape.visible = logPile.visible = camp.visible = false; sparks.forEach(s => s.visible = false); ember.visible = smokeP.visible = dropF.visible = false; hFl.visible = false; heg.g.rotation.z = 0; },
  anim: (t, pf, h) => { animDetail(t); hLan.forEach((l, i) => { const th = hOwn[i].armR.rotation.z; l.rotation.z = -th; l.position.set(-.22 * Math.sin(th), -.22 * Math.cos(th), .06); });
    hFl.visible = FL > 0 && hm.visible && heg.g.visible; if (hFl.visible) { hm.userData.tip.getWorldPosition(tmpV); hFl.position.set(tmpV.x, tmpV.y - .02, tmpV.z + .02); hFl.scale.setScalar(heg.g.scale.y * (.9 + h(pf, 5) * .25)); hFl.rotation.z = (h(pf, 6) - .5) * .25 - WIND * .4; }
    if (cape.visible) { cape.position.set(heg.g.position.x, heg.g.position.y + (heg.hy - heg.hr * .8) * heg.g.scale.y, heg.g.position.z + .1); cape.scale.setScalar(heg.g.scale.y); cape.rotation.z = (h(pf, 8) - .5) * .04; }
    if (camp.visible) camp.children.forEach((c, i) => { if (c.isMesh) c.scale.y = .85 + h(pf, 40 + i) * .35; });
    if (SPK) { const a = SPK.at; const dt = t - SPK.t0; if (a) a.handR.getWorldPosition(tmpV); else hm.userData.tip.getWorldPosition(tmpV); const base = tmpV.clone();
      sparks.forEach((s, i) => { if (i >= SPK.n) return; const life = SPK.fade ? .45 : .6, q = dt / life; if (q < 0 || q > 1) return; s.visible = true; const ang = (h(i, Math.floor(SPK.t0 * 10)) - .1) * PI * 1.1, sp = .6 + h(i + 3, 7) * .9; s.position.set(base.x + Math.cos(ang) * sp * q * (SPK.fade ? .4 : 1), base.y + Math.sin(ang) * sp * q - q * q * .4, base.z + .1); s.scale.setScalar(Math.max(.01, 1 - q)); s.rotation.z = q * 4; });
      if (SPK.fade) { const q = dt / 1.2; if (q > 0 && q < 1) { smokeP.visible = true; smokeP.position.set(base.x + q * .3, base.y + q * .7, base.z); smokeP.scale.setScalar(.4 + q); } } }
  } });
