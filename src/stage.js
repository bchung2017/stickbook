// What is on the stage stays on it. Two rules, and the code that keeps them:
//
//   Nothing spawns. A thing or a person that is in the picture came from somewhere the viewer saw: it was there when the cut
//   began, it came in over an edge of the frame or through a door, or it was taken from where it lay. It goes the same ways.
//   It keeps one id all the time, and is drawn at every moment, in whatever state it is in (route()).
//
//   Going behind is part of the thing. Someone who starts in front of a door and ends behind it changes what hides him: the
//   flag for it is a character whose occlusion is different at the end from what it was at the start. He and the door are then
//   one thing, drawn together by passage(), and never a figure painted over or under a door that is painted by itself.
//
// Both are checked, not trusted: audit() reads what was on the stage at every frame and says what broke them.

// ---- Where a thing is at time u. legs: [[until, (k, u) => ({ x, y, rot, w, h, ... })], ...], k running 0 to 1 over each leg. Each
// leg must begin where the one before it ends; audit() reports a jump.
export function route(u, legs, from = 0) {
  let t0 = from;
  for (const [until, f] of legs) { if (u < until || until === Infinity) return f(until === Infinity ? 0 : Math.min(1, Math.max(0, (u - t0) / (until - t0 || 1))), u); t0 = until; }
  return legs.at(-1)[1](1, u);
}

// ---- A lot of something, as a mound: where each of n things lies, far to near, so that they are painted in this order. x: the middle;
// floor: what it stands on; w, h: how wide and how high the whole heap is; lie: how far round each may be turned (radians).
// Only for a scene that is already a mess (a book burning, a wreck): there many things are a mountain, never a row. Never in a calm one.
export function mound(n, { x, floor, w, h, lie = 0.9, seed = 7 }) {
  let s = seed; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, out = [];
  for (let i = 0; i < n; i++) { const up = 1 - Math.sqrt(1 - (i + 0.5) / n), half = (w / 2) * (1 - up) ** 0.8, k = 2 * r() - 1; out.push({ x: x + half * k, y: floor - h * up * (1 - 0.16 * k * k) - 10 * r(), rot: lie * (2 * r() - 1), pick: r() }); }
  return out.sort((a, b) => a.y - b.y);
}

// ---- A doorway and everyone who goes through it, as one thing.
// door: { id, x, y, w, floor, open (0 shut, 1 open), hinge: 'left' | 'right' (where the leaf is when it is open), thin (the leaf's
//   width then), beyond(g) painting what is seen through it, leaf(g, x, w) painting the leaf w wide from x, frame(g)? }
// people: [{ parts, where }], parts from figureParts() or interact(), where being
//   'here'             on this side of the wall: in front of all of it
//   'beyond'           through it: seen in the opening only, behind the leaf, and not at all once the door is shut
//   'left' | 'right'   coming out past that jamb: still hidden behind the wall on that side, in front of everything else
// Give the door's layers a depth with z (default -500, at the back wall). Change `where` only while the whole of him is in the
// opening: audit() reports it otherwise.
export function passage(g, door, people = [], z = -500) {
  const { x, y, w, floor } = door, h = floor - y, lw = w + ((door.thin ?? w * 0.17) - w) * door.open, lx = door.hinge === 'right' ? x + w - lw : x;
  const clip = (x0, x1, f) => () => { g.save(); g.beginPath(); g.rect(x0, y - 4000, x1 - x0, h + 4000); g.clip(); f(); g.restore(); };
  const m = g.getTransform?.(), at = (px, py) => [m.a * px + m.c * py + m.e, m.b * px + m.d * py + m.f], box = m && globalThis.STAGE ? [...at(x, y), ...at(x + w, floor)] : null;
  const parts = [{ part: 'beyond', z: z, draw: () => { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); door.beyond(g); g.restore(); } },
    { part: 'leaf', z: z + 2, seen: { id: door.id, kind: 'door', box }, draw: () => door.leaf(g, lx, lw) }];
  if (door.frame) parts.push({ part: 'frame', z: z + 3, draw: () => door.frame(g) });
  const gap = door.hinge === 'right' ? [x, lx] : [x + lw, x + w];   // what the leaf leaves open
  for (const q of people) {
    const where = q.where || 'here', list = q.parts.flat(Infinity).sort((a, b) => a.z - b.z), seen = (p) => (p.seen ? { ...p.seen, where, door: door.id, shut: door.open <= 0.001 } : p.seen);
    if (where === 'here') parts.push(...list.map((p) => ({ ...p, seen: seen(p) })));
    else if (where === 'beyond') { if (door.open > 0.001) list.forEach((p, i) => parts.push({ ...p, seen: seen(p), z: z + 1 + i / 1e3, draw: clip(Math.max(x, gap[0]), Math.min(x + w, gap[1]), p.draw) })); else list.forEach((p, i) => p.seen && parts.push({ part: p.part, z: z + 1 + i / 1e3, seen: seen(p), draw() {} })); }
    else parts.push(...list.map((p) => ({ ...p, seen: seen(p), draw: where === 'right' ? clip(x - 9000, x + w, p.draw) : clip(x, x + 9000, p.draw) })));
  }
  return parts;
}

