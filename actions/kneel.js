import { GY } from '../src/play.js';
import { STAND, fig } from '../src/kit.js';

export const KNEEL = { ...STAND, lean: 30, legR: [70, 6, 120], legL: [10, 6, 80], armR: [60, 10, 20], armL: [40, 10, 30] };

export default {
  name: 'kneel',
  description: 'Held pose: down on one knee, leaning forward, hands out. In the film it is only passed through while getting up.',
  status: 'unreviewed', source: 'rouse_2d.js: falls (the pose between lying and running)', film: { x: 560, H: 420 }, faces: 'right', actors: 1, duration: 0, loop: false,
  issues: ['Reads as a lunge, not a kneel: the film never holds this pose, it only passes through it at an angle.'],
  props: [], window: [360, 420], params: {},
  draw(g, t, { looks }) { return fig(g, 560, GY, 420, KNEEL, looks[0]); },
};
