import { GY } from '../src/play.js';
import { fig } from '../src/kit.js';
import { waitFor, waitGap } from '../src/gestures.js';

const H = 420, X = 560;

export default {
  name: 'wait_patiently',
  description: "Waiting his turn: upright, weight even, the hands clasped low in front, a slow breath, a small nod now and then, the weight moved from one foot to the other every few seconds.",
  status: 'unreviewed', source: 'new: src/gestures.js waitFor()', film: { x: X, H }, faces: 'right', actors: 1, duration: 5.6, loop: true,
  reference: { query: "man waiting patiently standing hands clasped in front full body side view", from: 'references/wait_patiently/brave_page.png (image search grid, 2026-12-28)',
    shows: ["the hands are clasped low in front of the body, at or just below the belt, the arms hanging nearly straight", "the body is upright, shoulders down, head level; feet together or a little apart, weight even", "seen from the side both hands sit in front of the hips and the elbows stay by the ribs"] },
  props: [], params: {}, window: [340, 460], contactFrom: 0, contactTo: 5.6,
  draw(g, t, { looks }) {
    const pose = waitFor(t), j = fig(g, X, GY, H, pose, looks[0]);
    return { ...j, miss: waitGap(t) };
  },
};
