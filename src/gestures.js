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

// ---- The one who knows, when he is not angry. The same man explains with passion, looks closely, counts his points off,
// waits and wonders; a scene that only ever plays pressPoint() and holdBack() shows a man who is nothing but frustrated.
const sm = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
const at = (p, dx, dy) => [p[0] + dx, p[1] + dy];
const gapTo = (pose, hand, target) => { const h = measure(pose)[hand]; return Math.hypot(h[0] - target[0], h[1] - target[1]); };

// Passion: explaining something he loves. Turned half to the viewer so both arms show: chest open, head up, the arms
// thrown open wide with the palms up, hands to shoulder height, then gathered in to the chest and opened again, one arm a
// little behind the other, the knees dipping as they gather. No two openings are the same size.
export function enthuse(t) {
  const a = 0.5 + 0.5 * Math.sin(TAU * t / 1.7), b = 0.5 + 0.5 * Math.sin(TAU * t / 1.7 - 0.8), v = 0.7 + 0.3 * Math.sin(t * 0.9 + 0.4);
  const A = a * v, B = b * v, dip = 5 * (1 - a);
  return { yaw: 34, lean: 2 + 3 * A, curl: -4 - 7 * A, legR: [6 + dip, 14, 3 + 2 * dip], legL: [-4 + dip, 14, 3 + 2 * dip],
    armR: [28 + 22 * A, 16 + 62 * A, 128 - 78 * A, 10 + 40 * A], armL: [26 + 20 * B, 16 + 60 * B, 130 - 80 * B, 10 + 38 * B] };
}

// Curiosity over a thing in the hand: it is brought up in front of the eyes and the head bows to it, the other hand comes
// up beside it and a finger runs along it. Every 3.1 s he looks up from it, the thing lowered a little, and goes back in.
// Returns the pose; examineAt(t) also says where the thing is held, for whoever draws it.
export function examine(t) {
  const u = ((t % 3.1) + 3.1) % 3.1, up = sm((u - 2.2) / 0.3) - sm((u - 2.85) / 0.25);   // 1 while he looks up from it
  const base = { yaw: 76, lean: 6 - 3 * up, curl: 15 - 12 * up + 1.5 * Math.sin(t * 2.2), legR: [5, 8, 3], legL: [-4, 8, 2], armR: [40, 10, 110], armL: [50, 10, 120] };
  const m = measure(base), held = at(m.head, 0.15 + 0.02 * up, 0.05 + 0.09 * up), trace = at(held, -0.035 + 0.03 * Math.sin(t * 3.3) * (1 - up), 0.075 + 0.02 * up);
  return reach(reach(base, 'L', held, 0, 0, 1), 'R', trace, 0, 0, 1);
}

// Detail: counting his points off. One hand is held flat in front of the chest and the other comes down on it once for each
// point, three points, the eyes on the hands; then he looks up at whoever he is telling, hands still, before the next three.
const COUNTS = [0.35, 0.85, 1.35];
export function countOff(t) {
  const u = ((t % 2.6) + 2.6) % 2.6, tap = Math.max(...COUNTS.map((c) => Math.exp(-1 * ((u - c) / 0.075) ** 2))), up = sm((u - 1.6) / 0.25) - sm((u - 2.4) / 0.2);
  const n = COUNTS.filter((c) => u > c).length;
  const base = { yaw: 70, lean: 4 - 2 * up, curl: 11 - 9 * up, legR: [5, 9, 3], legL: [-4, 9, 2], armR: [30, 12, 95], armL: [30, 12, 95] };
  const m = measure(base), flat = at(m.neck, 0.16 + 0.012 * n, 0.15), finger = at(flat, -0.02, -0.035 - 0.075 * (1 - tap) * (1 - 0.6 * up));
  return reach(reach(base, 'L', flat, 0, 0, 1), 'R', finger, 0, 0, 1);
}
export const countOffGap = (t) => { const u = ((t % 2.6) + 2.6) % 2.6; return COUNTS.some((c) => Math.abs(u - c) < 0.017) ? (() => { const p = countOff(t), m = measure(p); return Math.max(0, Math.hypot(m.handR[0] - m.handL[0], m.handR[1] - m.handL[1]) - 0.045); })() : 0; };

