// Shape characters: one closed, outlined, flat-filled shape that is head and body at once, with short tube limbs,
// mitten hands, stub feet and a face drawn on the shape. Each character is told apart by its silhouette (an egg, a heart).
// The skeleton underneath is stickbook's, at short proportions (SHORT): only the hip, the hip-to-neck line, the elbows,
// the hands and the feet are used. The shape is drawn around the hip-to-neck line and leans with it.
//
// shapeCharacter(def) makes a skin. def:
//   bones, height       see src/skin.js
//   rx, ry              the shape's half-width and half-height, in figure heights
//   path(g, a, b, t)    the shape's outline around (0, 0), half-width a and half-height b, up is -y. t: how far it is
//                       turned, 0 facing us to 1 in profile, for a shape whose outline is not the same from the side
//                       (a heart from the side is a teardrop)
//   depth               how thick it is front to back, as a fraction of its width (default 1): its width in profile
//   body, shoe          fill colours (no shoe: feet in the body colour); slim: limb width against the standard (default 1)
//   face                { y, gap, r, squash, shine, lashes, blush }: eye height on the shape (in ry, down is +), half-gap
//                       (in rx), radius (in figure heights); blush: always, not only when shy
//   behind(d), inside(d), chest(d), top(d)   the character's own parts: behind the shape, clipped to it under the face,
//                       clipped to it over the face, and on top unclipped. d: { g, c, H, rx, ry, ow, fx, side, front,
//                       spread, disc, ell } in the shape's own frame (origin at its centre, turned with its lean).
// Moods: 'smile' (default), 'happy' (eyes closed in arcs), 'shy' (eyes squeezed, strong blush), 'oh' (round mouth).
// Turning: the shape is treated as a solid. The face slides towards the side it looks to, the far eye narrows and is gone
// by profile, the arm on the far side goes behind the shape and the near one over it, and a character's own parts say
// where they sit around the shape (d.yaw) so they can hide or come forward. Arms should join the shape below the face:
// set `bones.torso` so the shoulders (0.86 of it above the hip) sit under the mouth.
// Not designed yet: any view past profile (yaw beyond about 90 either way shows the front face), lying down.
export const INK = '#2b2524';
export const SHORT = { head: 0.02, stroke: 0.062, torso: 0.30, thigh: 0.09, shin: 0.09, upper: 0.12, fore: 0.10, shoulderW: 0.30, hipW: 0.10, neck: 0.0 };

export function shapeCharacter(def) {
  const c = { category: 'shape character', status: 'unreviewed', height: 1, bones: SHORT, ...def };
  c.draw = (g, m, ctx) => drawShape(g, c, m, ctx);
  c.points = (m, H, pose) => facePoints(c, m, H, pose);
  return c;
}

const turn = (pose) => { const yaw = (pose.yaw ?? 90) * Math.PI / 180; return { yaw, side: Math.sin(yaw), front: Math.cos(yaw) }; };
// The shape's half-width as we see it: its own facing us, its depth in profile.
const halfWidth = (c, H, side) => c.rx * H * (1 - (1 - (c.depth ?? 1)) * side * side);

// The shape's own frame on the skeleton: its centre, and how far it leans.
function frame(c, m, H) {
  let ux = m.neck[0] - m.hip[0], uy = m.neck[1] - m.hip[1]; const ul = Math.hypot(ux, uy); ux /= ul; uy /= ul;
  const ry = c.ry * H, cx = m.hip[0] + ux * (ry - H * 0.05), cy = m.hip[1] + uy * (ry - H * 0.05);
  return { cx, cy, tilt: Math.atan2(ux, -uy) };
}

