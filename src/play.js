// Plays an action. Every action is written in the coordinates of the film it came from (ground line y = 1090, its
// own figure height and anchor x), exactly as it was drawn there; play() maps that onto where you want it.
//   play(g, action, t, { x, y, H, mirror, looks, ...params })
// x, y: where the action's anchor stands on the ground. H: height of its main figure. mirror: flip left-right.
// looks: one look per actor (see stick.js), or omit for plain figures. Returns what the action reports (joints, prop
// ends, flags), with points mapped to your coordinates.
export const GY = 1090;

export function play(g, action, t, { x = 0, y = GY, H = action.film.H, mirror = false, looks = [], ...params } = {}) {
  const s = H / action.film.H, sx = mirror ? -s : s;
  g.save(); g.translate(x, y); g.scale(sx, s); g.translate(-action.film.x, -GY);
  const out = action.draw(g, t, { looks, ...params }) || {};
  g.restore();
  const map = (v) => Array.isArray(v) && typeof v[0] === 'number' ? [x + (v[0] - action.film.x) * sx, y + (v[1] - GY) * s, ...v.slice(2)] : v;
  return Object.fromEntries(Object.entries(out).map(([k, v]) => [k, map(v)]));
}
