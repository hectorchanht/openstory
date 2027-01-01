// Every story and the founding brief it must keep: label, two languages, length, what is true / invented / unknown,
// a source anyone can open, and a page that can be found and shared. A new story is one more entry in STORIES.
// Run: node --test
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { langDom } from './lang-dom.mjs';

const read = (f) => fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const home = read('index.html');
const site = 'https://openstory.dawnstudio.app/';
const text = (h) => h.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

// refrain: the line that comes back, and how often, in each language.
const STORIES = [
  { slug: 'the-night-clerk', label: /Retelling[\s\S]*改編/, refrain: [[/When the bell goes quiet/gi, 2], [/鐘聲一靜/g, 2]], says: [/found in mice/] },
  { slug: 'turn-the-chariot-round', label: /Legend[\s\S]*傳說/, refrain: [[/“Turn the chariot round/g, 4], [/「調轉車頭。」/g, 4]],
    says: [/not proven/, /happen to someone else: Vipassī/, /There is no chariot in it/] },
].map((s) => {
  const page = read(`${s.slug}.html`);
  return { ...s, page, url: site + s.slug, main: page.slice(page.indexOf('<main'), page.indexOf('</main>')), story: /<article class="story"[\s\S]*?<\/article>/.exec(page)[0] };
});
const { page, url, main } = STORIES[0];

test('every story page in the repo is in STORIES, so none ships untested', () => {
  const pages = fs.readdirSync(new URL('..', import.meta.url)).filter((f) => f.endsWith('.html') && /<article class="story"/.test(read(f)));
  assert.deepEqual(pages.sort(), STORIES.map((s) => `${s.slug}.html`).sort());
});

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

for (const { slug, label, refrain, says, page, url, main, story } of STORIES) {
  test(`${slug}: every EN line has its 繁中 twin right behind it`, () => {
    const en = main.match(/<(p|span)\b[^>]* lang="en">/g).length;
    const pairs = [...main.matchAll(/<(p|span)\b[^>]* lang="en">([\s\S]*?)<\/\1><\1\b[^>]* lang="zh-Hant">([\s\S]*?)<\/\1>/g)];
    assert.ok(en > 40);
    assert.equal(pairs.length, en);
    for (const [, , e, z] of pairs) { assert.ok(text(e)); assert.match(z, /[\u4e00-\u9fff]/); }
  });

  test(`${slug}: the story keeps the brief: length, and one line that comes back`, () => {
    const en = [...story.matchAll(/<p[^>]* lang="en">([\s\S]*?)<\/p>/g)].map((m) => text(m[1])).join(' ');
    const words = en.split(' ').length;
    assert.ok(words >= 400 && words <= 700, `${words} words`);
    for (const [line, times] of refrain) assert.equal(story.match(line)?.length, times, String(line));
  });

  test(`${slug}: the label comes before the story, and the page says what is true, invented and unknown`, () => {
    const labelText = /<p class="label">([\s\S]*?)<\/p>/.exec(main)[1];
    assert.match(labelText, label);
    assert.ok(main.indexOf('class="label"') < main.indexOf('class="story"'));
    for (const h of ['What is true', 'What we made up', 'What nobody knows yet', 'Where it comes from']) assert.ok(main.includes(`<h2><span lang="en">${h}</span>`), h);
    for (const s of says) assert.match(text(main), s);
  });

  test(`${slug}: the page can be found and shared`, () => {
    const meta = (k) => new RegExp(`<meta (?:property|name)="${k}" content="([^"]+)"`).exec(page)?.[1];
    assert.ok(page.includes(`<link rel="canonical" href="${url}">`));
    assert.equal(meta('og:url'), url);
    assert.ok(meta('description').length <= 170, `${meta('description').length}`);
    const png = fs.readFileSync(new URL(`..${new URL(meta('og:image')).pathname}`, import.meta.url));
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630]);
    const work = JSON.parse(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(page)[1])['@graph'][0];
    assert.equal(work.url, url);
    for (const u of work.isBasedOn) assert.ok(main.includes(`<a href="${u}">`), u);
    for (const p of [`/${slug}`, '/lang.js', '/story.css', '/analytics.js', `/og-${slug}.png`]) assert.ok(JSON.parse(read('_routes.json')).exclude.includes(p), p);
  });
}

test('the lamp keeps the rhythm the page states, and stays still under reduced motion', () => {
  assert.match(text(main), /around 0\.015 times a second\. That is about once every 67 seconds/);
  assert.equal(Math.round(1 / 0.015), 67);
  assert.match(page, /@media \(prefers-reduced-motion:no-preference\)\{\.lamp\{animation:hush 67s/);
});

test('the brief on the home page defines all four labels', () => {
  for (const l of ['True story', 'Retelling', 'Legend', 'Fiction', '史實', '改編', '傳說', '小說']) assert.ok(home.includes(`<strong>${l}</strong>`), `brief: ${l}`);
});

test('home links to every story, each story links to another, and ROADMAP does not ask for one that is out', () => {
  for (const s of STORIES) {
    assert.ok(home.includes(`<a class="read" href="/${s.slug}"`), `home button: ${s.slug}`);
    const next = /<p class="next">[\s\S]*?<a href="\/([^"]+)"/.exec(s.main)?.[1];
    assert.ok(next !== s.slug && STORIES.some((o) => o.slug === next), `${s.slug} -> ${next}`);
  }
  assert.ok(text(home).includes(`Next: story № ${STORIES.length + 1}`));
  assert.ok(text(home).includes(`下一步：第 ${STORIES.length + 1} 個故事`));
  assert.doesNotMatch(home, /founding brief in preparation|first release in preparation|第一版準備中/i);
});

test('the stories share one stylesheet, one analytics file and the home page theme block', () => {
  const lang = (h) => /<script src="https:\/\/dawnstudio\.app\/lib\/dawn-lang[^\n]*/.exec(h)[0];
  const theme = (h) => /<script data-dawn-theme=[\s\S]*?<\/script>/.exec(h)[0];
  for (const s of STORIES) {
    assert.ok(s.page.includes('<link rel="stylesheet" href="/story.css">') && s.page.includes('<script src="/analytics.js"></script>'), s.slug);
    assert.doesNotMatch(s.page, /phc_/, `${s.slug} has no pasted analytics copy`);
    assert.equal(theme(s.page), theme(home));
    assert.equal(lang(s.page), lang(home), `${s.slug} loads the shared Dawn language script`);
  }
  assert.match(read('story.css'), /html\[lang="en"\] body \[lang="zh-Hant"\],html\[lang="zh-Hant"\] body \[lang="en"\]\{display:none\}/);
});