// Where the face sits on the shape, in the shape's frame. Each eye: x, and w, how much of its width shows (the far eye
// narrows as the shape turns and is gone by profile).
function faceLayout(c, H, side, front) {
  const rx = halfWidth(c, H, side), ry = c.ry * H, F = c.face, fx = side * rx * 0.42, ey = F.y * ry, er = H * F.r, spread = Math.max(front, 0.32);
  const k = Math.min(1, Math.max(0, (front - 0.2) / 0.35));
  const exo = Math.max(rx * F.gap * spread, er * (0.25 + 0.9 * k));
  const eyes = [-1, 1].map((s) => { const far = s * side > 0.05; return { s, far, w: far ? k : 1, x: fx + s * (exo + (far ? er * (1 - k) * 0.5 : 0)) }; });
  return { fx, ey, er, spread, eyes, my: ey + ry * 0.17 };
}

// The eyes and mouth in screen space, for a pose that has to find them (a hand over an eye).
function facePoints(c, m, H, pose) {
  const { side, front } = turn(pose), { cx, cy, tilt } = frame(c, m, H), L = faceLayout(c, H, side, front);
  const at = (lx, ly) => [cx + lx * Math.cos(tilt) - ly * Math.sin(tilt), cy + lx * Math.sin(tilt) + ly * Math.cos(tilt)];
  return { eyeL: at(L.eyes[0].x, L.ey), eyeR: at(L.eyes[1].x, L.ey), mouth: at(L.fx, L.my), body: { cx, cy, rx: halfWidth(c, H, side), ry: c.ry * H, tilt } };
}

