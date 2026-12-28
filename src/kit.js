// Motion kit: poses, gaits that plant their feet, tools moved as things in the world with the hands put on them, and
// the few props the actions need. Lifted unchanged from the long Rouse film (cs2-content-pipeline, three_studio/src/rouse_2d.js).
// Units are screen pixels; a figure is H tall and stands with its feet at (x, y). Angles in degrees.
import { stick, reach } from './stick.js';
export { stick, reach };

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (x) => { x = clamp01(x); return x * x * (3 - 2 * x); };
const lerp = (a, b, k) => a + (b - a) * k;
const TAU = Math.PI * 2;

// ---- Poses. yaw 90 faces right, -90 faces left; limbs [flex, out, bend] in degrees (stick2d.js).
const STAND = { yaw: 90, lean: 2, legR: [2, 6, 2], legL: [-2, 6, 2], armR: [4, 10, 8], armL: [-4, 10, 8] };
const SIT = { yaw: 90, lean: 4, legR: [86, 6, 86], legL: [82, 6, 82], armR: [30, 8, 50], armL: [24, 8, 50] };
const LIE = { yaw: 90, lean: 0, legR: [0, 4, 0], legL: [0, 4, 0], armR: [8, 6, 6], armL: [-4, 6, 6] };
function mix(a, b, k) {
  const o = {};
  for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) {
    let x = a[key] ?? b[key], y = b[key] ?? a[key];
    // An arm with no forearm angle of its own has the upper arm's: say so before blending with one that has, or the
    // forearm jumps when the blend ends.
    if (Array.isArray(x) && Array.isArray(y) && x.length !== y.length && (key === 'armR' || key === 'armL')) { if (x.length === 3) x = [...x, x[1]]; if (y.length === 3) y = [...y, y[1]]; }
    o[key] = Array.isArray(x) ? x.map((v, i) => lerp(v, y[i] ?? v, k)) : typeof x === 'number' ? lerp(x, y, k) : (k < 0.5 ? x : y);
  }
  return o;
}
// Key poses [time, pose]: held, then a quick eased move to the next (snappy, like hand-keyed animation).
function keyed(u, keys, move = 0.35) {
  if (u <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, a] = keys[i], [t1, b] = keys[i + 1];
    if (u < t1) return mix(a, b, smooth((u - (t1 - Math.min(move, t1 - t0))) / Math.min(move, t1 - t0)));
  }
  return keys[keys.length - 1][1];
}
const face = (p, dir) => ({ ...p, yaw: dir > 0 ? Math.abs(p.yaw ?? 90) : -Math.abs(p.yaw ?? 90) });
// ---- Gaits. The feet are placed first and the legs solved to reach them, so a planted foot stays where it is on the
// ground while the body passes over it: no sliding. A gait covers `stride` body heights per cycle, so whoever moves a
// figure takes its phase from the distance covered: phase = steps(distance, H, stride).
const WALK = 0.62, RUN = 1.45;
const steps = (dist, H, stride = WALK) => dist / (stride * H);
const frac = (x) => x - Math.floor(x);
const RUN_V = 880;                                           // px/s for a 420 px runner: three footfalls a second
const ramp = (t, a = 0.5) => t <= 0 ? 0 : t < a ? t * t / (2 * a) : t - a / 2;   // time spent at full speed, easing in over a
const coast = (t, a = 0.16) => t <= 0 ? 0 : a * (1 - Math.exp(-t / a));         // the same for something stopping
const hermite = (k, p0, p1, m0, m1) => (2 * k ** 3 - 3 * k * k + 1) * p0 + (k ** 3 - 2 * k * k + k) * m0 + (-2 * k ** 3 + 3 * k * k) * p1 + (k ** 3 - k * k) * m1;
// A leg whose foot is fx ahead of the hip and fy below it (body heights): [flex, out, bend].
function legTo(fx, fy) {
  const l = 0.24, d = Math.min(2 * l - 0.001, Math.max(0.05, Math.hypot(fx, fy)));
  const bend = 180 - Math.acos(1 - (d * d) / (2 * l * l)) * 180 / Math.PI;
  return [Math.atan2(fx, fy) * 180 / Math.PI + bend / 2, 6, bend];
}
// One foot through a cycle: on the ground for the first `stance` of it, moving back under the hip from `ahead` to
// `behind` at the body's own speed, then lifted and swung forward so that it lands already moving with the ground.
function footAt(ph, stride, stance, ahead, behind, lift, skew = 1) {
  if (ph < stance) return [lerp(ahead, behind, ph / stance), 0];
  const k = (ph - stance) / (1 - stance), m = -stride * (1 - stance);
  return [hermite(k, behind, ahead, m, m), lift * Math.sin(Math.PI * k ** skew) ** 2];
}
function walk(ph, lean = 4, stride = WALK) {
  const reachX = 0.3 * stride, hip = Math.min(0.455, Math.sqrt(0.476 ** 2 - reachX ** 2)) - 0.006 * (1 - Math.cos(4 * Math.PI * ph));
  const R = footAt(frac(ph), stride, 0.6, reachX, -reachX, 0.05), L = footAt(frac(ph + 0.5), stride, 0.6, reachX, -reachX, 0.05);
  const sw = 22 * Math.cos(TAU * (ph + 0.08));
  return { yaw: 90, lean, legR: legTo(R[0], hip - R[1]), legL: legTo(L[0], hip - L[1]), armR: [-sw, 8, 18], armL: [sw, 8, 18] };
}
function run(ph, stride = RUN) {
  const st = 0.27, q = frac(2 * ph), ahead = 0.4 * st * stride, behind = -0.6 * st * stride;
  const hip = q < 2 * st ? 0.415 - 0.012 * Math.sin(Math.PI * q / (2 * st)) : 0.415 + 0.03 * Math.sin(Math.PI * (q - 2 * st) / (1 - 2 * st));
  const R = footAt(frac(ph), stride, st, ahead, behind, 0.2, 0.85), L = footAt(frac(ph + 0.5), stride, st, ahead, behind, 0.2, 0.85);
  const sw = 44 * Math.cos(TAU * (ph + 0.06));
  return { yaw: 84, lean: 16, legR: legTo(R[0], hip - R[1]), legL: legTo(L[0], hip - L[1]), armR: [6 - sw, 12, 92 - 0.2 * sw], armL: [6 + sw, 10, 92 + 0.2 * sw], air: Math.min(R[1], L[1]) };
}
// Talking on the spot: the hands come up and go down, the body shifts a little. seed varies one talker from another.
function talk(u, seed = 0, base = STAND, amount = 1) {
  const n = (a, b) => 0.5 + 0.5 * Math.sin(u * a + seed * 3.1) * Math.sin(u * b + seed * 1.7);
  return { ...base, lean: (base.lean || 0) + 4 * amount * (n(1.3, 0.7) - 0.5), curl: 6 * amount * (n(2.1, 0.9) - 0.5),
    armR: [lerp(base.armR[0], 55, amount * n(2.3, 0.8)), base.armR[1], lerp(base.armR[2], 85, amount * n(1.9, 1.1))],
    armL: [lerp(base.armL[0], 25, amount * n(1.5, 0.6) * 0.7), base.armL[1], lerp(base.armL[2], 60, amount * n(1.2, 0.5))] };
}
// Hip height above the ground for a pose standing on its lowest foot, so a figure can move between standing and
// sitting or lying with one anchor (the hip).
const hipUp = (pose, H) => { const m = stick(null, 0, 0, H, pose, '#000', { measure: true, hipAt: [0, 0] }); return Math.max(m.footR[1], m.footL[1]); };