// ---- The check. Set globalThis.STAGE = [] before a frame; what paint() paints is noted in it, in order. audit() takes one such list
// for each frame of a cut and returns what is wrong, in words.
export const note = (seen) => { globalThis.STAGE?.push(seen); };
const EDGE = 14, JUMP = 90, GROW = 60;   // px on a 1080 by 1920 frame: near enough to an edge; too far, or too much bigger, for one frame
export function audit(frames, { W = 1080, H = 1920, fps = 30 } = {}) {
  const bad = [], said = new Set(), say = (key, t, s) => { if (!said.has(key)) { said.add(key); bad.push(`${(t / fps).toFixed(2)} s: ${s}`); } };
  const look = frames.map((f) => { const ids = new Map(); f.forEach((s, i) => { if (!s.id) { say('noid' + s.kind, 0, `a ${s.kind} with no id: nothing can say whether it is the same one a moment later`); return; } const e = ids.get(s.id); if (e) { e.max = i; } else ids.set(s.id, { ...s, min: i, max: i }); }); return ids; });
  const off = (b) => !b || b[0] < EDGE || b[1] < EDGE || b[2] > W - EDGE || b[3] > H - EDGE, hid = (e) => e.where === 'beyond' || e.where === 'left' || e.where === 'right';
  for (const id of new Set(look.flatMap((l) => [...l.keys()]))) {
    let last = null;
    look.forEach((l, t) => {
      const e = l.get(id), was = t ? look[t - 1].get(id) : null;
      if (e && !was && t && !off(e.box) && !hid(e)) say(`in${id}`, t, `"${id}" appears in the middle of the picture`);
      if (!e && was && !off(was.box) && !(was.where === 'beyond' && was.shut)) say(`out${id}`, t, `"${id}" is gone from the middle of the picture${was.where === 'beyond' ? ' before the door has shut on it' : ''}`);
      if (e && was && e.box && was.box && e.kind !== 'figure') {
        const c = (b) => [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2], [a, b] = [c(e.box), c(was.box)], far = Math.hypot(a[0] - b[0], a[1] - b[1]), more = Math.max(Math.abs((e.box[2] - e.box[0]) - (was.box[2] - was.box[0])), Math.abs((e.box[3] - e.box[1]) - (was.box[3] - was.box[1])));
        if (far > JUMP) say(`jump${id}`, t, `"${id}" jumps ${Math.round(far)} px in one frame`); if (more > GROW) say(`grow${id}`, t, `"${id}" changes size by ${Math.round(more)} px in one frame`);
      }
      if (e && was && e.door && was.door && e.where !== was.where) {
        const d = l.get(e.door)?.box; if (d && e.box && (e.box[0] < d[0] - EDGE || e.box[2] > d[2] + EDGE)) say(`side${id}`, t, `"${id}" goes from "${was.where}" to "${e.where}" while part of it is outside the opening of "${e.door}"`);
      }
      if (e) last = e;
    });
  }
  // In front of a thing and later behind it, or the other way, without being one thing with it. Whoever has hold of a thing may take
  // it from behind him to before him, and a thing that has been clear of him may come back on either side; a door stays where it is.
  const over = (a, b) => a && b && a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3], rel = new Map();
  look.forEach((l, t) => { const all = [...l.entries()]; for (const [i, a] of all) if (a.kind === 'figure') for (const [j, b] of all) { if (b.kind === 'figure' || a.door === j) continue;
    const r = a.min > b.max ? 'in front of' : a.max < b.min ? 'behind' : null, k = `${i}|${j}`, apart = !over(a.box, b.box); if (apart) { if (b.kind === 'thing') rel.delete(k); continue; } if (a.holds === j) { rel.delete(k); continue; } if (!r) continue; const was = rel.get(k); if (was && was !== r) say(`flip${k}`, t, `"${i}" was ${was} "${j}" and is now ${r} it: they are one thing (passage(), or interact())`); rel.set(k, r); } });
  return bad;
}
