import { GY } from '../src/play.js';
import { fig } from '../src/kit.js';
import { examine } from '../src/gestures.js';

const H = 420, X = 560;

export default {
  name: 'examine',
  description: "Looking closely at a thing in the hand: it is brought up in front of the eyes, the head bows to it, the other hand comes up beside it and a finger runs along it; every 3.1 s he looks up from it and goes back in.",
  status: 'unreviewed', source: 'new: src/gestures.js examine()', film: { x: X, H }, faces: 'right', actors: 1, duration: 3.1, loop: true,
  reference: { query: "man examining small object held in his hands looking closely standing side view", from: 'references/examine/brave_page.png (image search grid, 2026-12-28)',
    shows: ["the thing is held up at eye level, a hand span in front of the face, not down at the waist", "the head goes forward and down to it and the shoulders close in around it", "the second hand comes up beside the first, holding a lens or touching the thing"] },
  props: [], params: {}, window: [340, 460],
  draw(g, t, { looks }) {
    const pose = examine(t), j = fig(g, X, GY, H, pose, looks[0]);
    return { ...j };
  },
};
