import { GY } from '../src/play.js';
import { smooth, lerp, wield, crouch, fig, rect, ell, seg } from '../src/kit.js';

// Drawn from side-view references of a sledgehammer swing (see `reference` below). What they show:
//  - On the blow the hands are low, about hip height, under and a little ahead of the shoulders, arms nearly straight,
//    and the handle runs forward from them almost level: the head is out in front, the butt back by the body.
//  - At the top the hands are just above the head, close together, elbows bent, and the head of the hammer is up
//    and behind them.
//  - Between the two the hands travel round the shoulder in front of the body and the handle turns with them.
// s is how far up the swing is: 0 on the stake, 1 at the top.
const T = 1.4, TOP = 0.6, DROP = 0.68, HIT = 0.88, LEN = 0.42, GRIPS = [0.04, 0.34], D = Math.PI / 180;
const sunk = (k) => Math.max(0.2, 0.34 - 0.035 * k);   // height of the stake after k blows; it stops going in at 0.2
function swing(s, top) {
  const deep = 0.34 - top, mid = (GRIPS[0] + GRIPS[1]) / 2;   // as the stake goes in he bends further to follow it
  const hands = (u) => {   // where the middle of the grip is, u of the way up the swing: round the shoulder, in front of the body
    const lean = lerp(30 + deep * 50, -8, u), hip = lerp(0.43 - deep * 0.5, 0.47, u), phi = lerp(159, -1, u) * D, reach = lerp(0.256, 0.21, u);
    return { lean, hip, c: [0.27 * Math.sin(lean * D) + reach * Math.sin(phi), hip + 0.27 * Math.cos(lean * D) + reach * Math.cos(phi)] };
  };
  // On the blow the handle tips down just enough for the head to sit on the top of the stake, however far in it is.
  const onStake = Math.asin(Math.min(0.6, Math.max(-0.2, (hands(0).c[1] - (top + 0.08)) / ((1 - mid) * LEN)))) / D;
  const h = hands(s), ang = lerp(onStake, -125, s), a = ang * D;
  const butt = [h.c[0] - LEN * mid * Math.cos(a), h.c[1] + LEN * mid * Math.sin(a)];
  return { lean: h.lean, hip: h.hip, ang, head: [butt[0] + LEN * Math.cos(a), butt[1] - LEN * Math.sin(a)] };
}
const STAKE = swing(0, 0.34).head[0];   // the stake stands where the head comes down

export default {
  name: 'swing_maul',
  description: 'Two-handed overhead swing of a long tool onto a target out in front: hands from above the head down to hip height, arms straightening; with the stake, every blow drives it further in.',
  status: 'unreviewed', source: 'new: stance and stake from rouse_2d.js rush, the swing redrawn from references',
  reference: { query: 'sledgehammer swing side view', from: 'four side views supplied by the operator: a silhouette mid-swing, a man with the hammer overhead, two men driving stakes',
    shows: ['blow: hands at hip height under the shoulders, arms nearly straight, handle almost level, head out in front', 'top: hands just above the head, close together, elbows bent, hammer head up and behind', 'feet apart, front knee bent, body leaning into the blow'] }, film: { x: 640, H: 420 }, faces: 'right', actors: 1, duration: T, loop: true,
  props: ['maul', 'stake'], params: { stake: 'draw the stake and the chips off it (default true)' }, window: [440, 600],
  samples: [0, 0.2, 0.4, 0.6, 0.72, 0.78, 0.83, 0.88, 1.0, 1.2], contactFrom: 0, contactTo: 4.2,
  draw(g, t, { looks, stake = true }) {
    const H = 420, X = 640, n = Math.floor(t / T), c = t - n * T;
    const top = c < HIT ? sunk(n) : lerp(sunk(n), sunk(n + 1), smooth((c - HIT) / 0.05));
    const s = c < TOP ? smooth(c / TOP) : c < DROP ? 1 : c < HIT ? 1 - ((c - DROP) / (HIT - DROP)) ** 2 : 0;
    const m = swing(s, top), head = m.head, sx = X + STAKE * H;
    if (stake) {
      rect(g, '#8a6a40', sx - 11, GY - top * H, 22, top * H + 6); rect(g, '#6a4e2c', sx - 13, GY - top * H, 26, 8);
      ell(g, '#5a4a2a', sx, GY + 4, 46, 9);
    }
    const w = wield(crouch(m.lean, m.hip), X, GY, H, 1, head, m.ang, LEN, GRIPS);
    const j = fig(g, X, GY, H, w.pose, looks[0]);
    seg(g, '#6a4a2a', 10, w.butt, w.tip);
    g.save(); g.translate(w.tip[0], w.tip[1]); g.rotate(m.ang * D); rect(g, '#2a2a2e', -20, -34, 40, 68); g.restore();
    const impact = c > HIT && c < HIT + 0.2;
    if (stake && impact) {   // the blow: chips and dust off the top of the stake
      const q = (c - HIT) / 0.2, sy = GY - top * H;
      for (let i = 0; i < 7; i++) { const a2 = -Math.PI * (0.08 + 0.84 * i / 6), r0 = 26 + 60 * q, r1 = r0 + 26 * (1 - q); seg(g, `rgba(255,240,200,${1 - q})`, 5, [sx + Math.cos(a2) * r0, sy + Math.sin(a2) * r0 * 0.7], [sx + Math.cos(a2) * r1, sy + Math.sin(a2) * r1 * 0.7]); }
      ell(g, `rgba(150,130,90,${0.5 * (1 - q)})`, sx, GY, 50 + 50 * q, 14 + 10 * q);
    }
    // How far each hand is from its place on the handle, in body heights: the hands must stay on the tool.
    const miss = Math.max(Math.hypot(j.handR[0] - w.grips[0][0], j.handR[1] - w.grips[0][1]), Math.hypot(j.handL[0] - w.grips[1][0], j.handL[1] - w.grips[1][1])) / H;
    return { head: j.head, handR: j.handR, handL: j.handL, elbowR: j.elbowR, elbowL: j.elbowL, toolTip: w.tip, impact, miss };
  },
};
