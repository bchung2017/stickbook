import { GY } from '../src/play.js';
import { smooth, lerp, wield, crouch, fig, rect, ell, seg } from '../src/kit.js';

// The swing is one arc. The hands travel round the shoulder at nearly arm's length, from over the head to out in
// front, and the maul turns with them; s is how far up the swing is (0 on the stake, 1 at the top). He stands far
// enough back that his arms are still long when the head lands.
const T = 1.4, TOP = 0.6, DROP = 0.68, HIT = 0.88, LEN = 0.42, GRIPS = [0.04, 0.3], R = 0.225, D = Math.PI / 180;
const sunk = (k) => Math.max(0.1, 0.34 - 0.04 * k);
function swing(s, top) {
  const deep = 0.34 - top;   // as the stake goes in he bends further to follow it
  const lean = lerp(36 + deep * 60, -6, s), hip = lerp(0.44 - deep * 0.35, 0.465, s);
  const sh = [0.27 * Math.sin(lean * D), hip + 0.27 * Math.cos(lean * D)], phi = lerp(118, -12, s) * D, ang = lerp(38, -100, s);
  const mid = (GRIPS[0] + GRIPS[1]) / 2, a = ang * D;
  const butt = [sh[0] + R * Math.sin(phi) - LEN * mid * Math.cos(a), sh[1] + R * Math.cos(phi) + LEN * mid * Math.sin(a)];
  return { lean, hip, ang, head: [butt[0] + LEN * Math.cos(a), butt[1] - LEN * Math.sin(a)] };
}
const STAKE = swing(0, 0.34).head[0];   // the stake stands where the head comes down

export default {
  name: 'swing_maul',
  description: 'Two-handed overhead swing of a long tool onto a target out in front, as one smooth arc with the arms long; with the stake, every blow drives it further in.',
  status: 'unreviewed', source: 'rouse_2d.js: rush, with the swing redrawn as an arc and the man stood further back', film: { x: 640, H: 420 }, faces: 'right', actors: 1, duration: T, loop: true,
  props: ['maul', 'stake'], params: { stake: 'draw the stake and the chips off it (default true)' }, window: [440, 600],
  samples: [0, 0.2, 0.4, 0.6, 0.72, 0.78, 0.83, 0.88, 1.0, 1.2], contactFrom: 0, contactTo: 4.2,
  draw(g, t, { looks, stake = true }) {
    const H = 420, X = 640, n = Math.floor(t / T), c = t - n * T;
    const top = c < HIT ? sunk(n) : lerp(sunk(n), sunk(n + 1), smooth((c - HIT) / 0.05));
    const s = c < TOP ? smooth(c / TOP) : c < DROP ? 1 : c < HIT ? 1 - ((c - DROP) / (HIT - DROP)) ** 2 : 0;
    const m = swing(s, top), land = top + 0.08 - swing(0, top).head[1];   // bring the head down exactly onto the stake's top
    const head = [m.head[0], m.head[1] + land * (1 - s) ** 2], sx = X + STAKE * H;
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
