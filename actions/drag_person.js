import { GY } from '../src/play.js';
import { smooth, lerp, mix, LIE, STAND, RUN, run, steps, face, fig } from '../src/kit.js';
import { world, stepping } from '../src/world.js';

const H = 420, GRAB = 1.3, LIFT = 0.6, PULL = GRAB + LIFT, SPEED = 90;
const prone = { ...LIE, yaw: 90, armR: [172, 8, 0], armL: [168, 8, 0], legR: [2, 6, 8], legL: [-4, 6, 16] };
const squat = (lean) => stepping(0, lean, 0.4, 0.2);

// The grab: the man on the ground is the root, and each rescuer is placed from the hand he takes.
function grab(looks) {
  return world(GY)
    .add('v', { body: { H, look: looks[0] }, lying: { hipAt: [190, GY - 0.07 * H], rot: 86, pose: prone } })
    .add('a', { body: { H: 420, look: looks[2] }, stand: { dir: -1, pose: squat, leans: [70, 60, 80, 50], prefer: 0.06 } })
    .add('b', { body: { H: 400, look: looks[1] }, stand: { dir: -1, pose: squat, leans: [70, 80, 60, 50], prefer: 0.22 } })
    .link('a.handR', 'v.handR').link('a.handL', 'v.handR').link('b.handR', 'v.handL').link('b.handL', 'v.handL').solve();
}

export default {
  name: 'drag_person',
  description: 'Two men run in from the right, squat, take a prone man by the hands, lift his shoulders and drag him off to the right, walking backwards. They take hold at 1.3 s and pull from 1.9 s at 90 px/s.',
  status: 'unreviewed', source: 'new, on src/world.js; replaces the film\'s drag scene, whose hands never met', film: { x: 190, H: 420 }, faces: 'right', actors: 3, duration: 0, loop: false, travels: SPEED,
  props: [], window: [-80, 1300], samples: [0.5, 1.0, 1.3, 1.6, 1.9, 2.6, 3.6, 5.0], contactFrom: GRAB,
  params: {}, looks: ['the one dragged', 'far rescuer', 'near rescuer'],
  draw(g, u, { looks }) {
    const g0 = grab(looks), A0 = g0.ents.a, B0 = g0.ents.b;
    if (u < GRAB) {   // run in, stop, go down to his hands
      g0.draw(g, []);
      const coming = (e, ph) => {
        const k = smooth(u / 1.0), x = lerp(1300, e.x, k), down = smooth((u - 1.0) / (GRAB - 1.0));
        const pose = k < 1 ? face(run(steps(1300 - x, e.body.H, RUN) + ph), -1) : mix(face(STAND, -1), e.pose, down);
        fig(g, x, GY, e.body.H, pose, e.body.look);
      };
      coming(B0, 0.3); g0.draw(g, ['v']); coming(A0, 0);
      return { miss: 0 };
    }
    // From the grab on, the near rescuer is the root: he stands up and walks backwards, the dragged man hangs from
    // his hands with his heels on the ground, and the far rescuer is placed from the dragged man's other hand.
    const k = smooth((u - GRAB) / LIFT), pull = Math.max(0, u - PULL) * SPEED, ph = -steps(pull, H, 0.4);
    const hand0 = A0.joints.handR, ax = A0.x + pull;
    const grip = [ax + lerp(hand0[0] - A0.x, -0.27 * H, k), lerp(hand0[1], GY - 0.4 * H, k)];
    const w = world(GY)
      .add('a', { body: A0.body, root: { x: ax, pose: face(stepping(ph, lerp(A0.pose.lean, -8, k), 0.4, lerp(0.2, 0.4, k)), -1), hands: { R: grip, L: grip } } })
      .add('v', { body: g0.ents.v.body, trail: { pose: prone } })
      .add('b', { body: B0.body, stand: { dir: -1, pose: (lean) => stepping(ph + 0.3, lean, 0.4, lerp(0.2, 0.4, k)), leans: [lerp(B0.pose.lean, 24, k), 30, 40, 50, 60, 70, 80], prefer: lerp(0.22, 0.44, k) } })
      .link('v.handR', 'a.handR').link('b.handR', 'v.handL').link('b.handL', 'v.handL').solve();
    w.draw(g, ['b', 'v', 'a']);
    return { miss: w.miss, hip: w.ents.v.hipAt, hands: w.ents.a.joints.handR };
  },
};
