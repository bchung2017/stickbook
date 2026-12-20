import { GY } from '../src/play.js';
import { smooth, legTo, reach, fig, rect, seg, ell } from '../src/kit.js';

// The feet step on the rungs; the hands hold the side rails, so they need not land on a rung.
// A ladder at 75 degrees (the 4-to-1 rule), seen from the side, leaning right against a wall. The climber faces it,
// body close and parallel to it. One limb moves at a time, so three are always on the rungs: right hand, left foot,
// left hand, right foot. Each limb goes up two rungs a cycle and the body rises steadily with them.
const H = 300, RUNG = 0.17 * H, TILT = 75 * Math.PI / 180, U = [Math.cos(TILT), -Math.sin(TILT)], N = [-Math.sin(TILT), -Math.cos(TILT)];
const CYCLE = 2.0, ORDER = ['handR', 'footL', 'handL', 'footR'], START = { footL: 1, footR: 2, handL: 5.7, handR: 4.7 };
const BASE = [560, GY], at = (rungs, off = 0) => [BASE[0] + U[0] * rungs * RUNG + N[0] * off, BASE[1] + U[1] * rungs * RUNG + N[1] * off];

// Which rung a limb is on at time t (a whole number while it is planted), and how far through a move it is.
function limb(name, t) {
  const beat = t / CYCLE * 4 - ORDER.indexOf(name), n = Math.floor(beat / 4), k = Math.min(1, Math.max(0, (beat - n * 4) / 0.8));
  const moving = beat >= 0 && k < 1 && beat - n * 4 < 0.8;
  return { rung: START[name] + 2 * Math.max(0, n) + (beat >= 0 ? 2 * smooth(k) : 0), lift: moving ? Math.sin(Math.PI * k) : 0, moving };
}

export default {
  name: 'climb_ladder',
  description: 'Climbing a leaning ladder, facing it, one limb at a time so three are always on the ladder: feet on the rungs, hands on the rails. About one rung a second.',
  status: 'unreviewed', issues: ['ladder is drawn as one line and reads as a rope', 'knees cross the ladder', 'drawn from text, no side-view picture seen'], source: 'new, contact-first: feet placed on rungs and hands on the rails, the body follows', film: { x: 560, H }, faces: 'right', actors: 1, duration: 4, loop: false,
  reference: { query: 'person climbing ladder side view', from: 'text only: OSHA, ANSI/ALI and Nationwide ladder guidance; image sources refused the requests, so no pictures were seen',
    shows: ['face the ladder, body near the middle of the rungs', 'three points of contact at all times: move one hand or one foot, never two together', 'ladder set at about 75 degrees (1 out for every 4 up)'] },
  props: ['ladder', 'wall'], params: { rungs: 'how many rungs the ladder has (default 11)', wall: 'draw the wall it leans on (default true)' },
  window: [400, 420], samples: [0, 0.25, 0.5, 0.75, 1.0, 1.25, 1.5, 1.75, 2.0, 3.0, 4.0], contactFrom: 0, contactTo: 4,
  draw(g, t, { looks, rungs = 11, wall = true }) {
    const top = at(rungs + 0.6);
    if (wall) rect(g, '#22324e', top[0] + 4, top[1] - 30, 60, GY - top[1] + 30);
    seg(g, '#7a5a34', 9, at(-0.2), top);
    for (let i = 1; i <= rungs; i++) { const p = at(i); ell(g, '#a07a48', p[0], p[1], 6, 6); }
    const L = Object.fromEntries(ORDER.map((n) => [n, limb(n, t)]));
    const where = (n) => at(L[n].rung, (n.startsWith('foot') ? 0.05 : 0.035) * H * L[n].lift);   // a moving limb swings clear of the rungs
    // The body: a steady rise, hips out from the ladder, trunk leaning in towards it.
    const hip = at((START.footL + START.footR) / 2 + 2 * t / CYCLE + 1.6, 0.13 * H);
    const leg = (n) => { const p = where(n); return legTo((p[0] - hip[0]) / H, (p[1] - hip[1]) / H); };
    let pose = { yaw: 90, lean: 20, legR: leg('footR'), legL: leg('footL'), armR: [90, 8, 40], armL: [90, 8, 40] };
    pose = reach(pose, 'R', where('handR'), 0, 0, H, { hipAt: hip }); pose = reach(pose, 'L', where('handL'), 0, 0, H, { hipAt: hip });
    const j = fig(g, 0, 0, H, pose, looks[0], { hipAt: hip });
    // Every limb that is not in the middle of a move must be on its rung.
    const miss = Math.max(0, ...ORDER.filter((n) => !L[n].moving).map((n) => { const p = where(n); return Math.hypot(j[n][0] - p[0], j[n][1] - p[1]) / H; }));
    return { ...j, miss };
  },
};
