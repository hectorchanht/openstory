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
  { slug: 'a-candle-a-mile-away', label: /True story[\s\S]*史實/, refrain: [[/Make it dimmer\. Wait longer\./g, 3], [/整暗啲。等耐啲。/g, 3], [/there were the stripes/gi, 4]],
    says: [/2000 hours or about 3 months/, /A later review of his biography says about six weeks/, /No people, no events and nothing that anyone says/, /does not claim: that Taylor caught light one lump at a time/] },
  { slug: 'one-twig-one-stone', label: /Legend[\s\S]*傳說/, refrain: [[/>One twig\. One stone\. And back again\./g, 3], [/>一條樹枝。一粒石仔。再飛返去。/g, 3]],
    says: [/The bird is a legend/, /It no longer does\. It now belongs to another river system/, /The bird and the river meet only in our story/, /is not the goddess Nüwa/] },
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

test('home lists every story with its label, newest first, the stories link in one ring, and ROADMAP does not ask for one that is out', () => {
  for (const s of STORIES) {
    const row = new RegExp(`<li><a href="/${s.slug}"[\\s\\S]*?</li>`).exec(home)?.[0];
    assert.ok(row, `home list: ${s.slug}`);
    assert.match(/<span class="tag">[\s\S]*/.exec(row)[0], s.label, `${s.slug}: home and page wear the same label`);
  }
  const listed = [.../<ul class="stories">[\s\S]*?<\/ul>/.exec(home)[0].matchAll(/<li><a href="\/([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(listed, STORIES.map((s) => s.slug).reverse());
  assert.equal(/<a class="read" href="\/([^"]+)"/.exec(home)[1], listed[0], 'the button opens the newest story');
  const next = (slug) => /<p class="next">[\s\S]*?<a href="\/([^"]+)"/.exec(STORIES.find((s) => s.slug === slug).main)[1];
  const seen = []; // following "Another story" from any page reaches all of them
  for (let at = STORIES[0].slug; !seen.includes(at); at = next(at)) seen.push(at);
  assert.deepEqual([...seen].sort(), STORIES.map((s) => s.slug).sort());
  assert.ok(text(home).includes(`Story № ${STORIES.length} is out`) && text(home).includes(`第 ${STORIES.length} 個故事已經出咗`));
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
