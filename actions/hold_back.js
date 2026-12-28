import { GY } from '../src/play.js';
import { fig } from '../src/kit.js';
import { holdBack, rests } from '../src/gestures.js';

const H = 420, X = 560, ON = {};

export default {
  name: 'hold_back',
  description: 'Holding it in: stood square and rigid, arms straight down a little away from the body, fists shut and shaking, chin down, one slow breath.',
  status: 'unreviewed', source: 'new: src/gestures.js holdBack()', film: { x: X, H }, faces: 'right', actors: 1, duration: 2.2, loop: true,
  reference: { query: 'man standing clenched fists at sides restraining anger full body side view', from: 'references/hold_back/brave_page.png (image search grid, 2026-12-28)',
    shows: ['the arms hang straight, held a little away from the body, the fists shut', 'the shoulders are set and slightly raised, the trunk rigid and a touch forward', 'the chin is down and the feet are planted a little apart'] },
  props: [], params: {}, window: [360, 400], contactFrom: 0, contactTo: 2.2,
  draw(g, t, { looks }) {
    const pose = holdBack(t), j = fig(g, X, GY, H, pose, looks[0]);
    return { ...j, miss: Math.max(0, ...rests(pose, ON).filter((x) => x !== null)) };
  },
};
