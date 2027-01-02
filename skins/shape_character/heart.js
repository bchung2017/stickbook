// Heart: a pale pink heart whose body is also her head. Slim, with two soft lobes, a shallow notch and a soft tip (not a
// sharp one, and not a round bottom: the operator turned both down), pink hair swept to one side over the lobes, a short
// bunch at the side, a flower, large close-set eyes with highlights and lashes, blush, pink shoes. She stands 0.94 as
// tall as Hat.
import { INK, SHORT, shapeCharacter } from './kit.js';

const C = { body: '#fcdde3', hair: '#f8bccb', strand: '#ee9cb2', shoe: '#f59db2', petal: '#fde3ea', pollen: '#f8dd8a' };

// The bunch hangs from her right side, towards the back (120 degrees round from the front). Facing us it shows past the
// outline; turned so that side is away, it is behind the shape and all but out of sight; turned the other way it comes
// forward as a shorter, slimmer lock over the back half of the shape, clear of the face. `near`: draw it only if it is in
// front of the shape (or only if it is behind).
function bunch({ g, rx, ry, ow, side, yaw }, near) {
  const th = yaw + 120 * Math.PI / 180;
  if ((Math.cos(th) > 0.3) !== near) return;
  const ax = rx * 0.993 * Math.sin(th), w = rx * (near ? 0.5 : 0.86), o = near ? (side > 0 ? -1 : 1) : (Math.sin(th) < 0 ? -1 : 1), X = (k) => ax + o * w * k;
  const top = -ry * (near ? 0.44 : 0.5), len = ry * (near ? 0.78 : 1), Y = (k) => top + len * k;
  g.beginPath(); g.moveTo(X(-0.3), Y(0)); g.bezierCurveTo(X(0.42), Y(0.05), X(0.5), Y(0.7), X(0.28), Y(1)); g.bezierCurveTo(X(0.12), Y(0.92), X(0.1), Y(0.6), X(-0.4), Y(0.5)); g.closePath();
  g.fillStyle = C.hair; g.fill(); g.lineWidth = ow; g.strokeStyle = INK; g.stroke();
}

export default shapeCharacter({
  name: 'heart', title: 'Heart', pair: 'hat',
  description: 'A slim pale pink heart whose body is also her head: side-swept pink hair, a side bunch, a flower, large eyes with lashes, blush, pink shoes.',
  source: "the operator's drawing of the pair, references/skins/hat_and_heart/models.jpg; the heart shape at the operator's ask",
  // Her face is low on the heart, so her shoulders are too: the arms join the shape under the mouth, not beside the eyes.
  bones: { ...SHORT, torso: 0.18, shoulderW: 0.225, hipW: 0.055 }, height: 0.94,
  rx: 0.305, ry: 0.375, slim: 0.82, body: C.body, shoe: C.shoe, colors: C,
  face: { y: 0.04, gap: 0.2, r: 0.034, squash: 0.9, shine: true, lashes: true, blush: true },
  // From the front, a heart. From the side a heart has no notch: its two lobes line up into one dome, and it is thinner
  // than it is wide, so the outline is a teardrop (operator, 2027-01-02). In between, the notch fills in as she turns.
  depth: 0.72,
  path(g, a, b, t = 0) {
    const m = (p, q) => p + (q - p) * t, ny = m(-0.66, -0.985) * b, x1 = m(0.22, 0.55) * a, y1 = m(-1.1, -1.0) * b, x2 = m(1.06, 1.0) * a, y2 = m(-1.08, -0.72) * b;
    g.beginPath(); g.moveTo(0, ny);
    g.bezierCurveTo(-x1, y1, -x2, y2, -1.0 * a, -0.2 * b); g.bezierCurveTo(-0.93 * a, 0.4 * b, -0.34 * a, 0.86 * b, -0.07 * a, 0.975 * b);
    g.quadraticCurveTo(0, 1.005 * b, 0.07 * a, 0.975 * b);
    g.bezierCurveTo(0.34 * a, 0.86 * b, 0.93 * a, 0.4 * b, 1.0 * a, -0.2 * b); g.bezierCurveTo(x2, y2, x1, y1, 0, ny);
    g.closePath();
  },
  behind(d) { bunch(d, false); },
  inside({ g, rx, ry, ow, fx, side, front }) {   // the fringe: over both lobes, parted off-centre; lower at the back of the head once she turns
    const px = fx * 0.6 - rx * 0.18 * front, dl = Math.max(0, side) * ry * 0.45, dr = Math.max(0, -side) * ry * 0.45;
    g.beginPath(); g.moveTo(-rx * 1.3, -ry * 1.3); g.lineTo(rx * 1.3, -ry * 1.3); g.lineTo(rx * 1.3, -ry * 0.02 + dr);
    g.bezierCurveTo(rx * 0.7, -ry * 0.05 + dr, px + rx * 0.35, -ry * 0.2, px, -ry * 0.5); g.bezierCurveTo(px - rx * 0.1, -ry * 0.22, -rx * 0.6, -ry * 0.1 + dl, -rx * 1.3, -ry * 0.12 + dl); g.closePath();
    g.fillStyle = C.hair; g.fill(); g.lineWidth = ow; g.strokeStyle = INK; g.stroke();
    g.lineWidth = ow * 0.6; g.strokeStyle = C.strand;
    g.beginPath(); g.moveTo(px + rx * 0.12, -ry * 0.62); g.quadraticCurveTo(rx * 0.55, -ry * 0.5, rx * 0.85, -ry * 0.22); g.stroke();
    g.beginPath(); g.moveTo(px - rx * 0.1, -ry * 0.6); g.quadraticCurveTo(-rx * 0.5, -ry * 0.5, -rx * 0.8, -ry * 0.3); g.stroke();
  },
  top(d) {   // the bunch when it is on the side towards us, then the flower on her right lobe, out of sight once that side turns away
    bunch(d, true);
    const { rx, ry, yaw, disc } = d, th = yaw + 50 * Math.PI / 180;
    if (Math.cos(th) < 0.15) return;
    const bx = rx * 1.018 * Math.sin(th), by = -ry * 0.42, pr = rx * 0.09;
    for (let i = 0; i < 5; i++) disc(bx + Math.cos(i * 1.257) * pr, by + Math.sin(i * 1.257) * pr, pr * 0.78, C.petal);
    disc(bx, by, pr * 0.5, C.pollen);
  },
});
