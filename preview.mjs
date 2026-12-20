// Renders previews/<name>.png (a strip of 8 frames per action) and writes registry.json.   node preview.mjs [name ...]
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { ACTIONS } from './actions/index.js';

const { chromium } = createRequire(import.meta.url)('playwright');   // resolves a global install too (NODE_PATH)
const root = path.dirname(fileURLToPath(import.meta.url));
const keys = ['name', 'status', 'issues', 'description', 'source', 'faces', 'actors', 'looks', 'duration', 'loop', 'hold', 'travels', 'props', 'params'];
fs.writeFileSync(path.join(root, 'registry.json'), JSON.stringify(Object.values(ACTIONS).map((a) => Object.fromEntries(keys.filter((k) => a[k] !== undefined).map((k) => [k, a[k]]))), null, 1) + '\n');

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
const names = process.argv.slice(2).length ? process.argv.slice(2) : await page.evaluate('window.NAMES');
fs.mkdirSync(path.join(root, 'previews'), { recursive: true });
for (const name of names) {
  const url = await page.evaluate((n) => window.strip(n), name);
  fs.writeFileSync(path.join(root, 'previews', `${name}.png`), Buffer.from(url.split(',')[1], 'base64'));
  const miss = await page.evaluate((n) => window.miss(n), name);
  if (miss !== null && miss > 0.02) process.exitCode = 1;
  console.log(`previews/${name}.png` + (miss === null ? '' : `   worst contact miss ${(miss * 100).toFixed(1)}% of height${miss > 0.02 ? '  FAIL (limit 2%)' : ''}`));
}
await browser.close();
server.close();
