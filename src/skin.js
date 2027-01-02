// Skins. stick.js poses a skeleton and can return its joints without drawing (measure: true); a skin is what gets drawn
// on those joints. The stick figure is one skin. A shape character (skins/shape_character/) is another: one closed shape
// for head and body, short limbs, a face. Poses, reach() and the contact solving stay the skeleton's.
//
// A skin is { name, category, bones, height, draw(g, joints, ctx) }:
//   bones   the skeleton's proportions for this skin, in place of stick.js's P (fractions of the figure's height);
//           leave it out to keep the stick figure's.
//   height  how tall it stands beside a figure of height H (default 1), so two skins given one H come out in proportion.
//   draw    draws on the measured joints. ctx: { x, y, H, pose, mood, ground, ... } with H already scaled by `height`.
// `skins/index.js` lists them.
import { P, stick, reach } from './stick.js';

const tall = (skin, H) => H * (skin.height ?? 1);

// Run f with the skeleton's proportions swapped for the skin's. P is put back whatever f does.
export function withBones(skin, f) {
  if (!skin.bones) return f();
  const keep = { ...P }; Object.assign(P, skin.bones);
  try { return f(); } finally { Object.assign(P, keep); }
}

// The skeleton's joints for this skin, nothing drawn. opts: hipAt, rot, depth, as for stick().
export const bones = (skin, x, y, H, pose, opts = {}) => withBones(skin, () => stick(null, x, y, tall(skin, H), pose, '#000', { ...opts, measure: true }));

// reach() at the skin's proportions: the arm on `side` posed so its hand lands on the screen point `target`.
export const skinReach = (skin, pose, side, target, x, y, H, opts = {}) => withBones(skin, () => reach(pose, side, target, x, y, tall(skin, H), opts));

// Where the skin's face is, in screen space ({ eyeR, eyeL, mouth, body }), or null for a skin that does not say.
export const points = (skin, x, y, H, pose, opts = {}) => (skin.points ? withBones(skin, () => skin.points(bones(skin, x, y, H, pose, opts), tall(skin, H), pose)) : null);

// Draw a skin in a pose. Same placement as stick(): the lowest foot on the ground line y at x, or hipAt/rot in opts.
// opts.mood picks the face where the skin has one. Returns the joints, plus whatever the skin reports (its body's centre and size).
export function dress(g, skin, x, y, H, pose, opts = {}) {
  const { mood, shadow, look, color, ...place } = opts, h = tall(skin, H);
  const m = bones(skin, x, y, H, pose, place);
  const more = withBones(skin, () => skin.draw(g, m, { x, y, H: h, pose, mood, shadow, look, color, place, ground: place.hipAt ? null : y }));
  return { ...m, ...more };
}

// The skeleton itself, as thin lines and dots over or under a skin: for sheets that show what the skin hangs on.
export function drawBones(g, m, color = '#e2568a') {
  g.save(); g.strokeStyle = g.fillStyle = color; g.lineWidth = Math.max(1.5, m.W * 0.12); g.lineCap = g.lineJoin = 'round';
  for (const q of [[m.hip, m.neck, m.head], [m.neck, m.elbowR, m.handR], [m.neck, m.elbowL, m.handL], [m.hip, m.footR], [m.hip, m.footL]]) {
    g.beginPath(); g.moveTo(q[0][0], q[0][1]); for (const p of q.slice(1)) g.lineTo(p[0], p[1]); g.stroke();
  }
  for (const k of ['hip', 'neck', 'handR', 'handL', 'elbowR', 'elbowL', 'footR', 'footL']) { g.beginPath(); g.arc(m[k][0], m[k][1], Math.max(2.5, m.W * 0.2), 0, 7); g.fill(); }
  g.restore();
}
