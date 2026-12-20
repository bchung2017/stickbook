import { GY } from '../src/play.js';
import { smooth, lerp, LIE, RUN, run, walk, steps, face, reach, fig } from '../src/kit.js';

export default {
  name: 'drag_person',
  description: 'Two men run in from the right, take a prone man by the hands and drag him off to the right, walking backwards. They arrive by 1.3 s and pull from 1.6 s at 90 px/s.',
  status: 'unreviewed', source: 'rouse_2d.js: drag', film: { x: 190, H: 420 }, faces: 'right', actors: 3, duration: 0, loop: false, travels: 90,
  props: [], window: [-80, 1300], samples: [0.3, 0.8, 1.3, 1.7, 2.2, 3.0, 4.0, 5.0],
  params: {}, looks: ['the one dragged', 'far rescuer', 'near rescuer'],
  draw(g, u, { looks }) {
    const H = 420, pull = Math.max(0, u - 1.6) * 90;
    const rp = { ...LIE, yaw: 90, armR: [172, 8, 0], armL: [168, 8, 0], legR: [2, 6, 8], legL: [-4, 6, 16] };
    const rot = 86 - 14 * smooth((u - 1.6) / 0.6), hip = [190 + pull, GY - 0.07 * H - 30 * smooth((u - 1.6) / 0.6)];
    const R = fig(g, 0, 0, H, rp, looks[0], { hipAt: hip, rot, measure: true });
    for (const [k, who, H2, dx, ph] of [[1, looks[1], 400, 70, 0.3], [0, looks[2], 420, 20, 0]]) {
      const arrive = smooth(u / 1.3), x = lerp(1300, R.handR[0] + 100 + dx, arrive);
      let p = arrive < 1 ? face(run(steps(1300 - x, H2, RUN) + ph), -1) : face(walk(-steps(pull, H2, 0.4) + ph, -16, 0.4), -1);
      if (u > 1.2) { p = reach(p, 'R', R.handR, x, GY, H2); p = reach(p, 'L', R.handL, x, GY, H2); }
      if (k === 0) fig(g, 0, 0, H, rp, looks[0], { hipAt: hip, rot });
      fig(g, x, GY, H2, p, who);
    }
    return { hip, hands: R.handR };
  },
};
