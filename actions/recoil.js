import { GY } from '../src/play.js';
import { smooth, lerp, mix, STAND, legTo, fig } from '../src/kit.js';

// A flinch from something hot or loud in front (to the right). In a fifth of a second one arm is thrown out towards it, palm
// first, the other forearm comes up across the eyes, the knees give and the weight goes back; then two steps back, rear foot first,
// still covered. Feet are placed on the ground and the legs solved to them, so a planted foot does not slide.
const H = 420, X = 560, FLINCH = 0.18, STEP1 = [0.16, 0.44], STEP2 = [0.44, 0.74], END = 0.9;
const COVER = { yaw: 78, lean: -16, curl: 14, armR: [88, 10, 22], armL: [112, 14, 128] };

export default {
  name: 'recoil',
  description: 'Flinching back from heat or a blast in front: one arm thrown out towards it and the other forearm over the eyes, knees bent, then two steps back, still covered.',
  status: 'unreviewed', source: 'new', film: { x: X, H }, faces: 'right', actors: 1, duration: END, loop: false, hold: 'covered',
  reference: { query: 'person recoiling shielding face from heat side view', from: 'references/recoil/brave_page.png (image search grid, 2026-12-21)',
    shows: ['one arm thrown out straight towards the threat, hand open', 'the other forearm across the eyes', 'head and trunk drawn back and away from it'] },
  props: [], params: {}, window: [300, 480], samples: [0, 0.1, 0.18, 0.3, 0.44, 0.6, 0.74, 0.9], contactFrom: 0, contactTo: END,
  draw(g, t, { looks }) {
    const k = smooth(t / FLINCH), step = ([a, b]) => Math.min(1, Math.max(0, (t - a) / (b - a)));
    const s1 = step(STEP1), s2 = step(STEP2);
    // Feet in body heights from the start point: the rear foot goes back first, then the front one follows.
    const rear = -0.1 - 0.3 * smooth(s1), front = 0.1 - 0.26 * smooth(s2), lift = (s) => 0.05 * Math.sin(Math.PI * s);
    const hipX = lerp(0, -0.27, smooth((t - 0.12) / 0.6)), hipY = lerp(0.47, 0.42, k);
    const top = mix(STAND, COVER, k);
    const pose = { ...top, legR: legTo(front - hipX, hipY - lift(s2)), legL: legTo(rear - hipX, hipY - lift(s1)) };
    const j = fig(g, 0, 0, H, pose, looks[0], { hipAt: [X + hipX * H, GY - hipY * H] });
    const planted = [[j.footR, front, s2], [j.footL, rear, s1]].filter(([, , s]) => s === 0 || s === 1);
    return { ...j, miss: Math.max(0, ...planted.map(([f, x]) => Math.hypot(f[0] - (X + x * H), f[1] - GY) / H)) };
  },
};
