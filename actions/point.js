import { GY } from '../src/play.js';
import { STAND, talk, fig } from '../src/kit.js';

export default {
  name: 'point',
  description: 'Standing, talking, one arm held straight out at something in front. Faces left in the film.',
  status: 'unreviewed', source: 'rouse_2d.js: worried (first 2.4 s)', film: { x: 560, H: 410 }, faces: 'left', actors: 1, duration: 2.4, loop: true,
  props: [], window: [360, 420], params: {},
  draw(g, t, { looks }) {
    const a = { ...talk(t, 1, { ...STAND, yaw: -80 }, 0.8), armR: [100, 10, 10] };
    return fig(g, 560, GY, 410, a, looks[0]);
  },
};
