// Renders each sample introduction to previews/intro_<name>.mp4 and a strip of 8 frames, previews/intro_<name>.png.
//   node intro/render.mjs [rouse sample]
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), FPS = 30;
const server = http.createServer((req, res) => {
  const file = path.join(root, path.normalize(new URL(req.url, 'http://x').pathname));
  if (!file.startsWith(root) || !fs.existsSync(file)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': file.endsWith('.html') ? 'text/html' : 'text/javascript' });
  fs.createReadStream(file).pipe(res);
}).listen(0, '127.0.0.1');
await new Promise((r) => server.once('listening', r));
const browser = await chromium.launch(), page = await browser.newPage();
page.on('pageerror', (e) => { console.error('page error:', e.message); process.exitCode = 1; });
await page.goto(`http://127.0.0.1:${server.address().port}/intro/preview.html`);
await page.waitForFunction('window.READY === true', null, { timeout: 15000 });
const seconds = await page.evaluate('window.SECONDS');
const run = (cmd, args, input) => new Promise((ok, bad) => { const p = spawn(cmd, args, { stdio: ['pipe', 'inherit', 'inherit'] }); p.on('close', (c) => (c ? bad(new Error(`${cmd} exited ${c}`)) : ok())); input(p.stdin); });
for (const name of process.argv.slice(2).length ? process.argv.slice(2) : ['rouse', 'sample']) {
  const frames = [];
  for (let i = 0; i < Math.round(seconds * FPS); i++) frames.push(Buffer.from((await page.evaluate(([n, t]) => window.frame(n, t), [name, i / FPS])).split(',')[1], 'base64'));
  const mp4 = path.join(root, 'previews', `intro_${name}.mp4`), png = path.join(root, 'previews', `intro_${name}.png`);
  await run('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', mp4], (s) => { for (const f of frames) s.write(f); s.end(); });
  const pick = [0.1, 0.5, 0.9, 1.4, 1.9, 2.15, 2.6, 4.0].map((t) => frames[Math.min(frames.length - 1, Math.round(t * FPS))]);
  await run('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-i', '-', '-vf', 'scale=270:-1,tile=8x1', '-frames:v', '1', png], (s) => { for (const f of pick) s.write(f); s.end(); });
  console.log(`previews/intro_${name}.mp4, previews/intro_${name}.png  (${seconds.toFixed(1)} s)`);
}
await browser.close(); server.close();
