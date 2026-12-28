import { GY } from '../src/play.js';
import { fig } from '../src/kit.js';
import { countOff, countOffGap } from '../src/gestures.js';

const H = 420, X = 560;

export default {
  name: 'count_off',
  description: "Counting his points off: one hand held flat in front of the chest, the other coming down on it once for each point, three points, eyes on the hands; then he looks up, hands still, before the next three.",
  status: 'unreviewed', source: 'new: src/gestures.js countOff()', film: { x: X, H }, faces: 'right', actors: 1, duration: 2.6, loop: true,
  reference: { query: "man counting on fingers listing points while explaining standing side view", from: 'references/count_off/brave_page.png (image search grid, 2026-12-28)',
    shows: ["both hands are up in front of the chest, elbows bent near a right angle and close to the body", "one hand is held still, fingers spread or palm up, and the index finger of the other touches its fingers one at a time", "the eyes go down to the hands while counting and up, to the listener or in thought, between counts"] },
  props: [], params: {}, window: [340, 460], contactFrom: 0, contactTo: 2.6,
  draw(g, t, { looks }) {
    const pose = countOff(t), j = fig(g, X, GY, H, pose, looks[0]);
    return { ...j, miss: countOffGap(t) };
  },
};