// A figure in the film's off-white, dressed by look (see stick.js); look may be null for a plain figure.
const fig = (g, x, y, H, pose, look, opts) => stick(g, x, y, H, pose, '#f2efe8', { look, ...opts });

// ---- Painting.
function rng(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
const rect = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const ell = (g, c, x, y, rx, ry) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fill(); };
const poly = (g, c, pts) => { g.fillStyle = c; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) g.lineTo(p[0], p[1]); g.fill(); };
const seg = (g, c, w, a, b) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); };
function rollBarrel(g, x, y, r, a, col = '#8a5a2c') {   // on its side, seen end-on: a disc with hoops, turned by a
  ell(g, col, x, y - r, r, r); ell(g, '#2a2420', x, y - r, r * 0.82, r * 0.82); ell(g, col, x, y - r, r * 0.7, r * 0.7);
  for (let k = 0; k < 3; k++) { const b = a + (k * TAU) / 3; seg(g, '#5a3a1c', 5, [x, y - r], [x + Math.cos(b) * r * 0.66, y - r + Math.sin(b) * r * 0.66]); }
}
function table(g, x, y, w, col = '#4a2e1c', legH = 160) {
  rect(g, col, x - w / 2, y, w, 18);
  for (const dx of [-w / 2 + 14, w / 2 - 30]) rect(g, col, x + dx, y + 18, 16, legH);
}
function chair(g, x, floor, dir, col = '#5a3a22') {   // seat at floor - 100, back on the side away from dir
  rect(g, col, x - 44, floor - 104, 88, 12);
  rect(g, col, x - 40, floor - 92, 10, 92); rect(g, col, x + 30, floor - 92, 10, 92);
  rect(g, col, x - dir * 44 - 5, floor - 230, 10, 130);
}
// Draw a tool held in two hands: a line from the back hand through the front hand, extending past it.
function tool(g, a, b, len, col = '#6a4a2a', w = 9) {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, tip = [b[0] + (dx / d) * len, b[1] + (dy / d) * len];
  seg(g, col, w, [a[0] - (dx / d) * 30, a[1] - (dy / d) * 30], tip);
  return { tip, dir: [dx / d, dy / d] };
}
// A long tool is moved as a thing in the world (where its working end is and which way it points) and the hands are
// then put on it, so it does what it is for: a shovel goes into the pile blade first. Feet at (x, y), figure H tall
// facing dir; tip = [forward, up] from the feet in body heights; ang = degrees the tool points below the horizontal.
// Returns the pose with both hands on the handle, and the tool's ends on screen.
function wield(body, x, y, H, dir, tip, ang, len, grips = [0.06, 0.5]) {
  const a = ang * Math.PI / 180, d = [dir * Math.cos(a), Math.sin(a)], end = [x + dir * tip[0] * H, y - tip[1] * H];
  const at = (k) => [end[0] - d[0] * len * H * (1 - k), end[1] - d[1] * len * H * (1 - k)];
  let p = face(body, dir);
  p = reach(p, 'R', at(grips[0]), x, y, H); p = reach(p, 'L', at(grips[1]), x, y, H);
  return { pose: p, butt: at(0), tip: end, d, grips: [at(grips[0]), at(grips[1])] };
}
// A body crouched over its work: hip `hip` body heights off the ground, feet apart.
const crouch = (lean, hip, curl = 0) => ({ ...STAND, lean, curl, legR: legTo(0.13, hip), legL: legTo(-0.15, hip) });
// The shovel itself, seen from the side: the blade a thin scoop past the end of the handle, with or without a load.
function drawShovel(g, w, H, load = null) {
  const up = [w.d[1] * Math.sign(w.d[0] || 1), -w.d[0] * Math.sign(w.d[0] || 1)], L = 0.13 * H, t = 0.02 * H;
  const P = (along, off) => [w.tip[0] + w.d[0] * along + up[0] * off, w.tip[1] + w.d[1] * along + up[1] * off];
  seg(g, '#6a4a2a', 0.022 * H, w.butt, w.tip);
  if (load) { g.fillStyle = load; g.beginPath(); const c = P(L * 0.5, t); g.ellipse(c[0], c[1], L * 0.5, L * 0.3, Math.atan2(w.d[1], w.d[0]), 0, TAU); g.fill(); }
  poly(g, '#3a3a40', [P(-0.01 * H, t), P(L, t * 0.4), P(L, -t), P(-0.01 * H, -t)]);
  return P(L * 0.5, t);
}
// One shovelful, t seconds into a 2.4 s cycle: ready, push the blade forward into the pile, lever it up loaded, lift,
// throw. `toss` is where the throw ends, [forward, up, angle].
const DIG = 2.4;
function digAt(t, toss = [0.6, 0.42, -8, 42, 20]) {
  const c = ((t % DIG) + DIG) % DIG;
  const K = (tip, ang, lean, hip, curl) => ({ tip, ang, lean, hip, curl });
  const ready = K([0.24, 0.3], 36, 26, 0.46, 0);
  const s = keyed(c, [[0, ready], [0.5, K([0.44, 0.13], 24, 46, 0.36, 20)], [1.0, K([0.44, 0.24], 12, 30, 0.36, 20)], [1.45, K([0.36, 0.5], 0, 18, 0.46, 0)],
    [1.75, K([toss[0], toss[1]], toss[2], toss[3], 0.46, toss[4])], [DIG, ready]], 0.3);
  return { ...s, c, loaded: c > 0.8 && c < 1.7, thrown: c - 1.68 };
}
// A man shovelling: digs at his feet in front of him and throws to `to` (screen point). Returns the blade position.
function digger(g, x, y, H, dir, who, t, load, to, toss) {
  const s = digAt(t, toss), w = wield(crouch(s.lean, s.hip, s.curl), x, y, H, dir, s.tip, s.ang, 0.55, [0.1, 0.6]);
  fig(g, x, y, H, w.pose, who);
  const blade = drawShovel(g, w, H, s.loaded ? load : null);
  for (let k = 0; k < 6; k++) { const q = arc(s.thrown, k * 0.02, 0.4, blade, [to[0] + (k - 2.5) * 0.03 * H, to[1]], 0.1 * H); if (q) ell(g, load, q[0], q[1], 0.022 * H, 0.018 * H); }
  return blade;
}
// Something thrown: a parabola from a to b over [t0, t0 + d], in screen space; returns null before and after.
function arc(u, t0, d, a, b, h) {
  const k = (u - t0) / d;
  if (k < 0 || k > 1) return null;
  return [lerp(a[0], b[0], k), lerp(a[1], b[1], k) - h * 4 * k * (1 - k)];
}


export { clamp01, smooth, lerp, TAU, STAND, SIT, LIE, mix, keyed, face, WALK, RUN, RUN_V, steps, frac, ramp, coast, legTo, footAt,
  walk, run, talk, hipUp, fig, rng, rect, ell, poly, seg, rollBarrel, table, chair, tool, wield, crouch, drawShovel, DIG, digAt, digger, arc };
