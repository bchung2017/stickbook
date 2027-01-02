// Renders previews/<name>.png (a strip of frames per action) and writes registry.json.   node preview.mjs [--clip] [--skins] [name ...]
// With no names it also renders the skins (previews/skins/<skin>.png, and a sheet per pair) and writes skins.json; --skins renders only those.
// --clip also writes previews/<name>.mp4, the action in motion (a loop three times over), for judging timing.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { ACTIONS } from './actions/index.js';
import { SKINS } from './skins/index.js';

const { chromium } = createRequire(import.meta.url)('playwright');   // resolves a global install too (NODE_PATH)
const root = path.dirname(fileURLToPath(import.meta.url));
const keys = ['name', 'status', 'issues', 'description', 'source', 'reference', 'faces', 'actors', 'looks', 'duration', 'loop', 'hold', 'travels', 'props', 'params'];
fs.writeFileSync(path.join(root, 'registry.json'), JSON.stringify(Object.values(ACTIONS).map((a) => Object.fromEntries(keys.filter((k) => a[k] !== undefined).map((k) => [k, a[k]]))), null, 1) + '\n');

const skinKeys = ['name', 'title', 'category', 'status', 'description', 'source', 'pair', 'height', 'rx', 'ry', 'bones', 'colors'];
fs.writeFileSync(path.join(root, 'skins.json'), JSON.stringify(Object.values(SKINS).map((s) => Object.fromEntries(skinKeys.filter((k) => s[k] !== undefined).map((k) => [k, s[k]]))), null, 1) + '\n');

