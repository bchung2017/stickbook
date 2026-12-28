import { GY } from '../src/play.js';
import { fig, face, talk, mix } from '../src/kit.js';
import { listen } from '../src/gestures.js';
import { volley, converse } from '../src/volley.js';

const H = 420, XA = 430, XB = 690;
// Who has the ball and until when: four turns of unequal length, the first already under way when the action starts.
const TURNS = volley([[0, 2.1], [1, 4.3], [0, 5.6], [1, 8]], { from: -0.8 });
const BASE = { yaw: 80, lean: 3, legR: [4, 8, 2], legL: [-3, 8, 2], armR: [6, 10, 14], armL: [-3, 10, 11] };
// Speaking: stickbook's talk(), from a stance with the forearms already up, so whoever has the ball is plainly the busy one.
const SPEAK = { ...BASE, lean: 6, armR: [22, 10, 62], armL: [10, 10, 40] };
const say = (seed) => (u, n) => talk(u * 1.5 + n * 1.7, seed, SPEAK);

export default {
  name: 'converse',
  description: 'Two people talking in turn. Whoever has the ball speaks with his hands; the other stands easy and listens, with a nod when a point lands, and answers only when the speaker has finished. Four turns in 8 s.',
  status: 'unreviewed', source: 'new: src/volley.js volley(), converse()', film: { x: 560, H }, faces: 'each other', actors: 2, duration: 8, loop: false,
  reference: { query: 'two men talking standing one speaking gesturing the other listening full body side view', from: 'references/converse/brave_page.png (image search grid, 2026-12-28)',
    shows: ['they stand facing each other about an arm and a half apart', 'in almost every picture only one of the two is gesturing: his forearm is out at waist to chest height, palm open', "the other's arms are down, in his pockets or held together, his head turned to the speaker", 'nobody gestures over the other: the hands of the one who listens stay low'] },
  props: [], params: {}, window: [250, 620], samples: [0.4, 1.4, 2.1, 2.6, 3.6, 4.4, 5.2, 5.8, 6.8, 7.8], looks: ['the one who speaks first', 'the other'],
  draw(g, t, { looks }) {
    const [a, b] = converse(t, TURNS, [{ say: say(0), hear: (u) => listen(u, 0) }, { say: say(3), hear: (u) => listen(u, 1.6) }]);
    const ja = fig(g, XA, GY, H, a, looks[0]), jb = fig(g, XB, GY, H * 0.97, face(b, -1), looks[1]);
    return { headA: ja.head, headB: jb.head, who: TURNS.who(t) };
  },
};
