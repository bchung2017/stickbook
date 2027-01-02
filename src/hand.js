// Hands, at the two sizes they are ever seen.
//
//   closeHand(g, kind, o)    a hand filling the frame, in outline, on the end of a sleeve: 'point', 'fist', 'flat' or 'grip'
//   bodyHand(g, kind, ...)   the same hand on a whole figure, where it is a few pixels: 'round' (what every figure has unless
//                            its pose says otherwise), 'point' or 'flat'. stick() calls it; a pose asks for one with
//                            handR: 'point' or handL: 'flat'
//
// The close-up follows the one the operator approved (2027-01-02, the braille short): a shaped fist, a short index finger at
// its side and never in the middle, the thumb tucked under. Pictures looked at: references/hands, references/hands_grip.
const LINE = '#0c0714';
const ch = (hex, i) => parseInt(hex.slice(i, i + 2), 16), tint = (hex, k) => '#' + [1, 3, 5].map((i) => Math.round(Math.min(255, ch(hex, i) * k)).toString(16).padStart(2, '0')).join('');
const warm = (hex) => '#' + [[1, 0.84], [3, 0.74], [5, 0.67]].map(([i, k]) => Math.round(ch(hex, i) * k).toString(16).padStart(2, '0')).join('');   // a crease in skin
const box = (g, c, x, y, w, h, r) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
const disc = (g, c, x, y, r) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const oval = (g, c, x, y, rx, ry, a = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, 7); g.fill(); };
const crease = (g, c, a, b, w = 6) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); };

// o: { x, y } where it touches: the fingertip ('point'), the middle of the knuckles ('fist'), the longest fingertip ('flat'), the
// middle of the fingers on the edge ('grip': the edge runs across there and the hand comes up from behind it); s: scale (at 1
// the fist is 232 px across); rot: turned, radians; flip: the other hand; press: px the pointing finger gives when it is pushed;
// skin, sleeve: colours; part: 'grip' is in two, 'back' to draw before the thing held and 'front' after it.
export function closeHand(g, kind, { x, y, s = 1, rot = 0, flip = false, press = 0, skin = '#efc39c', sleeve = '#3f9a4f', line = LINE, part = 'both' } = {}) {
  const w = 7, cr = warm(skin), under = tint(skin, 0.93), nail = tint(skin, 1.1);
  const cuff = (cx, top) => { box(g, line, cx - 133, top, 266, 1600, 26); box(g, sleeve, cx - 126, top + 7, 252, 1600, 20); box(g, line, cx - 133, top, 266, 56, 20); box(g, tint(sleeve, 0.78), cx - 126, top + 7, 252, 42, 15); };
  const both = (f) => { f(w, line); f(0, skin); };   // the outline, then the shape in it
  const thumb = (cx, cy) => { oval(g, line, cx, cy, 35, 57, 0.3); oval(g, under, cx, cy, 28, 50, 0.3); };   // tucked under: only its side shows
  const knuckles = (o, c, list) => { for (const [kx, ky, r] of list) disc(g, c, kx, ky, r + o); };
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(flip ? -s : s, s);
  if (kind === 'point') {
    cuff(71, 268); thumb(-34, 204);
    both((o, c) => { box(g, c, -37 - o, press - o, 74 + 2 * o, 200, 37 + o); knuckles(o, c, [[62, 116, 31], [112, 122, 30], [158, 134, 27]]); box(g, c, -44 - o, 104 - o, 232 + 2 * o, 196 + 2 * o, 62 + o); });
    for (const [a, b] of [[36, 104], [87, 112], [136, 118]]) crease(g, cr, [a, b], [a + 2, b + 62]);
    box(g, nail, -19, 12 + press, 38, 42, 17);
  } else if (kind === 'fist') {
    g.translate(-71, -86); cuff(71, 268); thumb(-34, 204);
    both((o, c) => { knuckles(o, c, [[-4, 118, 33], [56, 112, 32], [110, 118, 31], [158, 132, 28]]); box(g, c, -44 - o, 104 - o, 232 + 2 * o, 196 + 2 * o, 62 + o); });
    for (const [a, b] of [[26, 108], [84, 108], [135, 116]]) crease(g, cr, [a, b], [a + 2, b + 62]);
  } else if (kind === 'flat') {   // laid on a thing, the fingers together
    g.translate(-58, 0); cuff(58, 330); thumb(-48, 250);
    const F = [[-42, 30, 54], [12, 0, 54], [66, 10, 52], [118, 46, 48]];
    both((o, c) => { for (const [fx, fy, fw] of F) box(g, c, fx - o, fy - o, fw + 2 * o, 220, fw / 2 + o); box(g, c, -44 - o, 150 - o, 212 + 2 * o, 212 + 2 * o, 58 + o); });
    for (const [a, b] of [[12, 62], [66, 48], [118, 80]]) crease(g, cr, [a, b], [a, 172]);
    for (const [fx, fy, fw] of F) box(g, nail, fx + fw / 2 - 13, fy + 11, 26, 28, 12);
  } else if (kind === 'grip') {   // by the edge: the hand behind it, four fingers over the front
    const F = [[-104, 66, 50], [-53, 80, 52], [0, 76, 52], [53, 58, 48]];
    if (part !== 'front') { g.save(); g.scale(1, -1); cuff(0, 150); both((o, c) => box(g, c, -112 - o, -30 - o, 224 + 2 * o, 220 + 2 * o, 60 + o)); g.restore(); }
    if (part !== 'back') {
      both((o, c) => { for (const [fx, len, fw] of F) box(g, c, fx - o, -26 - o, fw + 2 * o, len + 26 + 2 * o, fw / 2 + o); });
      for (const [fx, len, fw] of F) box(g, nail, fx + fw / 2 - 13, len - 36, 26, 28, 12);
    }
  } else throw new Error(`hand: no close-up "${kind}"`);
  g.restore();
}

// at: the hand's middle; from: the elbow, which gives the way the forearm runs; W: the figure's stroke; up: which side of the
// forearm the finger is on (1 or -1).
export function bodyHand(g, kind, at, from, W, skin, up = 1) {
  const r = W * 0.62, d = Math.hypot(at[0] - from[0], at[1] - from[1]) || 1, u = [(at[0] - from[0]) / d, (at[1] - from[1]) / d], n = [u[1] * up, -u[0] * up];
  if (kind === 'flat') { oval(g, skin, at[0] + u[0] * W * 0.14, at[1] + u[1] * W * 0.14, W * 0.84, W * 0.46, Math.atan2(u[1], u[0])); return; }
  disc(g, skin, at[0], at[1], r);
  if (kind === 'point') {   // one short blunt nub at the side of the fist, along the arm; but it never stands up out of the hand
    const rise = Math.max(u[1], -0.3), sx = Math.abs(u[0]) > 0.05 ? Math.sign(u[0]) : up, v = [sx * Math.sqrt(1 - rise * rise), rise], m = u[1] < -0.3 ? [0, -0.5] : n;
    const a = [at[0] + m[0] * W * 0.26, at[1] + m[1] * W * 0.26], b = [a[0] + v[0] * W * 0.84, a[1] + v[1] * W * 0.84];
    crease(g, skin, a, b, W * 0.46);
  } else if (kind && kind !== 'round') throw new Error(`hand: no hand "${kind}" on a figure`);
}
