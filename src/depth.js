// Depth. The films are flat, so what is in front of what is only the order things are painted in. stick() paints a figure
// whole, which leaves no room for a thing between its two arms: a page drawn after the reader covers the hand that reads
// it, and one drawn before him lies under the hand that holds it. Here a figure comes apart into layers, each with a z
// (px toward the viewer), and so does whatever it handles; paint() sorts them.
//
//   interact(g, object, figures)   one thing and everyone with a hand on it: hands put on it, layers in order
//   figureParts(g, figure)         a figure on its own, in layers
//   carry(parts, side, draw)       a second thing, in a hand that is not on the object: a lamp, a spike
//   paint(parts, ...)              everything in the picture, far to near
//
// Never draw a hand, or a dot for one, over a thing by hand: that is what this is for.
import { stick, reach } from './stick.js';
import { note } from './stage.js';

const PLAIN = '#f2efe8';
// The arm on the viewer's side of the body, and the other one. Facing right that is his left arm.
export const nearSide = (pose) => ((pose.yaw ?? 90) >= 0 ? 'L' : 'R');
export const farSide = (pose) => (nearSide(pose) === 'L' ? 'R' : 'L');

// far to near; layers at the same depth keep the order they were given in
export function paint(...lists) { lists.flat(Infinity).filter(Boolean).map((p, i) => [p, i]).sort((a, b) => a[0].z - b[0].z || a[1] - b[1]).forEach(([p]) => { if (p.seen) note(p.seen); p.draw(); }); }
export const layer = (z, draw, part = 'thing') => ({ z, draw, part });

// A figure: { x, y, H, pose, look, color, opts (stick()'s hipAt, rot, alpha), z, over }. z: how near the viewer he stands
// (default 0). over: what a film draws on him, { body: (g, joints) => ..., head: (g, joints) => ... }: a skirt goes over the
// body and under the near arm, a face over the head and under a raised hand.
export function figureParts(g, f) {
  const parts = [], z = f.z || 0, joints = stick(g, f.x, f.y, f.H, f.pose, f.color || PLAIN, { look: f.look, ...f.opts, parts, z });
  const seen = { id: f.id, kind: 'figure', box: onScreen(g, [joints.head, joints.hip, joints.handR, joints.handL, joints.footR, joints.footL], f.H * 0.08) };   // for src/stage.js
  for (const p of parts) p.seen = seen;
  if (f.over?.body) parts.push({ part: 'over body', z: z + 0.5, draw: () => f.over.body(g, joints) });
  if (f.over?.head) parts.push({ part: 'over head', z: z + 1.5, draw: () => f.over.head(g, joints) });
  return { parts, joints };
}

// The box round some points, on the screen: what src/stage.js follows from frame to frame.
function onScreen(g, pts, pad) {
  const m = g?.getTransform?.(); if (!m || !globalThis.STAGE) return null;
  const q = pts.map(([x, y]) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]), p = pad * Math.hypot(m.a, m.b);
  return [Math.min(...q.map((a) => a[0])) - p, Math.min(...q.map((a) => a[1])) - p, Math.max(...q.map((a) => a[0])) + p, Math.max(...q.map((a) => a[1])) + p];
}
// A thing's layer, whoever does or does not hold it: { id, x, y, w, h, rot, draw(g) } at depth z. id names it for as long as the
// cut lasts: the same book in the crate, in the hands, in the air and in the fire is one id.
export function loose(g, o, z = o.z ?? 0) {
  const c = [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]].map((at) => pointOn(o, at));
  return { part: 'object', z, seen: { id: o.id, kind: 'thing', box: onScreen(g, c, 0) }, draw: () => { g.save(); g.translate(o.x, o.y); g.rotate(o.rot || 0); o.draw(g); g.restore(); } };
}

// A point of the object on the screen. at: [u, v] from its middle, in its own width and height (-0.5 to 0.5), turned with it.
export function pointOn(o, [u, v]) { const a = o.rot || 0, dx = u * o.w, dy = v * o.h; return [o.x + dx * Math.cos(a) - dy * Math.sin(a), o.y + dx * Math.sin(a) + dy * Math.cos(a)]; }

