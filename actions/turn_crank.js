import { GY } from '../src/play.js';
import { TAU, crouch, reach, fig, rect, seg, ell } from '../src/kit.js';

// A hand windlass seen from the side: the crank turns in the plane of the picture and the man stands in that plane,
// facing it, so his whole body works the handle. Both hands stay on the handle; he leans out as it goes away from him
// and stands up as it comes back, and his knees give as it goes down.
const H = 420, X = 560, AXLE = [X + 0.32 * H, GY - 0.56 * H], R = 0.13 * H, TURN = 1.6;

export default {
  name: 'turn_crank',
  description: 'Both hands on the handle of a hand crank, turning it over the top and away, the body rocking with it. One turn every 1.6 s.',
  status: 'approved', source: 'new: hands held on the handle, the body follows', film: { x: X, H }, faces: 'right', actors: 1, duration: TURN, loop: true,
  reference: { query: 'man winding well windlass crank handle bucket side view', from: 'references/turn_crank/brave_page.png (image search grid, 2026-12-21) and a Washington State L&I study of occupational cranking (Lin, 2018)',
    shows: ['a windlass is a drum on a frame with the crank at one end, the axle at waist to chest height', 'the worker stands at the crank end, close to the frame', 'the grid shows the machine clearly but few people mid-turn, so the rocking of the body rests on the study, not on pictures'] },
  props: ['windlass'], params: { load: 'draw a rope winding onto the drum (default true)' }, window: [400, 520], contactFrom: 0, contactTo: 3.2,
  draw(g, t, { looks, load = true }) {
    const th = TAU * (0.25 - t / TURN), handle = [AXLE[0] + R * Math.cos(th), AXLE[1] - R * Math.sin(th)];
    for (const dx of [-0.07, 0.07]) seg(g, '#4a3420', 14, [AXLE[0] + dx * H * 2, GY], [AXLE[0] + dx * H * 0.3, AXLE[1] - 10]);   // the frame
    if (load) seg(g, '#c8b890', 4, [AXLE[0] + 0.05 * H, AXLE[1]], [AXLE[0] + 0.05 * H, GY]);
    ell(g, '#6a4a2a', AXLE[0], AXLE[1], 0.05 * H, 0.05 * H);
    const lean = 22 + 17 * Math.cos(th) - 4 * Math.sin(th), hip = 0.45 - 0.025 * (1 - Math.sin(th));
    let pose = crouch(lean, hip, 4);
    pose = reach(pose, 'R', handle, X, GY, H); pose = reach(pose, 'L', [handle[0] - 3, handle[1] + 5], X, GY, H);
    const j = fig(g, X, GY, H, pose, looks[0]);
    seg(g, '#2a2a2e', 9, AXLE, handle); ell(g, '#2a2a2e', handle[0], handle[1], 8, 8);
    return { ...j, handle, miss: Math.hypot(j.handR[0] - handle[0], j.handR[1] - handle[1]) / H };
  },
};
