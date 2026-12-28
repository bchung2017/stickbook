// A conversation is a volley: the ball is in one court at a time. Whoever has it speaks with his body; the other listens,
// nearly still, and answers only when it comes over. Two people gesturing at once is not a conversation, and one gesture
// looped for a whole scene is not a person: a turn is a phrase of gestures, each played once.
//
//   const P = volley([[0, 1.0], [1, 2.7], [0, 5.0]], { from: -0.6 });   // [who has the ball, until when (s)], in order
//   const [a, b] = converse(t, P, [{ say: explain, hear: listen }, { say: answer, hear: listen }]);
//
// A turn may carry its own gesture as a third entry, [who, until, say], so that a man does not say everything the same way.
// say(u, n): the pose u seconds into his turn (turn number n). hear(t, n): the pose while he listens to turn n.
import { mix, smooth } from './kit.js';

// pass: seconds a hand-over takes. The one giving up the ball finishes first; the one taking it starts a moment later.
// from: when the first turn began, if before 0 (a cut opens with the first speaker already under way).
export function volley(turns, { pass = 0.36, from = 0 } = {}) {
  const start = (n) => n ? turns[n - 1][1] : from, last = turns.length - 1;
  // How fully turn n is being spoken at t: 0 before it is taken up and after it is given away, 1 in between.
  const full = (n, t) => {
    const s = start(n), e = turns[n][1], taken = n === 0 || turns[n - 1][0] === turns[n][0], kept = n === last || turns[n + 1][0] === turns[n][0];
    const rise = n === 0 ? 1 : taken ? (t >= s ? 1 : 0) : smooth((t - s - 0.1 * pass) / (0.6 * pass));
    const fall = n === last ? 1 : kept ? (t < e ? 1 : 0) : 1 - smooth((t - e + 0.5 * pass) / (0.6 * pass));
    return rise * fall;
  };
  const now = (t) => { const n = turns.findIndex(([, until]) => t < until); return n < 0 ? last : n; };
  // For one speaker: which of his turns is on (or nearest), how far into it, and how fully he has the ball.
  const of = (who, t) => {
    const mine = turns.map((x, n) => n).filter((n) => turns[n][0] === who);
    if (!mine.length) return { n: -1, u: 0, k: 0, heard: now(t) };
    let n = mine[0], best = -1;
    for (const m of mine) { const k = full(m, t); if (k > best + 1e-9) { best = k; n = m; } }
    if (best <= 0) n = mine.find((m) => turns[m][1] > t) ?? mine.at(-1);   // listening: his next turn, or his last
    // Whose turn he is listening to: the one in play, or, while he is taking the ball or giving it up, the one before or
    // after his own, so that the way he listens never jumps at a hand-over.
    const cur = now(t), heard = cur !== n ? cur : Math.min(last, Math.max(0, t < start(n) + pass ? n - 1 : n + 1));
    return { n, u: t - start(n), k: Math.max(0, best), heard };
  };
  return { turns, start, now, of, who: (t) => turns[now(t)][0] };
}

// The poses of everyone in a volley at t. parts[i] = { say, hear }.
export function converse(t, V, parts) {
  return parts.map((part, who) => {
    const { n, u, k, heard } = V.of(who, t), say = (n >= 0 && V.turns[n][2]) || part.say;
    return k <= 0 ? part.hear(t, heard) : k >= 1 ? say(u, n) : mix(part.hear(t, heard), say(u, n), k);
  });
}

// One person's gestures in order, each played once from its own beginning and blended into the next:
//   phrase(u, [[1.2, enthuse], [2.6, countOff], [Infinity, waitFor]])     [until when, pose function of seconds into the beat]
export function phrase(u, beats, blend = 0.3) {
  let s = 0;
  for (let i = 0; i < beats.length; i++) {
    const [e, fn] = beats[i];
    if (u < e - blend / 2 || i === beats.length - 1) return fn(u - s);
    if (u < e + blend / 2) return mix(fn(u - s), beats[i + 1][1](u - e), smooth((u - e + blend / 2) / blend));
    s = e;
  }
}
