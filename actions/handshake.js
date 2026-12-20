import { GY } from '../src/play.js';
import { smooth, mix, STAND, face } from '../src/kit.js';
import { world } from '../src/world.js';

const H = 420, UP = 0.4, DOWN = 1.9, OFFER = { ...STAND, lean: 6, armR: [52, 10, 38] };

export default {
  name: 'handshake',
  description: 'Two standing men shake right hands. The one on the left leads: he offers his hand, and the other is placed, leaned and posed from where that hand is. Hands meet at 0.4 s and part at 1.9 s.',
  status: 'unreviewed', source: 'new, on src/world.js', film: { x: 400, H: 420 }, faces: 'right', actors: 2, duration: 2.4, loop: false,
  props: [], window: [220, 520], samples: [0, 0.2, 0.4, 0.7, 1.0, 1.4, 1.9, 2.3], contactFrom: UP, contactTo: DOWN,
  params: { otherH: 'height of the second man (default 400)' }, looks: ['the one who leads', 'the other'],
  draw(g, u, { looks, otherH = 400 }) {
    const k = smooth(u / UP) * (1 - smooth((u - DOWN) / 0.4)), held = u >= UP && u <= DOWN;
    const pump = held ? 0.03 * H * Math.sin((u - UP) * 12) * Math.exp(-(u - UP) * 1.6) : 0;
    // Where the follower stands is solved once, from the leader's hand fully offered, so his feet never move.
    const offered = world(GY).add('a', { body: { H }, root: { x: 400, pose: OFFER } }).solve().ents.a.joints.handR;
    const spot = world(GY).add('p', { sockets: { hand: offered } })
      .add('b', { body: { H: otherH }, stand: { dir: -1, pose: (lean) => ({ ...STAND, lean }), leans: [6, 10, 14, 20], prefer: 0.24 } })
      .link('b.handR', 'p.hand').solve().ents.b;
    // This frame: the leader moves his hand; the follower's arm goes to wherever that hand really is.
    const w = world(GY).add('a', { body: { H, look: looks[0] }, root: { x: 400, pose: mix(STAND, OFFER, k), hands: held ? { R: [offered[0], offered[1] + pump] } : undefined } }).solve();
    const hand = w.ents.a.joints.handR, rest = { ...face(STAND, -1), lean: spot.pose.lean };
    const reached = world(GY).add('b', { body: { H: otherH }, root: { x: spot.x, pose: rest, hands: { R: hand } } }).solve().ents.b.pose;
    w.add('b', { body: { H: otherH, look: looks[1] }, root: { x: spot.x, pose: held ? reached : mix(face(STAND, -1), reached, k) } }).link('b.handR', 'a.handR').solve();
    w.draw(g, ['a', 'b']);
    return { miss: w.miss, hand };
  },
};
