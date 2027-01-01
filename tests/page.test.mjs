// index.html's own scripts: the language toggle and the inlined Dawn Analytics client.
// They run here against a small stub browser, so nothing reaches PostHog. Run: node --test
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import vm from 'node:vm';
import { langDom } from './lang-dom.mjs';

const root = path.resolve(import.meta.dirname, '..');
const page = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const scripts = [...page.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
const DAY = 86400000;

/** Load the page's scripts. `events` = every analytics event that left the page. */
function open({ store = {}, dnt = null, beacon = true, storageBlocked = false, code = scripts } = {}) {
  const on = { window: {}, document: {} };
  const listen = (bag) => (type, fn) => (bag[type] ||= []).push(fn);
  const sent = [], timers = [];
  const post = (via, url, payload) => sent.push({ via, url, ...JSON.parse(payload) });
  const blocked = () => { throw new Error('SecurityError'); };
  const window = {
    innerWidth: 320,
    crypto: globalThis.crypto,
    addEventListener: listen(on.window),
    localStorage: storageBlocked ? { getItem: blocked, setItem: blocked, removeItem: blocked } : {
      getItem: (k) => (k in store ? store[k] : null),
      setItem: (k, v) => { store[k] = String(v); },
      removeItem: (k) => { delete store[k]; },
    },
  };
  const document = {
    visibilityState: 'visible',
    documentElement: { lang: page.match(/<html\b[^>]*\blang="([^"]*)"/)[1] },
    querySelectorAll: () => [],
    addEventListener: listen(on.document),
  };
  const context = vm.createContext({
    window, document, URL, crypto: globalThis.crypto,
    location: { pathname: '/', host: 'openstory.dawnstudio.app', href: 'https://openstory.dawnstudio.app/' },
    navigator: { doNotTrack: dnt, sendBeacon: beacon === null ? undefined : (u, b) => beacon && (post('beacon', u, b.text), true) },
    Blob: class { constructor(parts) { this.text = parts.join(''); } },
    fetch: async (u, o) => { post('fetch', u, o.body); },
    setInterval: (fn, ms) => timers.push({ fn, ms, live: true }),
    clearInterval: (id) => { timers[id - 1].live = false; },
  });
  Object.defineProperty(context, 'DA', { get: () => window.DA });
  window.OpenStoryLang = context.OpenStoryLang = { start() {} }; // lang.js has its own tests (story.test.mjs)
  for (const s of code) vm.runInContext(s, context);
  const fire = (target, type, ev) => (on[target][type] || []).forEach((fn) => fn(ev));
  return {
    DA: window.DA, store, sent, timers, document, fire,
    get events() { return sent.flatMap((s) => s.batch); },
    names() { return this.events.map((e) => e.event); },
    tick() { timers.filter((t) => t.live).forEach((t) => t.fn()); },
  };
}

/** A clicked element with optional data-cta and an optional enclosing link. */
const el = ({ cta = null, href = null, parentNode = null } = {}) => ({
  getAttribute: (k) => (k === 'data-cta' ? cta : null),
  closest: () => (href ? { href } : null),
  parentNode,
});

test('the page has the scripts under test', () => assert.equal(scripts.length, 2));

test('the 繁中 button changes <html lang>, which is what shows one language and hides the other', () => {
  const p = langDom({ page });
  assert.equal(p.document.documentElement.lang, 'en');
  p.press('zh');
  assert.equal(p.document.documentElement.lang, 'zh-Hant');
  p.press('en');
  assert.equal(p.document.documentElement.lang, 'en');
  assert.match(page, /html\[lang="en"\] \[data-zh\],html\[lang="zh-Hant"\] \[data-en\]\{display:none\}/);
});

test('every section that has English copy has Chinese copy', () => {
  const body = page.slice(page.indexOf('<body'));
  const count = (a) => (body.match(new RegExp(`<\\w+ ${a}>`, 'g')) || []).length;
  assert.ok(count('data-en') > 5);
  assert.equal(count('data-en'), count('data-zh'));
});

test('first visit: session_start then pageview, sent on the 5 s flush', () => {
  const p = open();
  assert.equal(p.sent.length, 0);
  assert.equal(p.timers[0].ms, 5000);
  p.tick();
  assert.deepEqual(p.names(), ['session_start', 'pageview']);
  assert.equal(p.sent[0].url, 'https://us.i.posthog.com/batch/');
  const e = p.events[1];
  assert.equal(e.distinct_id, p.store['dawn-anon-id']);
  assert.equal(e.properties.page, '/');
  assert.equal(e.properties.game, 'openstory');
  assert.equal(e.properties.product_type, 'site');
  assert.equal(e.properties.platform, 'mobile');
  assert.equal(e.properties.is_returning, false);
  p.tick();
  assert.equal(p.sent.length, 1, 'an empty queue sends nothing');
});

test('the stories\' shared analytics.js sends a first visit and nothing under Do Not Track', () => {
  const code = [fs.readFileSync(path.join(root, 'analytics.js'), 'utf8')];
  const p = open({ code });
  p.tick();
  assert.deepEqual(p.names(), ['session_start', 'pageview']);
  assert.ok(p.events.every((e) => e.properties.game === 'openstory' && e.properties.$ip === '0.0.0.0'));
  const off = open({ code, dnt: '1' });
  off.tick();
  assert.equal(off.sent.length, 0);
});

test('return visit keeps the anonymous id and reports whole days away', () => {
  const p = open({ store: { 'dawn-anon-id': 'abc', 'dawn-last-visit': String(Date.now() - 3 * DAY - 1000) } });
  p.tick();
  assert.deepEqual(p.names(), ['session_start', 'return_visit', 'pageview']);
  assert.equal(p.events[1].properties.days_since_last, 3);
  assert.ok(p.events.every((e) => e.distinct_id === 'abc' && e.properties.is_returning));
});

for (const [why, opts] of [['stored opt-out', { store: { 'dawn-analytics-off': '1' } }], ['Do Not Track', { dnt: '1' }]]) {
  test(`${why}: nothing is sent and no id is stored`, () => {
    const p = open(opts);
    p.DA.track('x');
    p.fire('document', 'click', { target: el({ cta: 'go', href: 'https://example.com/' }) });
    p.fire('window', 'pagehide');
    p.DA.flush();
    assert.equal(p.sent.length, 0);
    assert.equal(p.timers.length, 0);
    assert.equal('dawn-anon-id' in p.store, false);
  });
}

test('opting out mid-session sends one last event, drops the id and stays silent', () => {
  const p = open();
  p.DA.setOptOut(true);
  assert.equal(p.names().at(-1), 'analytics_optout');
  assert.equal('dawn-anon-id' in p.store, false);
  assert.equal(p.store['dawn-analytics-off'], '1');
  assert.equal(p.timers[0].live, false);
  const n = p.sent.length;
  p.DA.track('x');
  p.DA.flush();
  p.fire('window', 'pagehide');
  assert.equal(p.sent.length, n);
  p.DA.setOptOut(false);
  assert.equal('dawn-analytics-off' in p.store, false);
});

test('hiding the tab flushes the queue', () => {
  const p = open();
  p.document.visibilityState = 'hidden';
  p.fire('document', 'visibilitychange');
  assert.deepEqual(p.names(), ['session_start', 'pageview']);
});

test('ten queued events are sent without waiting for the timer', () => {
  const p = open();
  for (let i = 0; i < 7; i++) p.DA.track('e');
  assert.equal(p.sent.length, 0);
  p.DA.track('e');
  assert.equal(p.events.length, 10);
});

for (const [why, beacon] of [['refused', false], ['missing', null]]) {
  test(`sendBeacon ${why}: falls back to fetch`, () => {
    const p = open({ beacon });
    p.tick();
    assert.equal(p.sent.length, 1);
    assert.equal(p.sent[0].via, 'fetch');
  });
}

test('blocked localStorage does not break the page', () => {
  const p = open({ storageBlocked: true });
  const l = langDom({ page, blocked: true });
  l.press('zh');
  assert.equal(l.document.documentElement.lang, 'zh-Hant');
  p.tick();
  assert.deepEqual(p.names(), ['session_start', 'pageview']);
});

test('clicks: a CTA is found through its parents, only other hosts count as outbound', () => {
  const p = open();
  p.fire('document', 'click', { target: el({ parentNode: el({ cta: 'start' }) }) });
  p.fire('document', 'click', { target: el({ href: 'https://dawnstudio.app/apps?q=1' }) });
  p.fire('document', 'click', { target: el({ href: 'https://openstory.dawnstudio.app/x' }) });
  p.fire('document', 'click', { target: el({ href: 'mailto:a@example.com' }) });
  p.tick();
  const clicks = p.events.slice(2);
  assert.deepEqual(clicks.map((e) => e.event), ['cta_click', 'outbound']);
  assert.equal(clicks[0].properties.cta_id, 'start');
  assert.equal(clicks[1].properties.dest, 'dawnstudio.app', 'host only, no path or query');
});

// Known product bugs, found while writing these tests. `todo` keeps the suite green while they are
// open; when one is fixed, remove its `todo` flag.
test('BUG: leaving the page sends the queued events and one session_end', { todo: 'endSession() sets enabled=false before flush(), so flush() drops everything' }, () => {
  const p = open();
  p.fire('window', 'pagehide');
  p.fire('window', 'pagehide');
  assert.deepEqual(p.names(), ['session_start', 'pageview', 'session_end']);
  assert.equal(p.events[2].properties.duration_bucket, '<60');
});

test('the footer does not claim "No trackers" while analytics runs', () => {
  assert.ok(!(/No trackers|零追蹤器/.test(page) && /posthog\.com/.test(page)));
});

test('BUG: the page offers the analytics opt-out it mentions', { todo: 'nothing calls DA.setOptOut' }, () => {
  assert.ok(/DA\.setOptOut\((?!true\/false)/.test(page));
});
