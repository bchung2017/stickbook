import { GY } from '../src/play.js';
import { walk, steps, reach, fig, rollBarrel } from '../src/kit.js';

export default {
  name: 'roll_barrel',
  description: 'Walking bent forward, both hands on a barrel on its side, rolling it along the ground at 260 px/s. The film\'s push.',
  status: 'unreviewed', source: 'rouse_2d.js: celebrate', film: { x: 0, H: 420 }, faces: 'right', actors: 1, duration: 0, loop: true, travels: 260,
  props: ['barrel'], window: [-200, 1300], samples: [0, 0.4, 0.8, 1.2, 1.6, 2.0, 2.4, 2.8], params: {},
  draw(g, tt, { looks }) {
    const H = 420, x = tt * 260, bx = x + 0.42 * H, r = 0.12 * H;
    rollBarrel(g, bx, GY + 6, r, tt * 260 / r);
    let p = { ...walk(steps(tt * 260, H), 34), armR: [80, 8, 10], armL: [74, 8, 10] };
    p = reach(p, 'R', [bx - r * 0.5, GY - r * 1.7], x, GY, H); p = reach(p, 'L', [bx - r * 0.7, GY - r * 1.4], x, GY, H);
    return { ...fig(g, x, GY, H, p, looks[0]), barrel: [bx, GY + 6 - r] };
  },
};