// Patience: waiting his turn. Upright, weight even, the hands clasped in front just above the belt with the elbows a
// little bent, a slow breath, a small nod now and then, the weight moved from one foot to the other every few seconds.
const clasp = (pose) => at(measure(pose).hip, 0.085, -0.045);
export function waitFor(t, seed = 0) {
  const br = Math.sin(TAU * t / 3.2 + seed), nod = Math.exp(-1 * ((((t + seed) % 2.9) - 1.9) / 0.22) ** 2), w = Math.sin(TAU * t / 5.6 + seed * 2);
  const base = { yaw: 64, lean: 1 - 0.8 * br, curl: 2 - 1.5 * br + 7 * nod, legR: [3 + 2 * w, 9, 2 + 3 * Math.max(0, w)], legL: [-2 + 2 * w, 9, 2 + 3 * Math.max(0, -w)], armR: [16, 3, 40], armL: [16, 3, 40] };
  const c = clasp(base);
  return reach(reach(base, 'R', c, 0, 0, 1), 'L', c, 0, 0, 1);
}
export const waitGap = (t) => { const p = waitFor(t), c = clasp(p); return Math.max(gapTo(p, 'handR', c), gapTo(p, 'handL', c)); };

// Wondering at something in front of him: the elbow down by the ribs and the forearm straight up to the chin, the other
// forearm across the body with its hand under that elbow, the head on one side, the weight on the back leg. A finger taps
// the chin; every 3.4 s the hand comes away and up with a thought, and goes back.
export function ponder(t) {
  const u = ((t % 3.4) + 3.4) % 3.4, idea = sm((u - 2.3) / 0.22) - sm((u - 2.95) / 0.3), tapp = (1 - idea) * Math.max(0, Math.sin(TAU * 2.3 * t)) * (Math.sin(t * 0.9) > 0 ? 1 : 0);
  const base = { yaw: 66, lean: -2 + 3 * idea, curl: 7 - 7 * idea + 1.5 * Math.sin(t * 0.7), legR: [9, 10, 4], legL: [-4, 10, 2], armR: [34, 6, 152, 6], armL: [10, 4, 95, 4] };
  const m = measure(base), chin = at(m.head, 0.045 + 0.09 * idea, 0.082 - 0.012 * tapp - 0.1 * idea);
  const p = rest(base, 'R', chin), e = measure(p).elbowR;
  return rest(p, 'L', at(e, -0.005, 0.03));
}
export const ponderGap = (t) => { const p = ponder(t), m = measure(p); return Math.max(0, Math.hypot(m.handL[0] - m.elbowR[0], m.handL[1] - m.elbowR[1]) - 0.045); };

// Listening: the ball is in the other court. Stood easy and turned to the speaker, the arms down, the head a little
// forward; a nod when a point lands, the weight shifting now and then. Never still, never busy.
export function listen(t, seed = 0) {
  const nod = Math.exp(-1 * ((((t + seed * 1.3) % 2.3) - 1.4) / 0.2) ** 2), w = Math.sin(TAU * t / 4.8 + seed * 2), br = Math.sin(TAU * t / 3 + seed);
  return { yaw: 80, lean: 2 - 0.8 * br, curl: 3 + 7 * nod, legR: [3 + 2 * w, 8, 2 + 3 * Math.max(0, w)], legL: [-2 + 2 * w, 8, 2 + 3 * Math.max(0, -w)],
    armR: [5 + 1.5 * br, 10, 14], armL: [-3 - 1.5 * br, 10, 11] };
}
