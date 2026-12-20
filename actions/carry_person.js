import { GY } from '../src/play.js';
import { clamp01, smooth, lerp, LIE, STAND, walk, steps, reach, fig } from '../src/kit.js';

export default {
  name: 'carry_person',
  description: 'Two men carry a third, lying face up between them, one at the shoulders and one at the knees, then lower him.',
  status: 'unreviewed', source: 'rouse_2d.js: carry()', film: { x: 0, H: 400 }, faces: 'right', actors: 3, duration: 4.0, loop: false, travels: 170,
  props: [], window: [-260, 1300], samples: [0.2, 0.9, 1.6, 2.3, 3.0, 3.3, 3.6, 4.0],
  params: { distance: 'film px carried before he is laid down (default 620)', speed: 'walking speed multiplier (default 1)', lower: 'film px he is lowered at the end (default 45, onto a bed)' },
  looks: ['the one carried', 'man at the shoulders', 'man at the knees'],
  draw(g, u, { looks, distance = 620, speed = 1, lower: drop = 45 }) {
    const H = 400, x0 = 0, x1 = distance, dur = (x1 - x0) / (170 * speed);
    const k = clamp01(u / dur), mid = lerp(x0, x1, k), lower = smooth((u - dur) / 0.8);
    const walking = k < 1, rh = [mid, lerp(890, 890 + drop, lower)];
    const lying = { ...LIE, yaw: -90, legR: [6, 6, 14], legL: [10, 6, 20], armR: [24, 8, 10], armL: [30, 8, 10] };
    const R = fig(g, 0, 0, 380, lying, looks[0], { hipAt: rh, rot: 90, measure: true });
    const knees = [lerp(R.hip[0], (R.footR[0] + R.footL[0]) / 2, 0.55), lerp(R.hip[1], (R.footR[1] + R.footL[1]) / 2, 0.55) + 10];
    const shoulders = [R.neck[0] - 20, R.neck[1] + 14];
    const carrier = (x, who, ph, grip) => {
      let p = walking ? walk(steps(u * 170 * speed, H) + ph, 8) : { ...STAND, lean: lerp(8, 30, lower) };
      p = reach(p, 'R', grip, x, GY, H); p = reach(p, 'L', [grip[0] - 10, grip[1] + 4], x, GY, H);
      fig(g, x, GY, H, p, who);
    };
    carrier(knees[0] - 120, looks[2], 0.5, knees);
    fig(g, 0, 0, 380, lying, looks[0], { hipAt: rh, rot: 90 });
    carrier(shoulders[0] + 110, looks[1], 0, shoulders);
    return { hip: rh, laid: lower >= 1 };
  },
};
