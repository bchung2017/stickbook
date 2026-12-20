import { smooth, lerp, mix, STAND, fig } from '../src/kit.js';
import { LIE_PRONE, hipOf, hipLie } from './fall.js';
import { KNEEL } from './kneel.js';

export default {
  name: 'get_up',
  description: 'From lying prone, up through one knee to the feet in 0.5 s. Starts 60 px ahead of the anchor (where fall ends) and ends on it.',
  status: 'unreviewed', source: 'rouse_2d.js: falls', film: { x: 560, H: 420 }, faces: 'right', actors: 1, duration: 0.5, loop: false, hold: 'to',
  props: [], window: [300, 720], params: { to: 'pose it ends in (default standing; the film goes straight into a run)' },
  draw(g, t, { looks, to = STAND }) {
    const H = 420, x0 = 560, k = smooth(t / 0.5);
    const pose = k < 0.5 ? mix(LIE_PRONE, KNEEL, k * 2) : mix(KNEEL, to, k * 2 - 1);
    return fig(g, 0, 0, H, pose, looks[0], { hipAt: [x0 + 60 * (1 - k), lerp(hipLie(H), hipOf(to, H), k)], rot: 86 * (1 - k) });
  },
};
