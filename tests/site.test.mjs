// Facts repeated across files that must agree: allowlist, sitemap, robots, canonical, chrome config, CI copy.
// Offline; the live half is .smoke/check-site.py. Run: node --test
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

const root = path.resolve(import.meta.dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const has = (f) => fs.existsSync(path.join(root, f));
const json = (f) => JSON.parse(read(f));
const home = `https://${json('dawn-publish.json').host}/`;
const routes = json('_routes.json');

test('each allowlisted path is a real file, so none silently 404s', () => {
  for (const p of routes.exclude) {
    const f = p === '/' ? 'index.html' : p.slice(1);
    assert.ok(has(f) || has(f + '.html'), p);
  }
});

test('the middleware runs on every path outside the allowlist', () => assert.deepEqual(routes.include, ['/*']));

test('canonical, og:url, sitemap and robots name the same host', () => {
  const page = read('index.html');
  assert.equal(page.match(/<link rel="canonical" href="([^"]+)"/)[1], home);
  assert.equal(page.match(/<meta property="og:url" content="([^"]+)"/)[1], home);
  assert.deepEqual([...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]), [home, `${home}the-night-clerk`, `${home}turn-the-chariot-round`, `${home}a-candle-a-mile-away`, `${home}one-twig-one-stone`, `${home}one-more-hop`, `${home}pass-it-on`, `${home}the-same-boat`, `${home}the-glass-case`, `${home}four-not-three`, `${home}the-seabird`, `${home}the-last-apple`, `${home}the-empty-column`, `${home}not-who-but-how-many`, `${home}easy-to-say`, `${home}seven-bridges`, `${home}two-quilts-one-bed`, `${home}the-horse-who-knew-when-to-stop`, `${home}the-first-word`, `${home}what-the-hand-knows`, `${home}seven-in-ten`, `${home}the-wave-with-no-earthquake`, `${home}the-birds-and-the-curtain`, `${home}the-donkeys-shadow`, `${home}go-and-fetch-it`, `${home}not-a-word-is-mine`, `${home}push-against-what`, `${home}come-to-bremen`, `${home}not-there-yet`, `${home}take-the-broom`, `${home}the-frozen-horn`, `${home}the-missing-minute`, `${home}the-ninth-line`, `${home}ask-again`, `${home}i-will-remember`, `${home}who-says-so`, `${home}the-cat-in-the-window`, `${home}the-golden-tooth`, `${home}not-his-book`, `${home}any-questions`]);
  assert.ok(read('robots.txt').includes(`Sitemap: ${home}sitemap.xml`));
});

test('the homepage is indexable and the 404 page is not', () => {
  assert.doesNotMatch(read('index.html'), /noindex/);
  assert.doesNotMatch(read('robots.txt'), /^Disallow: \/\s*$/m);
  assert.match(read('404.html'), /<meta name="robots" content="noindex">/);
});

test('the 404 page leads home without its remote script', () => assert.match(read('404.html'), /<a href="\/">/));

test('chrome config points at files that exist', () => {
  const c = json('dawn-chrome.json');
  for (const f of [...c.pages, c.brand.logo.slice(1)]) assert.ok(has(f), f);
});

test('every same-site file the homepage points at is allowlisted', () => {
  const page = read('index.html');
  const refs = [...page.matchAll(/\b(?:href|src|content)="([^"\s]+)"/g)].map((m) => m[1])
    .filter((r) => /^(\/|https?:)/.test(r)).map((r) => new URL(r, home)).filter((u) => u.href.startsWith(home));
  assert.ok(refs.some((u) => u.pathname === '/og.png') && refs.some((u) => u.pathname === '/favicon.svg'));
  for (const u of refs) assert.ok(routes.exclude.includes(u.pathname), u.pathname);
});

test('home: STATUS and the READMEs count the stories and the labels in the list', () => {
  const page = read('index.html');
  const tags = [...page.matchAll(/<span class="tag"><span data-en>([^<]+)</g)].map((m) => m[1]);
  const units = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ');
  const tens = ',,twenty,thirty,forty,fifty,sixty,seventy,eighty,ninety'.split(',');
  const num = (w) => (units.includes(w) ? units.indexOf(w) : w.split('-').reduce((n, p, i) => n + (i ? units.indexOf(p) : tens.indexOf(p) * 10), 0));
  const [, all, rest] = /([a-z-]+) stories are live in English and Traditional Chinese: ([^<]+) and, with </.exec(page);
  assert.equal(num(all), tags.length);
  const PLURAL = { Retellings: 'Retelling', Legends: 'Legend', Fictions: 'Fiction', 'True stories': 'True story' };
  for (const [, n, label] of rest.matchAll(/([a-z-]+) (Retellings|Legends|Fictions|True stories)/g)) assert.equal(num(n), tags.filter((t) => t === PLURAL[label]).length, label);
  const zh = /([一二三四五六七八九十]+)個故事已上線/.exec(page)[1];
  assert.equal(page.split(`${zh}個`).length - 1, 2, 'the Chinese total is the same in both sentences');
  assert.ok(read('README.md').includes(`狀態：${zh}個故事已上線`));
  assert.ok(read('README.en.md').includes(`Status: ${all} stories are live`));
});
