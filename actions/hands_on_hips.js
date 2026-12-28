import { GY } from '../src/play.js';
import { fig } from '../src/kit.js';
import { akimbo, rests } from '../src/gestures.js';

const H = 420, X = 560, ON = { R: 'waist', L: 'waist' };

export default {
  name: 'hands_on_hips',
  description: 'Standing with both hands on the hips, elbows out, chest out and chin up, rocking a little on the heels. Three-quarters to the viewer.',
  status: 'unreviewed', source: 'new: src/gestures.js akimbo()', film: { x: X, H }, faces: 'right', actors: 1, duration: 4, loop: true,
  reference: { query: 'man standing hands on hips arms akimbo full body side view', from: 'references/hands_on_hips/brave_page.png (image search grid, 2026-12-28)',
    shows: ['both hands on the hip bones at the waist, thumbs back, the elbows pointing straight out to the sides', 'feet about shoulder width apart, the weight even', 'chest lifted and the trunk upright or a little back; seen from the side the elbow sits behind the back'] },
  props: [], params: {}, window: [360, 400], contactFrom: 0, contactTo: 4,
  draw(g, t, { looks }) {
    const pose = akimbo(t), j = fig(g, X, GY, H, pose, looks[0]);
    return { ...j, miss: Math.max(0, ...rests(pose, ON).filter((x) => x !== null)) };
  },
};
