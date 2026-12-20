import { GY } from '../src/play.js';
import { STAND, talk, fig } from '../src/kit.js';

export default {
  name: 'talk',
  description: 'Standing and talking: the hands come up and go down, the body shifts a little. Never repeats exactly.',
  status: 'unreviewed', source: 'rouse_2d.js: talk()', film: { x: 560, H: 420 }, faces: 'right', actors: 1, duration: 4, loop: true,
  props: [], window: [360, 420], params: { seed: 'varies one talker from another (default 0)', amount: 'how animated, 0 to 1 (default 1)' },
  draw(g, t, { looks, seed = 0, amount = 1 }) { return fig(g, 560, GY, 420, talk(t, seed, STAND, amount), looks[0]); },
};