// reach(), and where the arm cannot get there in its own plane, the same arm swung in across the body or out from it, as
// little as will do. Turned three-quarters to the viewer, the near arm gets to a thing in front of the chest only so.
function across(pose, side, target, f) {
  const key = 'arm' + side, out0 = pose[key]?.[1] ?? 10; let best = null;
  for (const d of [0, -12, -24, -36, -48, 14, 28]) {
    const p = reach({ ...pose, [key]: [pose[key][0], out0 + d, pose[key][2]] }, side, target, f.x, f.y, f.H, f.opts), h = stick(null, f.x, f.y, f.H, p, '#000', { ...f.opts, measure: true })['hand' + side];
    const gap = Math.hypot(h[0] - target[0], h[1] - target[1]) / f.H;
    if (!best || gap < best.gap - 0.004) best = { p, gap };
    if (best.gap < 0.012) break;
  }
  return best.p;
}

// One object and the figures with a hand on it. object: { x, y, w, h, rot, draw(g) }, draw() painting it about its own
// middle, upright. Each figure as above, plus hands: { R or L or near or far: { how, at: [u, v] } }, how being
//   'grip'    holding it by the edge: the hand is behind it, its outer half showing past the edge. No thumb is drawn: the
//             hands are round, and a thumb on one reads as a raised finger
//   'touch'   a finger or a palm on the front of it: the whole arm is in front
//   'fist'    closed round it (a handle, a pole) or an arm round it: in front
// The arms are solved to the points, the object is put in front of every body and gripping hand and behind every hand on
// its front, and how far each hand is from its point comes back as a share of the figure's height (gap).
export function interact(g, object, figures) {
  const done = figures.map((f) => {
    let pose = f.pose; const on = {};
    for (const [k, h] of Object.entries(f.hands || {})) {
      const side = k === 'near' ? nearSide(pose) : k === 'far' ? farSide(pose) : k, target = pointOn(object, h.at);
      pose = across(pose, side, target, f); on[side] = { ...h, target };
    }
    return { f, on, pose, ...figureParts(g, { ...f, pose }) };
  });
  const front = [], behind = [];
  for (const d of done) for (const p of d.parts) {
    const h = p.part === 'armR' ? d.on.R : p.part === 'armL' ? d.on.L : null;
    if (h && h.how !== 'grip') front.push(p); else if (h || p.part !== 'armR' && p.part !== 'armL') behind.push(p);
  }
  let z = object.z ?? Math.max(...behind.map((p) => p.z)) + 1;
  for (const p of front) if (p.z <= z + 1) p.z = z + 1 + (p.z > 0 ? p.z / 1e4 : 0);   // a hand on the front is on the front, whatever the pose makes of it
  const parts = done.flatMap((d) => d.parts); for (const d of done) for (const p of d.parts) if (p.seen && Object.keys(d.on).length) p.seen.holds = object.id;
  parts.push(loose(g, object, z));
  for (const d of done) {
    d.gap = {};
    for (const [side, h] of Object.entries(d.on)) { const at = d.joints['hand' + side]; d.gap[side] = Math.hypot(at[0] - h.target[0], at[1] - h.target[1]) / d.f.H; }
  }
  if (globalThis.HOLDS) { const m = g.getTransform(); for (const d of done) for (const [side, h] of Object.entries(d.on)) { const [x, y] = d.joints['hand' + side]; globalThis.HOLDS.push({ how: h.how, x: m.a * x + m.c * y + m.e, y: m.b * x + m.d * y + m.f, size: d.f.H * m.a }); } }   // for a sheet of close-ups
  return { z, parts, figures: done.map(({ joints, pose, gap, on }) => ({ joints, pose, gap, on })) };
}

// A thing in the closed hand on `side`, painted just under that arm so that the hand is round it. Call it after the figure's
// layers are made. thing: as for loose(), already where the hand has it; or just a function that paints it.
export function carry(parts, side, thing, g) {
  const arm = parts.find((p) => p.part === 'arm' + side), z = arm.z - 0.5;
  parts.push(typeof thing === 'function' ? { part: 'carried', z, draw: thing } : { ...loose(g, thing, z), part: 'carried' }); return parts;
}
