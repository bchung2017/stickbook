// The introduction: one repeatable sequence for bringing a major character into a film. It is data (INTRO) played by
// one function (drawIntro), so every introduction has the same shape and only the person changes.
//
// Each beat names its production elements:
//   seconds  how long it lasts
//   cut      true: a hard cut into this beat. false: it continues from the one before
//   camera   on: what is centred ('detail' = the action's focus point, 'figure' = the whole person),
//            zoom: figure heights that fill the frame's height are 1 / zoom, push: zoom gained over the beat
//   light    'scene': the place they are in. 'card': the place drains to a flat field of the character's colour
//   action   'run': the character's signature action plays. 'freeze': it stops on its strongest frame
//   text     what is written: nothing, or the name and the role line
// Approved by the operator. Change the beats only with a new review of the rendered samples.
export const INTRO = [
  { beat: 'detail', seconds: 0.8, cut: true, camera: { on: 'detail', zoom: 2.6, push: 0.1 }, light: 'scene', action: 'run', text: null },
  { beat: 'work', seconds: 1.2, cut: true, camera: { on: 'figure', zoom: 1.0, push: 0.03 }, light: 'scene', action: 'run', text: null },
  { beat: 'hold', seconds: 2.2, cut: false, camera: { on: 'figure', zoom: 1.03, push: 0.07 }, light: 'card', action: 'freeze', text: ['name', 'role'] },
];
export const INTRO_SECONDS = INTRO.reduce((n, b) => n + b.seconds, 0);

import { play } from '../src/play.js';

const clamp01 = (x) => Math.min(1, Math.max(0, x)), smooth = (x) => { x = clamp01(x); return x * x * (3 - 2 * x); };
const shade = (hex, k) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
const BONE = '#f8e3c4', AMBER = '#fda22d', NIGHT = '#091932';

// who: { name, role, color, look, action, params, focus, freezeAt }
//   action: a stickbook action. focus: which point the action reports to centre the detail on (default 'handR').
//   freezeAt: the action time to stop on (default 0). role: one line, and only what a source supports.
// scene(g, W, H, groundY): draws the place behind the figure; optional.
// The subject and the words stay above the caption line at 68% of the frame.
export function drawIntro(g, t, who, { W = 1080, H = 1920, scene = null, measure = null } = {}) {
  let i = 0, t0 = 0;
  while (i < INTRO.length - 1 && t >= t0 + INTRO[i].seconds) t0 += INTRO[i++].seconds;
  const beat = INTRO[i], k = clamp01((t - t0) / beat.seconds);
  const holdAt = INTRO_SECONDS - INTRO[INTRO.length - 1].seconds, freezeAt = who.freezeAt ?? 0;
  const at = beat.action === 'freeze' ? freezeAt : freezeAt - (holdAt - t);   // the action arrives at its frozen frame exactly as the hold begins
  const groundY = 0.5 * H, FH = 0.26 * H, place = { x: W / 2, y: groundY, H: FH, looks: [{ ...who.look, coat: who.look?.coat || who.color }], ...who.params };
  const period = who.action.loop && who.action.duration ? who.action.duration : null;
  const time = period ? ((at % period) + period) % period + (who.keepCount ? Math.floor(at / period) * period : 0) : Math.max(0, at);

  // Camera: centre the detail or the figure at 40% of the frame height, at this beat's zoom.
  const scratch = measure || (typeof document !== 'undefined' ? document.createElement('canvas').getContext('2d') : null);
  const out = play(scratch, who.action, time, place), focus = out[who.focus || 'handR'] || [W / 2, groundY - FH / 2];
  const target = beat.camera.on === 'detail' ? focus : [W / 2, groundY - FH * 0.5];
  const zoom = (beat.camera.zoom + beat.camera.push * smooth(k)) * (beat.camera.on === 'detail' ? 1 : 1.6);
  const card = beat.light === 'card' ? smooth((t - t0) / 0.3) : 0;

  g.save();
  g.fillStyle = NIGHT; g.fillRect(0, 0, W, H);
  g.translate(W / 2, (beat.camera.on === 'detail' ? 0.4 : 0.36) * H); g.scale(zoom, zoom); g.translate(-target[0], -target[1]);
  if (scene) scene(g, W, H, groundY);
  else { g.fillStyle = '#0d2140'; g.fillRect(-W, -H, 3 * W, H + groundY); g.fillStyle = '#16305a'; g.fillRect(-W, groundY, 3 * W, 2 * H); }
  if (card) {   // the place drains away; the ground stays as a darker band so the figure still stands on something
    g.globalAlpha = card;
    g.fillStyle = shade(who.color, 0.42); g.fillRect(-W, -H, 3 * W, 4 * H);
    g.fillStyle = shade(who.color, 0.3); g.fillRect(-W, groundY, 3 * W, 3 * H);
    g.globalAlpha = 1;
  }
  play(g, who.action, time, place);
  g.restore();

  if (beat.text) {
    const a = smooth((t - t0 - 0.2) / 0.25), b = smooth((t - t0 - 0.45) / 0.25), font = '"Montserrat", "Inter Display", "Inter", sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    g.globalAlpha = a; g.fillStyle = BONE; g.font = `800 ${Math.round(0.062 * W * Math.min(1, 15 / who.name.length))}px ${font}`;
    g.fillText(who.name.toUpperCase(), W / 2, 0.625 * H + 14 * (1 - a));
    g.fillStyle = AMBER; g.fillRect(W / 2 - 0.09 * W * a, 0.637 * H, 0.18 * W * a, 5);
    g.globalAlpha = b; g.font = `600 ${Math.round(0.034 * W)}px ${font}`;
    g.fillText(who.role, W / 2, 0.668 * H + 10 * (1 - b));
    g.globalAlpha = 1;
  }
  return { beat: beat.beat };
}