function drawShape(g, c, m, { H, pose, mood = 'smile', shadow = true, ground }) {
  const { yaw, side, front } = turn(pose), { cx, cy, tilt } = frame(c, m, H);
  const ow = H * 0.0095, lw = H * 0.072 * (c.slim || 1), rx = halfWidth(c, H, side), ry = c.ry * H;
  g.save(); g.lineCap = g.lineJoin = 'round';
  const tube = (pts, w, fill) => { for (const [col, ww] of [[INK, w + 2 * ow], [fill, w]]) { g.strokeStyle = col; g.lineWidth = ww; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) g.lineTo(p[0], p[1]); g.stroke(); } };
  const disc = (px, py, r, fill, line = true) => { g.beginPath(); g.arc(px, py, r, 0, 7); g.fillStyle = fill; g.fill(); if (line) { g.lineWidth = ow; g.strokeStyle = INK; g.stroke(); } };
  const ell = (px, py, a, b, fill, rot = 0, line = true) => { g.beginPath(); g.ellipse(px, py, a, b, rot, 0, 7); g.fillStyle = fill; g.fill(); if (line) { g.lineWidth = ow; g.strokeStyle = INK; g.stroke(); } };
  if (shadow && ground != null) { g.fillStyle = 'rgba(150,140,200,0.16)'; g.beginPath(); g.ellipse((m.footR[0] + m.footL[0]) / 2, ground + H * 0.012, rx * 0.8, H * 0.03, 0, 0, 7); g.fill(); }
  // An arm: a tube from the edge of the shape through the elbow to the hand, then a mitten with three finger bumps.
  const sh = (s) => [m.neck[0] + s * front * (c.bones.shoulderW - 0.035) * H, m.neck[1] + H * 0.03];
  const arm = (s, el, hand) => {
    tube([sh(s), el, hand], lw, c.body);
    const dx = hand[0] - el[0], dy = hand[1] - el[1], dl = Math.hypot(dx, dy) || 1, nx = dx / dl, ny = dy / dl;
    for (const k of [-0.95, 0, 0.95]) disc(hand[0] + (nx * Math.cos(k) - ny * Math.sin(k)) * H * 0.042, hand[1] + (ny * Math.cos(k) + nx * Math.sin(k)) * H * 0.042, H * 0.021, c.body);
    disc(hand[0], hand[1], H * 0.043, c.body); disc(hand[0] - nx * H * 0.03, hand[1] - ny * H * 0.03, lw * 0.5, c.body, false);
  };
  // Order: once the shape is turned, the arm on its far side goes under it, so only what reaches past the outline shows;
  // legs under it always, far leg first; every other arm over it.
  const arms = [[1, m.elbowR, m.handR], [-1, m.elbowL, m.handL]], under = ([s]) => Math.abs(side) > 0.25 && s * side > 0;
  for (const a of arms) if (under(a)) arm(...a);
  for (const [s, foot] of [[1, m.footR], [-1, m.footL]].sort((a, b) => a[1][2] - b[1][2])) {
    tube([[m.hip[0] + s * front * c.bones.hipW * H, m.hip[1] - H * 0.02], foot], H * 0.1 * (c.slim || 1), c.body);
    ell(foot[0] + side * H * 0.03, foot[1] - H * 0.012, H * (0.07 + 0.015 * Math.abs(side)), H * 0.048, c.shoe || c.body);
    if (!c.shoe) disc(foot[0], foot[1] - H * 0.045, H * 0.05, c.body, false);
  }
  const shape = (inset = 0) => c.path(g, rx - inset, ry - inset, side * side);
  g.save(); g.translate(cx, cy); g.rotate(tilt);
  const L = faceLayout(c, H, side, front), { fx, ey, er, spread } = L, F = c.face, d = { g, c, H, rx, ry, ow, fx, yaw, side, front, spread, disc, ell };
  c.behind?.(d);
  shape(); g.fillStyle = c.body; g.fill(); g.lineWidth = ow; g.strokeStyle = INK; g.stroke();
  if (c.inside) { g.save(); shape(ow / 2); g.clip(); c.inside(d); g.restore(); }
  g.save(); shape(ow / 2); g.clip();
  for (const { s, far, w, x: ex } of L.eyes) {
    if ((mood === 'shy' || F.blush) && !(far && w < 0.6)) { g.beginPath(); g.ellipse(ex + s * rx * 0.24 * (far ? w : 1), ey + ry * 0.22, rx * 0.11, ry * 0.065, 0, 0, 7); g.fillStyle = mood === 'shy' ? 'rgba(245,120,150,0.55)' : 'rgba(245,150,170,0.3)'; g.fill(); }
    if (w < 0.15) continue;   // the far eye, turned out of sight
    const path = (f) => { g.save(); g.translate(ex, ey); g.scale(w, 1); g.beginPath(); f(); g.restore(); };   // narrowed, its line kept whole
    g.strokeStyle = INK; g.lineWidth = ow * 1.15;
    if (mood === 'shy') { path(() => { g.moveTo(-s * er * 1.1, -er * 0.8); g.lineTo(s * er * 0.7, 0); g.lineTo(-s * er * 1.1, er * 0.8); }); g.stroke(); }
    else if (mood === 'happy') { path(() => g.arc(0, er * 0.5, er, Math.PI * 1.12, Math.PI * 1.88)); g.stroke(); }
    else {
      path(() => g.ellipse(0, 0, er * (F.squash || 1), er, 0, 0, 7)); g.fillStyle = INK; g.fill();
      if (F.shine) { g.fillStyle = '#fff'; path(() => g.arc(-er * 0.25, -er * 0.38, er * 0.32, 0, 7)); g.fill(); path(() => g.arc(er * 0.3, er * 0.35, er * 0.16, 0, 7)); g.fill(); }
      if (F.lashes) { g.lineWidth = ow * 0.8; for (const q of [0.1, 0.45]) { path(() => { g.moveTo(s * er * 0.8, -er * q * 2); g.lineTo(s * er * 1.5, -er * (q * 2 + 0.5)); }); g.stroke(); } }
    }
  }
  g.strokeStyle = INK; g.lineWidth = ow * 1.1; const my = L.my;
  if (mood === 'oh') { g.beginPath(); g.ellipse(fx, my + er * 0.3, er * 0.45, er * 0.6, 0, 0, 7); g.stroke(); }
  else { g.beginPath(); g.arc(fx, my - er * 0.5, er * 1.25, Math.PI * 0.18, Math.PI * 0.82); g.stroke(); }
  c.chest?.(d);
  g.restore();
  c.top?.(d);
  g.restore();
  for (const a of arms) if (!under(a)) arm(...a);
  g.restore();
  return { body: { cx, cy, rx, ry, tilt } };
}
