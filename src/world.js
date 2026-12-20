// Contact first. A world is entities with components; one entity per group of touching things is the root (its
// placement is authored), and every other body is solved backwards from the points where it touches something already
// solved. Nobody types a distance between two people: where a follower stands, how far it leans and where its limbs go
// all come out of the contact. Every link is measured afterwards; a miss is reported, never hidden.
//
// Components:
//   body:   { H, look }                      a stick figure
//   root:   { x, pose, hands?: { R, L } }    placed by hand; hands are world points it reaches for as best it can
//   lying:  { hipAt, rot, pose }             a root that is lying down
//   stand:  { dir, pose: (lean) => pose, leans: [...], prefer }   follower on its feet: stands `prefer` body heights
//           short of what it holds, facing dir, and leans (in the order given) until its arms can reach
//   trail:  { pose }                         follower hanging from its hands with its heels on the ground (dragged)
//   sockets:{ name: [x, y] }                 named points on a thing (a lever's end, a chair's seat)
// Links:   link('b.handR', 'a.handR')  means b's right hand holds a's right hand; a must be solved before b.
import { stick, reach, face, legTo, footAt, frac, fig } from './kit.js';

const ARM = 0.30;   // upper arm + forearm, in body heights (stick.js P.upper + P.fore)
const d2 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const place = (e) => (e.hipAt ? { hipAt: e.hipAt, rot: e.rot || 0 } : {});
const joints = (e) => stick(null, e.x || 0, e.y || 0, e.body.H, e.pose, '#000', { measure: true, ...place(e) });

// A walk whose hip height is given, so a figure can step while squatting or bent to a load.
export function stepping(ph, lean, stride, hip) {
  const r = 0.3 * stride, R = footAt(frac(ph), stride, 0.6, r, -r, 0.05), L = footAt(frac(ph + 0.5), stride, 0.6, r, -r, 0.05);
  return { yaw: 90, lean, legR: legTo(R[0], hip - R[1]), legL: legTo(L[0], hip - L[1]), armR: [0, 8, 10], armL: [0, 8, 10] };
}

export function world(ground) {
  const ents = {}, links = [];
  const get = (ref) => { const [id, k] = ref.split('.'); const e = ents[id]; return e.sockets?.[k] || e.joints?.[k]; };
  const targets = (id) => {   // what this entity's hands hold, once the other end is solved
    const t = {};
    for (const l of links) { const [from, k] = l.from.split('.'); if (from === id && ents[l.to.split('.')[0]].done) t[k === 'handR' ? 'R' : 'L'] = get(l.to); }
    return t;
  };
  const reachAll = (e, t) => { for (const s of ['R', 'L']) if (t[s]) e.pose = reach(e.pose, s, t[s], e.x || 0, e.y || 0, e.body.H, place(e)); };

  function solveStand(e, t) {
    const H = e.body.H, s = e.stand, ref = t.R || t.L;
    let best = null;
    for (const lean of s.leans) for (let d = 0.02; d <= 0.7; d += 0.01) {
      const x = ref[0] - s.dir * d * H, pose = face(s.pose(lean), s.dir);
      const m = stick(null, x, ground, H, pose, '#000', { measure: true }), n = m.neck, h = m.hip, len = d2(n, h) || 1;
      const sh = [n[0] + (h[0] - n[0]) / len * 0.043 * H, n[1] + (h[1] - n[1]) / len * 0.043 * H];   // the shoulders sit a little below the neck
      const need = Math.max(...Object.values(t).map((p) => d2(sh, p))) / H;
      const cost = Math.max(0, need - ARM * 0.96) * 100 + Math.abs(lean - s.leans[0]) * 0.004 + Math.abs(d - s.prefer);
      if (!best || cost < best.cost) best = { cost, x, pose };
    }
    e.x = best.x; e.y = ground; e.pose = best.pose;
    reachAll(e, t);
  }
  function solveTrail(e, t) {
    const H = e.body.H, key = t.R ? 'handR' : 'handL', G = t.R || t.L, pose = e.trail.pose;
    const at = (rot) => stick(null, 0, 0, H, pose, '#000', { measure: true, hipAt: [0, 0], rot });
    let lo = 20, hi = 90, m;
    for (let i = 0; i < 24; i++) {   // flatter (rot nearer 90) until the heels are on the ground with the hand at G
      const rot = (lo + hi) / 2; m = at(rot);
      if (Math.max(m.footR[1], m.footL[1]) - m[key][1] > ground - m.W / 2 - G[1]) lo = rot; else hi = rot;
    }
    e.rot = (lo + hi) / 2; m = at(e.rot);
    e.hipAt = [G[0] - m[key][0], G[1] - m[key][1]]; e.pose = pose;
    reachAll(e, t);
  }

  return {
    ents,
    add(id, c) { ents[id] = { id, ...c }; return this; },
    link(from, to) { links.push({ from, to }); return this; },
    solve() {
      for (const e of Object.values(ents)) {
        if (e.root) { e.x = e.root.x; e.y = ground; e.pose = e.root.pose; if (e.root.hands) reachAll(e, e.root.hands); e.joints = joints(e); e.done = true; }
        else if (e.lying) { Object.assign(e, { hipAt: e.lying.hipAt, rot: e.lying.rot, pose: e.lying.pose }); e.joints = joints(e); e.done = true; }
        else if (!e.stand && !e.trail) e.done = true;   // a thing with sockets only
      }
      for (let pass = 0, moved = true; moved && pass < 8; pass++) {
        moved = false;
        for (const e of Object.values(ents)) {
          if (e.done) continue;
          const t = targets(e.id);
          if (!t.R && !t.L) continue;
          if (e.stand) solveStand(e, t); else solveTrail(e, t);
          e.joints = joints(e); e.done = moved = true;
        }
      }
      // Every link, measured: how far apart the two ends really are, in body heights of the one holding on.
      this.miss = Math.max(0, ...links.filter((l) => get(l.from)).map((l) => d2(get(l.from), get(l.to)) / ents[l.from.split('.')[0]].body.H));
      return this;
    },
    draw(g, order) { for (const id of order) { const e = ents[id]; fig(g, e.x || 0, e.y || 0, e.body.H, e.pose, e.body.look, place(e)); } return this; },
  };
}
