// Body language: poses for how a person carries himself while he stands, as functions of time. They are poses, not
// drawings, so a scene can blend from one into the next (mix() in kit.js) and an action can play one on its own.
// All face right, three-quarters to the viewer, so both elbows show; face() or `mirror` turns them.
import { stick, reach } from './stick.js';

const TAU = Math.PI * 2, D = Math.PI / 180;
const HIP_ARM = [-20, 42, 52, -40];   // elbow out to the side and a little back, forearm back in to the waist
const measure = (pose) => stick(null, 0, 0, 1, pose, '#000', { measure: true });

// Where a hand rests on the figure's own body, in body heights on screen: the waist on that side, or the front of the belly.
export function waist(pose, side) { const m = measure(pose); return [m.hip[0] + side * 0.062 * Math.cos((pose.yaw ?? 90) * D), m.hip[1] - 0.055]; }
export function belly(pose) { const m = measure(pose), k = 0.36; return [m.hip[0] + (m.neck[0] - m.hip[0]) * k + 0.04 * Math.sin((pose.yaw ?? 90) * D), m.hip[1] + (m.neck[1] - m.hip[1]) * k]; }
// How far the hands are from where they rest (body heights): [right, left], null for a hand that rests on nothing.
export function rests(pose, on) {
  const m = measure(pose), gap = (h, t) => t ? Math.hypot(h[0] - t[0], h[1] - t[1]) : null;
  return [gap(m.handR, on.R === 'waist' ? waist(pose, 1) : on.R === 'belly' ? belly(pose) : null), gap(m.handL, on.L === 'waist' ? waist(pose, -1) : null)];
}

// Put the hand on `side` at a screen point (body heights from the feet) by searching the shoulder swing and the elbow bend;
// the arm's sideways angles stay as posed, so an elbow that points out keeps pointing out.
function rest(pose, side, target) {
  const key = side === 'R' ? 'armR' : 'armL', hand = side === 'R' ? 'handR' : 'handL', [, out, , fore] = pose[key];
  const cost = (f, b) => { const h = measure({ ...pose, [key]: [f, out, b, fore] })[hand]; return (h[0] - target[0]) ** 2 + (h[1] - target[1]) ** 2; };
  let [f0, b0] = pose[key], best = cost(f0, pose[key][2]); b0 = pose[key][2];
  for (const step of [8, 2, 0.5]) for (let again = true; again;) {
    again = false;
    for (const [df, db] of [[step, 0], [-step, 0], [0, step], [0, -step]]) { const c = cost(f0 + df, b0 + db); if (c < best - 1e-9) { best = c; f0 += df; b0 += db; again = true; } }
  }
  return { ...pose, [key]: [f0, out, b0, fore] };
}
const onHips = (p, sides = ['R', 'L']) => sides.reduce((q, s) => rest(q, s, waist(q, s === 'R' ? 1 : -1)), p);

// Hands on hips: feet apart, chest out, chin up, rocking a little on the heels.
export function akimbo(t, seed = 0) {
  const r = Math.sin(t * 1.1 + seed), c = Math.sin(t * 0.8 + 1 + seed * 2);
  return onHips({ yaw: 40, lean: -5 + 1.4 * r, curl: -8 + 2 * c, legR: [3, 15, 2], legL: [-3, 15, 2], armR: [...HIP_ARM], armL: [...HIP_ARM] });
}

// Laughing at someone: the head thrown back and shaking, the trunk arched away, one hand on the belly and the other on the
// hip, the whole body bouncing on the knees. It comes in bursts, about four beats a second, swelling and easing every 2.4 s.
export function laugh(t) {
  const b = Math.sin(TAU * 4.2 * t), e = 0.62 + 0.38 * Math.sin(TAU * t / 2.4 - 0.6), q = e * (0.5 + 0.5 * b);
  const p = { yaw: 40, lean: -9 - 4 * e + 1.6 * b * e, curl: -17 - 7 * e + 5 * b * e, legR: [4 + 2 * q, 15, 3 + 6 * q], legL: [-2 + 2 * q, 15, 3 + 6 * q],
    armR: [20, 8, 80], armL: [...HIP_ARM] };
  return onHips(reach(p, 'R', belly(p), 0, 0, 1), ['L']);
}

// Waving someone off: weight back, chin up, the far hand on the hip. The near hand is drawn up by its own shoulder and
// flicked out at him from the elbow, back of the hand first, twice, then held out a moment and let fall back: shoo, shoo.
const DRAWN = [40, 14, 122], FLICKED = [62, 12, 30];
export function waveOff(t) {
  const u = ((t % 1.1) + 1.1) % 1.1, sm = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
  const k = Math.max(sm((u - 0.06) / 0.12) - sm((u - 0.26) / 0.16), sm((u - 0.46) / 0.12) - sm((u - 0.8) / 0.26));   // out fast, back slower, twice
  const arm = DRAWN.map((v, i) => v + (FLICKED[i] - v) * k);
  return onHips({ yaw: 72, lean: -9 - 2 * k, curl: -10 - 3 * k, legR: [7, 12, 3], legL: [-5, 12, 3], armR: arm, armL: [...HIP_ARM] }, ['L']);
}

// Pressing a point on someone who is not listening: weight on the front foot, leaning in, the far hand held up with the
// evidence, the near forearm out at the waist, palm up, beating out each word in small quick strokes close to the body. Every
// 2.6 s he checks himself: straightens, the hand stops and drops halfway, a breath; then he leans in and starts again.
export function pressPoint(t) {
  const u = ((t % 2.6) + 2.6) % 2.6, sm = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
  const k = u < 1.8 ? sm(u / 0.3) : 1 - sm((u - 1.8) / 0.25) + sm((u - 2.35) / 0.25) * 0;   // 1 while pressing, 0 while he checks himself
  const beat = Math.sin(TAU * 3.4 * t), b = k * (0.5 + 0.5 * beat);
  return { yaw: 84, lean: 2 + 7 * k + 1.2 * b, curl: 1 + 4 * k, legR: [3 + 11 * k, 6, 2 + 9 * k], legL: [-2 - 9 * k, 6, 2],
    armR: [6 + 12 * k + 5 * b, 10, 14 + 62 * k - 16 * b], armL: [6 + 42 * k, 10, 12 + 60 * k] };
}

// Holding it in: stood square and rigid, three-quarters on, the arms straight down and held away from the body, fists shut
// and shaking, chin a little down; one slow breath every 2.2 s lifts the chest and lets it go.
export function holdBack(t) {
  const br = Math.sin(TAU * t / 2.2), sh = Math.sin(TAU * 9 * t);
  return { yaw: 50, lean: 1.5 - 2 * br, curl: 3 - 3 * br, legR: [3, 13, 2], legL: [-3, 13, 2], armR: [-3 + 1.2 * sh, 24, 7 + 2 * sh], armL: [-5 - 1.2 * sh, 24, 8 - 2 * sh] };
}