// A new action must say what real-world references it was drawn from, before anyone is asked to review it.
for (const a of Object.values(ACTIONS)) if (a.status !== 'approved' && a.source.startsWith('new') && !a.reference?.shows?.length) {
  console.error(`${a.name}: a new action needs a reference (search "<action> side view", note what the pictures show)`); process.exitCode = 1;
}
// ...and the pictures themselves must be in the repo: text about an action is not a reference.
for (const a of Object.values(ACTIONS)) if (a.status !== 'approved' && a.source.startsWith('new') && !(fs.existsSync(path.join(root, "references", a.name)) && fs.readdirSync(path.join(root, "references", a.name)).some((f) => /\.(png|jpe?g)$/.test(f)))) {
  console.error(`${a.name}: no pictures in references/${a.name}/ (run reference/lookup.mjs, or ask the operator for pictures)`); process.exitCode = 1;
}
const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript' };
const server = http.createServer((req, res) => {
  const file = path.join(root, path.normalize(new URL(req.url, 'http://x').pathname));
  if (!file.startsWith(root) || !fs.existsSync(file)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
}).listen(0, '127.0.0.1');
await new Promise((r) => server.once('listening', r));

const browser = await chromium.launch();
const page = await browser.newPage();
page.on('pageerror', (e) => { console.error('page error:', e.message); process.exitCode = 1; });
await page.goto(`http://127.0.0.1:${server.address().port}/preview.html`);
await page.waitForFunction('window.READY === true', null, { timeout: 15000 });
const args = process.argv.slice(2).filter((a) => !a.startsWith('--')), clips = process.argv.includes('--clip'), onlySkins = process.argv.includes('--skins');
const names = onlySkins ? [] : args.length ? args : await page.evaluate('window.NAMES');
fs.mkdirSync(path.join(root, 'previews'), { recursive: true });
for (const name of names) {
  const url = await page.evaluate((n) => window.strip(n), name);
  fs.writeFileSync(path.join(root, 'previews', `${name}.png`), Buffer.from(url.split(',')[1], 'base64'));
  const miss = await page.evaluate((n) => window.miss(n), name);
  if (miss !== null && miss > 0.02) process.exitCode = 1;
  console.log(`previews/${name}.png` + (miss === null ? '' : `   worst contact miss ${(miss * 100).toFixed(1)}% of height${miss > 0.02 ? '  FAIL (limit 2%)' : ''}`));
}
if (clips) for (const name of names) {
  const { seconds } = await page.evaluate((n) => window.clipInfo(n), name), out = path.join(root, 'previews', `${name}.mp4`);
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise((ok, bad) => ff.on('close', (c) => (c ? bad(new Error(`ffmpeg exited ${c}`)) : ok())));
  for (let i = 0; i < Math.round(seconds * 30); i++) ff.stdin.write(Buffer.from((await page.evaluate(([n, t]) => window.clipFrame(n, t), [name, i / 30])).split(',')[1], 'base64'));
  ff.stdin.end(); await done;
  console.log(`previews/${name}.mp4  (${seconds.toFixed(1)} s)`);
}
// People handling things (src/depth.js): one sheet, each hold read back from its pixels: who is in front of what, and how far off a hand is.
if (!args.length && !onlySkins) {
  await page.goto(`http://127.0.0.1:${server.address().port}/holds.html`);
  await page.waitForFunction('window.READY === true', null, { timeout: 15000 });
  const { url, bad, worst } = await page.evaluate('window.holdSheet()');
  fs.writeFileSync(path.join(root, 'previews', 'holds.png'), Buffer.from(url.split(',')[1], 'base64'));
  for (const b of bad) console.error(b);
  if (bad.length || worst > 0.02) process.exitCode = 1;
  console.log(`previews/holds.png   ${bad.length} wrong in depth, worst contact miss ${(worst * 100).toFixed(1)}% of height${bad.length || worst > 0.02 ? '  FAIL' : ''}`);
}
// The stage (src/stage.js): a door and a book, run through audit(); and the made-up stages audit() must judge right.
if (!args.length && !onlySkins) {
  await page.goto(`http://127.0.0.1:${server.address().port}/stage.html`);
  await page.waitForFunction('window.READY === true', null, { timeout: 15000 });
  const { url, bad } = await page.evaluate('window.stageSheet()');
  fs.writeFileSync(path.join(root, 'previews', 'stage.png'), Buffer.from(url.split(',')[1], 'base64'));
  for (const b of bad) console.error(b);
  const keep = process.exitCode; await import('./checks.mjs'); process.exitCode = keep || process.exitCode || (bad.length ? 1 : 0);
  console.log(`previews/stage.png   ${bad.length} broken${bad.length ? '  FAIL' : ''}`);
}
// Hands at both sizes (src/hand.js): one sheet, to be looked at.
if (!args.length && !onlySkins) {
  await page.goto(`http://127.0.0.1:${server.address().port}/hands.html`);
  await page.waitForFunction('window.READY === true', null, { timeout: 15000 });
  fs.writeFileSync(path.join(root, 'previews', 'hands.png'), Buffer.from((await page.evaluate('window.handSheet()')).split(',')[1], 'base64'));
  console.log('previews/hands.png');
}
// Skins: one sheet each, and one per pair with its hand-hold measured like any other contact.
if (onlySkins || !args.length) {
  await page.goto(`http://127.0.0.1:${server.address().port}/skins.html`);
  await page.waitForFunction('window.READY === true', null, { timeout: 15000 });
  const save = (file, url) => { fs.writeFileSync(path.join(root, 'previews', 'skins', file), Buffer.from(url.split(',')[1], 'base64')); };
  fs.mkdirSync(path.join(root, 'previews', 'skins'), { recursive: true });
  for (const name of await page.evaluate('window.SKIN_NAMES')) { save(`${name}.png`, await page.evaluate((n) => window.skinSheet(n), name)); console.log(`previews/skins/${name}.png`); }
  for (const [a, b] of await page.evaluate('window.PAIRS')) {
    const { url, miss } = await page.evaluate(([x, y]) => window.pairSheet(x, y), [a, b]);
    save(`${a}_and_${b}.png`, url);
    if (miss > 0.02) process.exitCode = 1;
    console.log(`previews/skins/${a}_and_${b}.png   held hands miss ${(miss * 100).toFixed(1)}% of height${miss > 0.02 ? '  FAIL (limit 2%)' : ''}`);
  }
}
await browser.close();
server.close();
