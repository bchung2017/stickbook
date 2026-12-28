import { GY } from '../src/play.js';
import { fig } from '../src/kit.js';
import { ponder, ponderGap } from '../src/gestures.js';

const H = 420, X = 560;

export default {
  name: 'ponder',
  description: "Wondering at something in front of him: one forearm across the body, the other elbow propped over it and the hand at the chin, head on one side, weight on the back leg. A finger taps the chin; every 3.4 s the hand comes away and up with a thought, and goes back.",
  status: 'unreviewed', source: 'new: src/gestures.js ponder()', film: { x: X, H }, faces: 'right', actors: 1, duration: 3.4, loop: true,
  reference: { query: "man thinking hand on chin arm across body standing full body side view", from: 'references/ponder/brave_page.png (image search grid, 2026-12-28)',
    shows: ["one forearm lies across the body at the waist and the other elbow rests on that hand or wrist", "the raised hand is at the chin or mouth, fist or finger and thumb, the head tilted a little to it", "the weight sits on one leg, the trunk upright or a little back; the eyes go up or away, not at the hands"] },
  props: [], params: {}, window: [340, 460], contactFrom: 0, contactTo: 3.4,
  draw(g, t, { looks }) {
    const pose = ponder(t), j = fig(g, X, GY, H, pose, looks[0]);
    return { ...j, miss: ponderGap(t) };
  },
};
