import { GY } from '../src/play.js';
import { crouch, fig } from '../src/kit.js';

export default {
  name: 'crouch',
  description: 'Held pose: feet apart, knees bent, bent over work. The body every tool action stands in.',
  status: 'unreviewed', source: 'rouse_2d.js: crouch()', film: { x: 560, H: 420 }, faces: 'right', actors: 1, duration: 0, loop: false,
  props: [], window: [360, 420], params: { lean: 'forward lean in degrees (default 30)', hip: 'hip height in body heights (default 0.36)', curl: 'rounding of the back (default 10)' },
  draw(g, t, { looks, lean = 30, hip = 0.36, curl = 10 }) { return fig(g, 560, GY, 420, crouch(lean, hip, curl), looks[0]); },
};
