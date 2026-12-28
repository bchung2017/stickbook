import { GY } from '../src/play.js';
import { fig } from '../src/kit.js';
import { laugh, rests } from '../src/gestures.js';

const H = 420, X = 560, ON = { R: 'belly', L: 'waist' };

export default {
  name: 'laugh',
  description: 'Laughing at someone: head thrown back and shaking, trunk arched away, one hand on the belly and the other on the hip, bouncing on the knees. Comes in bursts.',
  status: 'unreviewed', source: 'new: src/gestures.js laugh()', film: { x: X, H }, faces: 'right', actors: 1, duration: 2.4, loop: true,
  reference: { query: 'man laughing head thrown back standing full body side view', from: 'references/laugh/brave_page.png (image search grid, 2026-12-28)',
    shows: ['the head goes right back, face to the sky, the throat exposed', 'the trunk arches back from the hips and the shoulders ride up', 'the hands come to the chest or belly in the full-body pictures'] },
  props: [], params: {}, window: [360, 400], contactFrom: 0, contactTo: 2.4,
  draw(g, t, { looks }) {
    const pose = laugh(t), j = fig(g, X, GY, H, pose, looks[0]);
    return { ...j, miss: Math.max(0, ...rests(pose, ON).filter((x) => x !== null)) };
  },
};
