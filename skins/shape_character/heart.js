// Heart: a pale pink heart whose body is also her head. Slim, with two soft lobes, a shallow notch and a soft tip (not a
// sharp one, and not a round bottom: the operator turned both down), pink hair swept to one side over the lobes, a short
// bunch at the side, a flower, large close-set eyes with highlights and lashes, blush, pink shoes. She stands 0.94 as
// tall as Hat.
import { INK, SHORT, shapeCharacter } from './kit.js';

const C = { body: '#fcdde3', hair: '#f8bccb', strand: '#ee9cb2', shoe: '#f59db2', petal: '#fde3ea', pollen: '#f8dd8a' };

export default shapeCharacter({
  name: 'heart', title: 'Heart', pair: 'hat',
  description: 'A slim pale pink heart whose body is also her head: side-swept pink hair, a side bunch, a flower, large eyes with lashes, blush, pink shoes.',
  source: "the operator's drawing of the pair, references/skins/hat_and_heart/models.jpg; the heart shape at the operator's ask",
  bones: { ...SHORT, torso: 0.27, shoulderW: 0.265, hipW: 0.055 }, height: 0.94,
  rx: 0.305, ry: 0.375, slim: 0.82, body: C.body, shoe: C.shoe, colors: C,
  face: { y: 0.16, gap: 0.2, r: 0.034, squash: 0.9, shine: true, lashes: true, blush: true },
  path(g, a, b) {
    g.beginPath(); g.moveTo(0, -0.66 * b);
    g.bezierCurveTo(-0.22 * a, -1.1 * b, -1.06 * a, -1.08 * b, -1.0 * a, -0.2 * b); g.bezierCurveTo(-0.93 * a, 0.4 * b, -0.34 * a, 0.86 * b, -0.07 * a, 0.975 * b);
    g.quadraticCurveTo(0, 1.005 * b, 0.07 * a, 0.975 * b);
    g.bezierCurveTo(0.34 * a, 0.86 * b, 0.93 * a, 0.4 * b, 1.0 * a, -0.2 * b); g.bezierCurveTo(1.06 * a, -1.08 * b, 0.22 * a, -1.1 * b, 0, -0.66 * b);
    g.closePath();
  },
  behind({ g, rx, ry, ow, side, front }) {   // the bunch, behind the shape on the side away from where she looks
    const tx = rx * 0.86 * front - side * rx * 0.7;
    g.beginPath(); g.moveTo(tx * 0.7, -ry * 0.5); g.bezierCurveTo(tx * 1.42, -ry * 0.45, tx * 1.5, ry * 0.2, tx * 1.28, ry * 0.5); g.bezierCurveTo(tx * 1.12, ry * 0.42, tx * 1.1, ry * 0.1, tx * 0.6, 0); g.closePath();
    g.fillStyle = C.hair; g.fill(); g.lineWidth = ow; g.strokeStyle = INK; g.stroke();
  },
  inside({ g, rx, ry, ow, fx, front }) {   // the fringe: over both lobes, parted off-centre
    const px = fx * 0.6 - rx * 0.18 * front;
    g.beginPath(); g.moveTo(-rx * 1.3, -ry * 1.3); g.lineTo(rx * 1.3, -ry * 1.3); g.lineTo(rx * 1.3, -ry * 0.02);
    g.bezierCurveTo(rx * 0.7, -ry * 0.05, px + rx * 0.35, -ry * 0.2, px, -ry * 0.5); g.bezierCurveTo(px - rx * 0.1, -ry * 0.22, -rx * 0.6, -ry * 0.1, -rx * 1.3, -ry * 0.12); g.closePath();
    g.fillStyle = C.hair; g.fill(); g.lineWidth = ow; g.strokeStyle = INK; g.stroke();
    g.lineWidth = ow * 0.6; g.strokeStyle = C.strand;
    g.beginPath(); g.moveTo(px + rx * 0.12, -ry * 0.62); g.quadraticCurveTo(rx * 0.55, -ry * 0.5, rx * 0.85, -ry * 0.22); g.stroke();
    g.beginPath(); g.moveTo(px - rx * 0.1, -ry * 0.6); g.quadraticCurveTo(-rx * 0.5, -ry * 0.5, -rx * 0.8, -ry * 0.3); g.stroke();
  },
  top({ rx, ry, side, front, disc }) {   // the flower
    const bx = rx * 0.78 * front - side * rx * 0.35, by = -ry * 0.42, pr = rx * 0.09;
    for (let i = 0; i < 5; i++) disc(bx + Math.cos(i * 1.257) * pr, by + Math.sin(i * 1.257) * pr, pr * 0.78, C.petal);
    disc(bx, by, pr * 0.5, C.pollen);
  },
});
