import { GY } from '../src/play.js';
import { fig } from '../src/kit.js';
import { waveOff, rests } from '../src/gestures.js';

const H = 420, X = 560, ON = { L: 'waist' };

export default {
  name: 'wave_off',
  description: 'Waving someone off: weight back, chin up, the far hand on the hip, the near hand drawn up by its shoulder and flicked out at him from the elbow, twice, then let fall back. One pair of flicks every 1.1 s.',
  status: 'unreviewed', source: 'new: src/gestures.js waveOff()', film: { x: X, H }, faces: 'right', actors: 1, duration: 1.1, loop: true,
  reference: { query: 'man dismissive hand wave gesture shooing away standing side view', from: 'references/wave_off/brave_page.png (image search grid, 2026-12-28)',
    shows: ['one arm out towards the other person at about shoulder height, the hand open and turned back at the wrist', 'the head and trunk drawn back and away from that hand, chin lifted', 'the other hand idle at the body; in the haughty examples the mouth is shut and the eyes half closed'] },
  props: [], params: {}, window: [340, 480], contactFrom: 0, contactTo: 1.1,
  draw(g, t, { looks }) {
    const pose = waveOff(t), j = fig(g, X, GY, H, pose, looks[0]);
    return { ...j, miss: Math.max(0, ...rests(pose, ON).filter((x) => x !== null)) };
  },
};
