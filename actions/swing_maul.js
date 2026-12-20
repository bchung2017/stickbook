import { GY } from '../src/play.js';
import { smooth, lerp, mix, wield, crouch, fig, rect, ell, seg } from '../src/kit.js';

export default {
  name: 'swing_maul',
  description: 'Two-handed overhead swing of a long tool onto a target in front of the feet; with the stake, every blow drives it further in.',
  status: 'unreviewed', source: 'rouse_2d.js: rush', film: { x: 640, H: 420 }, faces: 'right', actors: 1, duration: 1.4, loop: true,
  props: ['maul', 'stake'], params: { stake: 'draw the stake and the chips off it (default true)' }, window: [440, 520],
  draw(g, t, { looks, stake = true }) {
    const H = 420, X = 640, T = 1.4, n = Math.floor(t / T), c = t - n * T, len = 0.42;
    const sunk = (k) => Math.max(0.1, 0.34 - 0.04 * k), top = c < 0.86 ? sunk(n) : lerp(sunk(n), sunk(n + 1), smooth((c - 0.86) / 0.05));
    const hit = { butt: [0.1, top + 0.37], ang: 40, lean: 30, hip: 0.44 }, high = { butt: [-0.02, 0.9], ang: -104, lean: -6, hip: 0.465 };
    const k = c < 0.55 ? smooth(c / 0.55) : c < 0.72 ? 1 : c < 0.86 ? 1 - ((c - 0.72) / 0.14) ** 2 : 0;
    const m = mix(hit, high, k), ar = m.ang * Math.PI / 180, head = [m.butt[0] + len * Math.cos(ar), m.butt[1] - len * Math.sin(ar)];
    if (stake) {
      rect(g, '#8a6a40', X + 0.42 * H - 11, GY - top * H, 22, top * H + 6); rect(g, '#6a4e2c', X + 0.42 * H - 13, GY - top * H, 26, 8);
      ell(g, '#5a4a2a', X + 0.42 * H, GY + 4, 46, 9);
    }
    const w = wield(crouch(m.lean, m.hip), X, GY, H, 1, head, m.ang, len, [0.04, 0.36]);
    const j = fig(g, X, GY, H, w.pose, looks[0]);
    seg(g, '#6a4a2a', 10, w.butt, w.tip);
    g.save(); g.translate(w.tip[0], w.tip[1]); g.rotate(ar); rect(g, '#2a2a2e', -20, -34, 40, 68); g.restore();
    const impact = c > 0.86 && c < 1.06;
    if (stake && impact) {   // the blow: chips and dust off the top of the stake
      const q = (c - 0.86) / 0.2, sx = X + 0.42 * H, sy = GY - top * H;
      for (let i = 0; i < 7; i++) { const a2 = -Math.PI * (0.08 + 0.84 * i / 6), r0 = 26 + 60 * q, r1 = r0 + 26 * (1 - q); seg(g, `rgba(255,240,200,${1 - q})`, 5, [sx + Math.cos(a2) * r0, sy + Math.sin(a2) * r0 * 0.7], [sx + Math.cos(a2) * r1, sy + Math.sin(a2) * r1 * 0.7]); }
      ell(g, `rgba(150,130,90,${0.5 * (1 - q)})`, sx, GY, 50 + 50 * q, 14 + 10 * q);
    }
    return { head: j.head, handR: j.handR, handL: j.handL, toolTip: w.tip, impact };
  },
};
