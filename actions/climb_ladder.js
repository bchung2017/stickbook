import { GY } from '../src/play.js';
import { smooth, legTo, reach, fig, rect, seg } from '../src/kit.js';

// A straight ladder leaning right against a wall at 75 degrees, drawn with both rails and the rungs between them. The
// climber stays on his own side of it, at arm's length: hips well out, arms reaching forward to the rails at about
// shoulder height, one leg long on a lower rung and the other knee bent on a higher one. One limb moves at a time.
// Each foot goes up two rungs a cycle; each hand slides up the rail one rung's length, twice a cycle.
const H = 300, RUNG = 0.17 * H, TILT = 75 * Math.PI / 180, U = [Math.cos(TILT), -Math.sin(TILT)], N = [-Math.sin(TILT), -Math.cos(TILT)];
const CYCLE = 2.4, BEATS = 6, MOVE = 0.8, DEPTH = 0.075 * H;   // the far rail is drawn this far to the right of the near one
const MOVES = { handR: [[0, 1], [3, 1]], footL: [[1, 2]], handL: [[2, 1], [5, 1]], footR: [[4, 2]] };
const START = { footL: 1, footR: 2, handR: 4.95, handL: 5.3 }, HIP = 1.55, OUT = 0.2 * H;
const BASE = [560, GY], at = (rungs, off = 0, far = 0) => [BASE[0] + U[0] * rungs * RUNG + N[0] * off + far * DEPTH, BASE[1] + U[1] * rungs * RUNG + N[1] * off];

// How far up the ladder a limb is at time t (rungs), and whether it is in the middle of a move.
function limb(name, t) {
  const beat = t / CYCLE * BEATS, cycle = Math.floor(beat / BEATS), b = beat - cycle * BEATS;
  let rung = START[name] + 2 * cycle, lift = 0, moving = false;
  for (const [start, by] of MOVES[name]) {
    const k = Math.min(1, Math.max(0, (b - start) / MOVE)); rung += by * smooth(k);
    if (k > 0 && k < 1) { moving = true; lift = Math.sin(Math.PI * k); }
  }
  return { rung, lift, moving };
}

export default {
  name: 'climb_ladder',
  description: 'Climbing a leaning ladder at arm\'s length, one limb at a time: feet on the rungs, hands on the rails. A little under one rung a second.',
  status: 'unreviewed', source: 'new, contact-first: feet placed on rungs and hands on the rails, the body follows', film: { x: 560, H }, faces: 'right', actors: 1, duration: 4.8, loop: false,
  reference: { query: 'climbing a ladder side view', from: 'references/climb_ladder/brave_page.png (image search grid, 2026-12-21)',
    shows: ['the ladder reads as two rails with rungs between them, never one line', 'the climber is wholly on his own side of the ladder; nothing of him crosses it',
      'arms reach forward nearly straight to the rails at shoulder to head height, so the chest is an arm\'s length off the ladder', 'trunk roughly parallel to the ladder, hips out',
      'one leg nearly straight on a lower rung, the other knee bent to about a right angle on a rung one or two higher', 'ladder at roughly 70 to 75 degrees'] },
  props: ['ladder', 'wall'], params: { rungs: 'how many rungs the ladder has (default 13)', wall: 'draw the wall it leans on (default true)' },
  window: [400, 440], samples: [0, 0.4, 0.8, 1.2, 1.6, 2.0, 2.4, 3.2, 4.0, 4.8], contactFrom: 0, contactTo: 4.8,
  draw(g, t, { looks, rungs = 13, wall = true }) {
    const top = at(rungs + 0.7), rail = '#8a6638', W = 0.022 * H;
    if (wall) rect(g, '#22324e', top[0] + DEPTH + 2, top[1] - 40, 70, GY - top[1] + 40);
    seg(g, '#6e5230', W, at(-0.25, 0, 1), at(rungs + 0.7, 0, 1));
    for (let i = 1; i <= rungs; i++) seg(g, '#a07a48', W * 0.8, at(i), at(i, 0, 1));
    const L = Object.fromEntries(Object.keys(MOVES).map((n) => [n, limb(n, t)]));
    // Feet land on the middle of a rung; the right hand holds the near rail and the left the far one. A moving limb swings clear.
    const where = (n) => n.startsWith('foot') ? at(L[n].rung, 0.05 * H * L[n].lift, 0.5) : at(L[n].rung, 0.03 * H * L[n].lift, n === 'handL' ? 1 : 0);
    const hip = at((START.footL + START.footR) / 2 + 2 * t / CYCLE + HIP, OUT);
    const leg = (n) => { const p = where(n); return legTo((p[0] - hip[0]) / H, (p[1] - hip[1]) / H); };
    let pose = { yaw: 90, lean: 14, legR: leg('footR'), legL: leg('footL'), armR: [80, 8, 20], armL: [80, 8, 20] };
    pose = reach(pose, 'R', where('handR'), 0, 0, H, { hipAt: hip }); pose = reach(pose, 'L', where('handL'), 0, 0, H, { hipAt: hip });
    const j = fig(g, 0, 0, H, pose, looks[0], { hipAt: hip });
    seg(g, rail, W, at(-0.25), at(rungs + 0.7));   // the near rail, in front of him
    const miss = Math.max(0, ...Object.keys(MOVES).filter((n) => !L[n].moving).map((n) => { const p = where(n); return Math.hypot(j[n][0] - p[0], j[n][1] - p[1]) / H; }));
    return { ...j, miss };
  },
};
