// A loose part swings. Anything hinged or hanging on a figure (a hat's lid, hair, a flap, a strap) is never switched from one
// position to another: it is a weight on a spring. Sent to a new rest position it goes past it and settles, and a jolt sets
// it flapping. The picture still depends on t alone: each event's answer is written out in closed form and they are added up.
//
//   const lid = swing(16, [[1.1, 78], [1.55, 'kick', 14], [6.95, 16]]);   // the rest position, then events in order of time:
//   lid(t)                                                                //   [when, new rest] or [when, 'kick', size]
//
// A frightened or shivering wearer's loose part trembles: [from, 'tremble', size, until] shakes it irregularly about wherever
// it is, by up to size either way, so that it is never held pointing one way. It still bounces off its stop.
//
// hz: swings a second. damp: 0 rings for ever, 1 does not swing at all. settle: seconds after which an event's motion is
// exactly over, so that a loop whose last event is at least that long before its end closes on the pose it began with.
// stop: [lowest, highest], what the part comes up against (a lid against its hat): it bounces off and never goes through.
export function swing(rest, events, { hz = 2.5, damp = 0.32, settle = 0.9, stop = [-Infinity, Infinity] } = {}) {
  const w = 2 * Math.PI * hz, wd = w * Math.sqrt(1 - damp * damp), k = damp / Math.sqrt(1 - damp * damp);
  const fade = (u) => { const x = Math.max(0, Math.min(1, (u - 0.8 * settle) / (0.2 * settle))); return 1 - x * x * (3 - 2 * x); };
  const ring = (u) => Math.exp(-damp * w * u) * fade(u);
  const step = (u) => (u <= 0 ? 0 : 1 - ring(u) * (Math.cos(wd * u) + k * Math.sin(wd * u)));   // 0 to 1, going past 1 on the way
  const kick = (u) => (u <= 0 ? 0 : ring(u) * Math.sin(wd * u));
  // Two shakes that never fall into step (slow enough to be seen at 30 frames a second) and a drift under them: irregular,
  // but the same at the same t every time.
  const shake = (t) => 0.45 * Math.sin(2 * Math.PI * 5.3 * t) + 0.3 * Math.sin(2 * Math.PI * 7.1 * t + 1.3) + 0.25 * Math.sin(2 * Math.PI * 1.7 * t + 0.6);
  const ramp = (u) => { const x = Math.max(0, Math.min(1, u / 0.15)); return x * x * (3 - 2 * x); };
  let at = rest;
  const parts = events.map(([when, to, size, until]) => {
    if (to === 'tremble') return [0, size, (t) => ramp(t - when) * ramp(until - t) * shake(t)];
    if (to === 'kick') return [when, size, kick];
    const part = [when, to - at, step]; at = to; return part;
  });
  return (t) => {
    const v = parts.reduce((sum, [when, size, f]) => sum + size * f(t - when), rest);
    return v < stop[0] ? 2 * stop[0] - v : v > stop[1] ? 2 * stop[1] - v : v;
  };
}
