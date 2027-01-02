// What audit() (src/stage.js) has to catch and has to let through, on made-up stages.   node checks.mjs (npm run preview runs it)
import { audit, route } from './src/stage.js';
const at = (x, y, w = 80, h = 100) => [x - w / 2, y - h / 2, x + w / 2, y + h / 2], run = (n, f) => audit(Array.from({ length: n }, (_, t) => f(t)));
const book = (x, y, id = 'book') => ({ id, kind: 'thing', box: at(x, y) }), girl = (x, more = {}) => ({ id: 'girl', kind: 'figure', box: at(x, 800, 110, 380), ...more }), door = { id: 'door', kind: 'door', box: [22, 650, 178, 1010] };
const want = [
  ['a book that is there all along', run(9, (t) => [book(500 + 8 * t, 800)]), null],
  ['a book in from over the edge', run(9, (t) => (t < 3 ? [] : [book(1100 - 20 * (t - 3), 800)])), null],
  ['a book out of nowhere, in the hands', run(9, (t) => (t < 4 ? [] : [book(500, 800)])), /"book" appears in the middle/],
  ['a book that is gone in the air', run(9, (t) => (t > 4 ? [] : [book(500, 800)])), /"book" is gone/],
  ['a new book where the last one was', run(9, (t) => [book(500, 800, t < 4 ? 'a' : 'b')]), /"b" appears/],
  ['a hat that jumps', run(9, (t) => [book(t < 4 ? 500 : 640, 800, 'hat')]), /"hat" jumps 140 px/],
  ['a thing nobody named', run(3, () => [{ kind: 'thing', box: at(500, 800) }]), /no id/],
  ['a girl over a door painted by itself, then under it', run(9, (t) => (t < 5 ? [door, girl(110)] : [girl(110), door])), /was in front of "door" and is now behind/],
  ['a book thrown clear, then behind him', run(15, (t) => { const b = book(t < 5 ? 500 : t < 10 ? 420 - 60 * (t - 5) : 180 + 60 * (t - 10), 800), m = { ...girl(520), id: 'man' }; return t < 8 ? [m, b] : [b, m]; }), null],
  ['a book that slips behind him while it is beside him', run(9, (t) => (t < 5 ? [girl(520), book(500, 800)] : [book(500, 800), girl(520)])), /was behind "book" and is now in front/],
  ['a girl who fades in front of a shut door', run(9, (t) => (t < 5 ? [door, girl(110)] : [door])), /"girl" is gone/],
  ['a girl and the door as one thing', run(12, (t) => [door, ...(t < 11 ? [girl(t < 5 ? 130 - 6 * t : 100, { door: 'door', where: t < 5 ? 'here' : 'beyond', shut: t > 8 })] : [])].sort((a) => (t >= 5 && a.id === 'girl' ? -1 : 0))), null],
  ['a girl who is gone before the door has shut', run(12, (t) => [door, ...(t < 7 ? [girl(100, { door: 'door', where: 'beyond', shut: false })] : [])]), /before the door has shut/],
  ['a girl behind the wall with an arm still outside it', run(9, (t) => [door, girl(190, { door: 'door', where: t < 4 ? 'here' : 'beyond' })]), /while part of it is outside the opening/],
  ['route(): one leg after another', [0, 0.5, 1, 1.5, 9].map((u) => route(u, [[1, (k) => k], [2, (k) => 1 + k], [Infinity, () => 2]])).join() === '0,0.5,1,1.5,2' ? [] : ['route'], null],
];
let wrong = 0;
for (const [name, got, expect] of want) { const ok = expect ? got.length && got.some((b) => expect.test(b)) : !got.length; if (!ok) { wrong++; console.error(`checks: ${name}: ${got.join(' | ') || 'nothing said'}`); } }
console.log(`checks: ${want.length - wrong} of ${want.length} stages judged right${wrong ? '  FAIL' : ''}`); process.exitCode = wrong ? 1 : 0;
