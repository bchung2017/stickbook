import { GY } from '../src/play.js';
import { smooth, lerp, STAND, SIT, reach, fig, rect, seg, table, chair } from '../src/kit.js';

export default {
  name: 'hand_over',
  description: 'A seated man signs a paper, slides it across the table, and a standing man picks it up. The only hand-over in the film.',
  status: 'unreviewed', source: 'rouse_2d.js: father', film: { x: 250, H: 390 }, faces: 'right', actors: 2, duration: 4.6, loop: false,
  props: ['table', 'chair', 'paper', 'pen'], window: [60, 960], samples: [0.5, 1.5, 2.5, 3.0, 3.5, 3.9, 4.2, 4.6],
  params: {},
  draw(g, u, { looks }) {
    table(g, 520, 920, 480);
    const H = 390, hip = [250, GY - 0.27 * H];
    chair(g, 250, GY, 1);
    const slide = smooth((u - 2.6) / 0.8), take = smooth((u - 3.8) / 0.6);
    const paper = [lerp(430, 640, slide), lerp(906, 820, take)];
    let p = { ...SIT, lean: 20 };
    if (u < 2.4) p = reach(p, 'R', [paper[0] + 40 * Math.sin(u * 3), 900], 0, 0, H, { hipAt: hip });
    else if (u < 3.6) p = reach(p, 'R', [paper[0] - 30, paper[1] - 4], 0, 0, H, { hipAt: hip });
    const j = fig(g, 0, 0, H, p, looks[0], { hipAt: hip });
    if (u < 2.4) seg(g, '#1a1414', 4, j.handR, [j.handR[0] + 12, j.handR[1] - 26]);
    let q = { ...STAND, yaw: -90, lean: 6 };
    if (u > 3.4) q = reach(q, 'R', [paper[0] + 50, paper[1] + 2], 860, GY, 420);
    const k = fig(g, 860, GY, 420, q, looks[1]);
    rect(g, '#f0e8d4', paper[0] - 60, paper[1] - 6, 120, 10);
    return { giverHand: j.handR, takerHand: k.handR, object: paper };
  },
};
