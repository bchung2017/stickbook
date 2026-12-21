// Fetch a grid of pictures for an action, to look at before drawing it.
//   xvfb-run -a node reference/lookup.mjs climb_ladder "climbing a ladder"      try sources until one returns a grid
//   node reference/lookup.mjs --mark bing good|junk|failing "why"   record what a source's grid was worth
// Sources and query wordings live in sources.json and are tried in order of state: good, untried, junk, failing.
// Every run writes what happened back to that file, so a source that stops working drops down by itself and a new
// one is one more entry. Whether a grid shows the action is judged by eye and recorded with --mark.
import { createRequire } from 'node:module';
import fs from 'node:fs';
const here = new URL('.', import.meta.url).pathname, file = here + 'sources.json', cfg = JSON.parse(fs.readFileSync(file, 'utf8'));
const save = () => fs.writeFileSync(file, JSON.stringify(cfg, null, 2) + '\n'), today = new Date().toISOString().slice(0, 10);
const args = process.argv.slice(2);
if (args[0] === '--mark') {
  const s = cfg.sources.find((x) => x.name === args[1]); if (!s) throw new Error('no source ' + args[1]);
  s.state = args[2]; s.note = `${today}: ${args[3] || 'marked by eye'}`; save(); process.exit(0);
}
const [name, action] = args, dir = `${here}../references/${name}`, RANK = ['good', 'untried', 'junk', 'failing'];
const pick = (o, path) => path.split('.').reduce((list, k) => list.flatMap((v) => v == null ? [] : k === '*' ? Object.values(v) : [v[k]]), [o]).filter(Boolean);
const { chromium } = createRequire(import.meta.url)('playwright');
// Headed: headless browsers get refused or fed junk. Run under xvfb-run.
const browser = await chromium.launch({ headless: false }), page = await browser.newPage({ viewport: { width: 1500, height: 1100 } });
fs.mkdirSync(dir, { recursive: true });
let got = null;
for (const s of [...cfg.sources].sort((a, b) => RANK.indexOf(a.state) - RANK.indexOf(b.state))) {
  const q = cfg.queries[0].replace('{action}', action), url = s.url.replace('{q}', encodeURIComponent(q)), out = `${dir}/${s.name}.png`;
  try {
    let count;
    if (s.kind === 'api') {
      const r = await fetch(url, { headers: { accept: 'application/json', 'user-agent': 'reference-lookup/1.0' } });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const thumbs = pick(await r.json(), s.thumbs); count = thumbs.length;
      await page.setContent(`<body style="margin:8px;background:#fff">${thumbs.map((t) => `<img src="${t}" style="height:250px;margin:4px">`).join('')}</body>`, { waitUntil: 'networkidle' });
    } else {
      const r = await page.goto(url, { timeout: 25000, waitUntil: 'domcontentloaded' });
      if (!r.ok()) throw new Error('HTTP ' + r.status());
      await page.waitForTimeout(5000); count = await page.locator('img').count();
    }
    if (count < 6) throw new Error(`only ${count} pictures`);
    await page.screenshot({ path: out });
    fs.writeFileSync(`${dir}/source.json`, JSON.stringify({ source: s.name, query: q, date: today, pictures: count }, null, 2) + '\n');
    console.log(`${s.name}: ${count} pictures -> ${out}  (was ${s.state}; look at it, then --mark ${s.name} good|junk)`); got = s; break;
  } catch (e) { s.state = 'failing'; s.note = `${today}: ${String(e.message).slice(0, 80)}`; console.log(`${s.name}: ${s.note}`); }
}
save(); await browser.close(); process.exit(got ? 0 : 1);
