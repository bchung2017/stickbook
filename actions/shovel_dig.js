import { GY } from '../src/play.js';
import { digger, poly } from '../src/kit.js';

export default {
  name: 'shovel_dig',
  description: 'One shovelful every 2.4 s: blade pushed into the pile at the feet, levered up loaded, lifted and thrown forward.',
  status: 'unreviewed', source: 'rouse_2d.js: stoker, bury (digAt, digger)', film: { x: 290, H: 420 }, faces: 'right', actors: 1, duration: 2.4, loop: true,
  props: ['shovel', 'pile'], params: { load: 'colour of what is dug (default coal)', to: 'film point the load is thrown to', pile: 'draw the pile (default true)' }, window: [90, 720],
  draw(g, t, { looks, load = '#141010', to = [660, 1000], pile = true }) {
    const x = 290, H = 420;
    if (pile) poly(g, load, [[x + 0.2 * H, GY + 4], [x + 0.36 * H, GY - 0.13 * H], [x + 0.52 * H, GY - 0.17 * H], [x + 0.7 * H, GY + 4]]);
    return { blade: digger(g, x, GY, H, 1, looks[0], t, load, to) };
  },
};
