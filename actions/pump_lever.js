import { GY } from '../src/play.js';
import { TAU, STAND, reach, fig, rect, seg } from '../src/kit.js';

export default {
  name: 'pump_lever',
  description: 'Both hands on the end of a long lever, working it up and down, the body rocking with it. Faces left in the film.',
  status: 'unreviewed', source: 'rouse_2d.js: pump', film: { x: 900, H: 420 }, faces: 'left', actors: 1, duration: 1 / 0.75, loop: true,
  issues: ['On the down-stroke the lever end drops 45 to 65 px below where a straight arm reaches, so the hands come off it. Same in the film. Needs the knees to bend.'],
  props: ['lever', 'post'], window: [520, 620], params: {},
  draw(g, u, { looks }) {
    const a = 0.32 * Math.sin(TAU * 0.75 * u), piv = [600, 900], end = [piv[0] + 240 * Math.cos(a), piv[1] - 240 * Math.sin(a)];
    rect(g, '#33261a', 585, 900, 30, 190);
    let p = { ...STAND, yaw: -90, lean: 18 - 30 * Math.sin(a) };
    p = reach(p, 'R', end, 900, GY, 420); p = reach(p, 'L', [end[0] - 30, end[1] + 6], 900, GY, 420);
    const j = fig(g, 900, GY, 420, p, looks[0]);
    seg(g, '#5a4026', 14, piv, end);
    return { ...j, leverEnd: end };
  },
};
