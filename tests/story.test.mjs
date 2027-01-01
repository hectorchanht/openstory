// Story № 1 and the founding brief it must keep: label, two languages, length, what is true / invented / unknown,
// a source anyone can open, and a page that can be found and shared. Run: node --test
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { langDom } from './lang-dom.mjs';

const read = (f) => fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const page = read('the-night-clerk.html');
const home = read('index.html');
const url = 'https://openstory.dawnstudio.app/the-night-clerk';
const text = (h) => h.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const main = page.slice(page.indexOf('<main'), page.indexOf('</main>'));
const story = /<article class="story"[\s\S]*?<\/article>/.exec(page)[0];

test('language: ?lang= wins, then the stored choice, then EN; unknown values and blocked storage are safe', () => {
  const lang = (o) => { const p = langDom({ page, ...o }); return [p.document.documentElement.lang, p.store['dawn-lang']]; };
  assert.deepEqual(lang({ url: `${url}?lang=zh`, store: { 'dawn-lang': 'en' } }), ['zh-Hant', 'zh']);
  assert.deepEqual(lang({ url, store: { 'dawn-lang': 'zh' } }), ['zh-Hant', 'zh']);
  assert.deepEqual(lang({ url: `${url}?lang=toString` }), ['en', undefined]);
  assert.deepEqual(lang({ url, blocked: true }), ['en', undefined]);
});

test('language: the choice is stored, shown in the address and carried on Dawn links only', () => {
  const p = langDom({ page, url: `${url}?x=1` });
  p.press('zh');
  assert.equal(p.store['dawn-lang'], 'zh');
  assert.equal(p.window.location.href, `${url}?x=1&lang=zh`);
  assert.ok(p.hrefs().includes('https://openstory.dawnstudio.app/?lang=zh'));
  assert.ok(p.hrefs().includes('https://openpaper.dawnstudio.app/papers/sleep-memory-interneurons?lang=zh'));
  assert.ok(p.hrefs().includes('https://doi.org/10.1016/j.neuron.2026.09.031'), 'a link that leaves Dawn is untouched');
  const h = langDom({ page: home });
  h.press('zh');
  assert.ok(h.hrefs().includes(`${url}?lang=zh`), 'home carries the language to the story');
});

test('every EN line has its 繁中 twin right behind it', () => {
  const en = main.match(/<(p|span)\b[^>]* lang="en">/g).length;
  const pairs = [...main.matchAll(/<(p|span)\b[^>]* lang="en">([\s\S]*?)<\/\1><\1\b[^>]* lang="zh-Hant">([\s\S]*?)<\/\1>/g)];
  assert.ok(en > 40);
  assert.equal(pairs.length, en);
  for (const [, , e, z] of pairs) { assert.ok(text(e)); assert.match(z, /[\u4e00-\u9fff]/); }
});

test('the story keeps the brief: length, and one line that comes back', () => {
  const en = [...story.matchAll(/<p[^>]* lang="en">([\s\S]*?)<\/p>/g)].map((m) => text(m[1])).join(' ');
  const words = en.split(' ').length;
  assert.ok(words >= 400 && words <= 700, `${words} words`);
  for (const line of [/When the bell goes quiet/gi, /鐘聲一靜/g]) assert.equal(story.match(line).length, 2, String(line));
});

test('the label comes before the story, and the page says what is true, invented and unknown', () => {
  const label = /<p class="label">([\s\S]*?)<\/p>/.exec(main)[1];
  assert.match(label, /Retelling[\s\S]*改編/);
  assert.ok(main.indexOf('class="label"') < main.indexOf('class="story"'));
  for (const h of ['What is true', 'What we made up', 'What nobody knows yet', 'Where it comes from']) assert.ok(main.includes(`<h2><span lang="en">${h}</span>`), h);
  assert.match(text(main), /found in mice/);
  for (const l of ['True story', 'Retelling', 'Legend', 'Fiction', '史實', '改編', '傳說', '小說']) assert.ok(home.includes(`<strong>${l}</strong>`), `brief: ${l}`);
});

test('the lamp keeps the rhythm the page states, and stays still under reduced motion', () => {
  assert.match(text(main), /around 0\.015 times a second\. That is about once every 67 seconds/);
  assert.equal(Math.round(1 / 0.015), 67);
  assert.match(page, /@media \(prefers-reduced-motion:no-preference\)\{\.lamp\{animation:hush 67s/);
});

test('the page can be found and shared', () => {
  const meta = (k) => new RegExp(`<meta (?:property|name)="${k}" content="([^"]+)"`).exec(page)?.[1];
  assert.ok(page.includes(`<link rel="canonical" href="${url}">`));
  assert.equal(meta('og:url'), url);
  assert.ok(meta('description').length <= 170, `${meta('description').length}`);
  const png = fs.readFileSync(new URL(`..${new URL(meta('og:image')).pathname}`, import.meta.url));
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630]);
  const work = JSON.parse(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(page)[1])['@graph'][0];
  assert.equal(work.url, url);
  for (const u of work.isBasedOn) assert.ok(main.includes(`<a href="${u}">`), u);
  for (const p of ['/the-night-clerk', '/lang.js', '/og-the-night-clerk.png']) assert.ok(JSON.parse(read('_routes.json')).exclude.includes(p), p);
});

test('home links to the story and no longer says none has shipped; both pages share one theme block', () => {
  assert.match(home, /<a class="read" href="\/the-night-clerk"/);
  assert.doesNotMatch(home, /founding brief in preparation|first release in preparation|第一版準備中/i);
  const theme = (h) => /<script data-dawn-theme=[\s\S]*?<\/script>/.exec(h)[0];
  assert.equal(theme(page), theme(home));
});
