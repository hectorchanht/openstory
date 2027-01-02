// Looks at a story page and the home page in headless Chromium: 320 px in both languages (dark), 1280 px in EN (light).
// Prints title, scroll width, lines in each refrain, first home row and page errors; saves pictures in <outdir>.
// Run: node scripts/look-story.cjs <slug> <base url> <outdir> [card]
//   base url: https://openstory.dawnstudio.app, or http://localhost:<port> from `python3 -m http.server <port>`
//   card: also writes og-<slug>.png (1200 x 630) from the picture in <slug>.html
const fs = require('fs'), os = require('os'), path = require('path');
const npx = os.homedir() + '/.npm/_npx';
const pw = fs.readdirSync(npx).map((d) => `${npx}/${d}/node_modules/playwright-core`).find((d) => fs.existsSync(d));
if (!pw) throw new Error('playwright-core not found: run `npx playwright --version` once');
const { chromium } = require(pw);
const root = os.homedir() + '/Library/Caches/ms-playwright';
const find = (d, n) => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) { const r = find(p, n); if (r) return r; } else if (n.includes(f.name)) return p; } };
const dir = fs.readdirSync(root).filter((d) => /^chromium/.test(d)).map((d) => path.join(root, d));
let exe; for (const d of dir) { exe = find(d, ['chrome-headless-shell', 'headless_shell', 'Chromium', 'Google Chrome for Testing']); if (exe) break; }
const [, , slug, base, out, card] = process.argv;
if (!out) throw new Error('usage: node scripts/look-story.cjs <slug> <base url> <outdir> [card]');
const og = card && path.resolve(`${slug}.html`);
fs.mkdirSync(out, { recursive: true });
(async () => {
  const b = await chromium.launch({ executablePath: exe });
  const one = async (name, url, w, scheme, fn) => {
    const c = await b.newContext({ viewport: { width: w, height: 800 }, reducedMotion: 'reduce' }); const p = await c.newPage();
    const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
    if (scheme === 'light') await p.addInitScript(() => localStorage.setItem('dawn-theme', 'light'));
    await p.goto(base + url, { waitUntil: 'load' }); await p.waitForTimeout(300);
    const r = await p.evaluate(() => ({ title: document.title, h1: document.querySelector('h1').innerText, sw: document.documentElement.scrollWidth, refrains: [...document.querySelectorAll('.refrain')].filter((e) => e.offsetParent).map((e) => { const r = document.createRange(); r.selectNodeContents(e); return new Set([...r.getClientRects()].map((q) => Math.round(q.top))).size; }), row: document.querySelector('.stories li')?.innerText }));
    console.log(name, JSON.stringify(r), errs.length ? errs : 'no errors'); if (fn) await fn(p); await c.close();
  };
  const s = `/${slug}` + (base.includes('localhost') ? '.html' : ''), h = base.includes('localhost') ? '/index.html' : '/';
  const jobs = [
    one('en320', s, 320, 'dark', (p) => p.screenshot({ path: out + '/en320.png', fullPage: true })),
    one('zh320', s + '?lang=zh', 320, 'dark', (p) => p.screenshot({ path: out + '/zh320.png', fullPage: true })),
    one('en1280', s, 1280, 'light', (p) => p.screenshot({ path: out + '/en1280.png' })),
    one('home', h, 320, 'dark'), one('homezh', h + '?lang=zh', 320, 'dark'),
  ];
  if (og) jobs.push((async () => { const c = await b.newContext({ viewport: { width: 1200, height: 630 }, reducedMotion: 'reduce' }); const p = await c.newPage(); const t = fs.readFileSync(og, 'utf8'); const svg = /<svg class="scene"[\s\S]*?<\/svg>/.exec(t)[0]; await p.setContent(`<style>body{margin:0}svg{display:block;width:1200px;height:630px}</style>${svg}`); await p.screenshot({ path: path.dirname(og) + `/og-${slug}.png` }); })());
  await Promise.all(jobs); await b.close();
})();
