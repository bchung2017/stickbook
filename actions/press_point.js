import { GY } from '../src/play.js';
import { fig } from '../src/kit.js';
import { pressPoint, rests } from '../src/gestures.js';

const H = 420, X = 560, ON = {};

export default {
  name: 'press_point',
  description: 'Pressing a point on someone who is not listening: leaning in on the front foot, one hand held up, the other beating out each word close to the body; every 2.6 s he checks himself, straightens, and starts again.',
  status: 'unreviewed', source: 'new: src/gestures.js pressPoint()', film: { x: X, H }, faces: 'right', actors: 1, duration: 2.6, loop: true,
  reference: { query: 'man explaining urgently leaning forward gesturing with hand insisting argument standing side view', from: 'references/press_point/brave_page.png (image search grid, 2026-12-28)',
    shows: ['seen from the side the upper arm stays near the body and the forearm comes out at waist to chest height, the palm open and turned up', 'the weight is forward, on the front foot, the head ahead of the hips', 'the gestures are small and in front of the chest, not flung wide'] },
  props: [], params: {}, window: [340, 460], contactFrom: 0, contactTo: 2.6,
  draw(g, t, { looks }) {
    const pose = pressPoint(t), j = fig(g, X, GY, H, pose, looks[0]);
    return { ...j, miss: Math.max(0, ...rests(pose, ON).filter((x) => x !== null)) };
  },
};
