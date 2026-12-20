import { GY } from '../src/play.js';
import { smooth, lerp, mix, LIE, run, hipUp, fig, coast, RUN_V } from '../src/kit.js';

export const LIE_PRONE = { ...LIE, yaw: 90, armR: [160, 10, 30], armL: [150, 10, 40], legR: [4, 6, 10], legL: [-6, 6, 20] };
export const hipOf = (p, H) => GY - (p.air || 0) * H - hipUp(p, H), hipLie = (H) => GY + 4 - 0.07 * H;

export default {
  name: 'fall',
  description: 'Running figure pitches forward onto its face in 0.45 s and lies prone, arms out ahead. Ends 60 px ahead of the anchor.',
  status: 'unreviewed', source: 'rouse_2d.js: falls', film: { x: 560, H: 420 }, faces: 'right', actors: 1, duration: 0.45, loop: false, hold: 'prone',
  props: [], window: [300, 720], samples: [0, 0.1, 0.18, 0.26, 0.34, 0.45, 1.2, 1.5],
  params: { from: 'pose it falls from (default a running stride)', travel: 'carry on forward as a running body does (default false: the camera tracks)', struggle: 'after 1 s, push the face into the ground (default false)' },
  draw(g, t, { looks, from = run(0.25), travel = false, struggle = false }) {
    const H = 420, x0 = 560 + (travel ? RUN_V * coast(t) : 0), k = smooth(t / 0.45);
    let pose = mix(from, LIE_PRONE, k);
    if (struggle && t > 1.0) pose = { ...pose, curl: 10 + 6 * Math.sin(t * 5), armR: [120, 30, 80], armL: [120, 30, 80] };
    return fig(g, 0, 0, H, pose, looks[0], { hipAt: [x0 + 60 * k, lerp(hipOf(from, H), hipLie(H), k)], rot: 86 * k });
  },
};
