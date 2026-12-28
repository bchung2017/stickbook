import { GY } from '../src/play.js';
import { fig } from '../src/kit.js';
import { enthuse } from '../src/gestures.js';

const H = 420, X = 560;

export default {
  name: 'enthuse',
  description: "Explaining something he loves: chest open, head up, both arms opened wide with the palms up, gathered in and opened again, the knees dipping on each opening. No two openings are the same size.",
  status: 'unreviewed', source: 'new: src/gestures.js enthuse()', film: { x: X, H }, faces: 'right', actors: 1, duration: 3.4, loop: true,
  reference: { query: "man explaining excitedly both hands open raised standing full body side view", from: 'references/enthuse/brave_page.png (image search grid, 2026-12-28)',
    shows: ["both arms are opened away from the body, elbows clear of the ribs, forearms out and up, palms open and turned up", "the hands sit between waist and shoulder height, wider than the shoulders at the widest", "the chest is lifted and the head up; feet apart, weight even or forward"] },
  props: [], params: {}, window: [340, 460],
  draw(g, t, { looks }) {
    const pose = enthuse(t), j = fig(g, X, GY, H, pose, looks[0]);
    return { ...j };
  },
};
