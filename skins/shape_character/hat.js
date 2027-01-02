// Hat: a pale blue egg whose body is also his head, a small blue hat with a pink band, a blue bow tie, dot eyes.
import { INK, shapeCharacter } from './kit.js';

const C = { body: '#cdeef0', hat: '#a9cdf2', band: '#f7b6c8', tie: '#a9cdf2', tieLine: '#4a78c9' };

export default shapeCharacter({
  name: 'hat', title: 'Hat', pair: 'heart',
  description: 'A pale blue egg whose body is also his head: small blue hat with a pink band, blue bow tie, dot eyes, stub limbs.',
  source: "the operator's drawing of the pair, references/skins/hat_and_heart/models.jpg",
  rx: 0.325, ry: 0.41, body: C.body, colors: C,
  face: { y: -0.1, gap: 0.21, r: 0.026 },
  path(g, a, b) { g.beginPath(); g.ellipse(0, 0, a, b, 0, 0, 7); },
  chest({ g, rx, ry, ow, fx, front, spread, ell }) {
    if (front <= 0.2) return;
    const ty = ry * 0.28;
    for (const s of [-1, 1]) {
      g.beginPath(); g.moveTo(fx * 0.6, ty); g.lineTo(fx * 0.6 + s * rx * 0.19 * spread, ty - ry * 0.085); g.lineTo(fx * 0.6 + s * rx * 0.19 * spread, ty + ry * 0.085); g.closePath();
      g.fillStyle = C.tie; g.fill(); g.lineWidth = ow; g.strokeStyle = C.tieLine; g.stroke();
    }
    ell(fx * 0.6, ty, rx * 0.045, ry * 0.045, C.tie);
  },
  top({ g, rx, ry, ow, fx, ell }) {
    g.save(); g.translate(-fx * 0.25, -ry * 0.93); g.rotate(-0.12); const hw = rx * 0.42;
    g.beginPath(); g.moveTo(-hw * 0.78, 0); g.lineTo(-hw * 0.7, -ry * 0.2); g.quadraticCurveTo(0, -ry * 0.27, hw * 0.7, -ry * 0.2); g.lineTo(hw * 0.78, 0); g.closePath();
    g.fillStyle = C.hat; g.fill(); g.lineWidth = ow; g.strokeStyle = INK; g.stroke();
    g.fillStyle = C.band; g.fillRect(-hw * 0.76, -ry * 0.075, hw * 1.52, ry * 0.05); ell(0, 0, hw * 1.25, ry * 0.045, C.hat);
    g.restore();
  },
});
