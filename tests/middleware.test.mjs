// functions/_middleware.js: default-deny publishing. If this breaks, repo-only files go public
// or the whole site answers 404. Run: node --test
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

const root = path.resolve(import.meta.dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const ROUTES = JSON.parse(read('_routes.json'));
const CONFIG = JSON.parse(read('dawn-publish.json'));

/** The real middleware. Pages' bundler inlines its two bare JSON imports; Node cannot, so do it here. */
async function load(routes = ROUTES, config = CONFIG) {
  let inlined = 0;
  const src = read('functions/_middleware.js').replace(/^import (\w+) from '\.\.\/([\w.-]+)';$/gm, (_, name, file) => {
    inlined++;
    const value = { '_routes.json': routes, 'dawn-publish.json': config }[file];
    assert.ok(value, `unexpected import ${file}`);
    return `const ${name} = ${JSON.stringify(value)};`;
  });
  assert.equal(inlined, 2, 'both JSON imports inlined');
  return import('data:text/javascript,' + encodeURIComponent(src));
}

async function call(mod, url, method = 'GET') {
  const seen = { next: 0, assets: [] };
  const res = await mod.onRequest({
    request: new Request('https://openstory.dawnstudio.app' + url, { method }),
    env: { ASSETS: { fetch: async (u) => { seen.assets.push(String(u)); return new Response('NOT FOUND PAGE'); } } },
    next: async () => { seen.next++; return new Response('SITE FILE'); },
  });
  return { res, seen };
}

test('every allowlisted path is passed through to Pages', async () => {
  const mod = await load();
  assert.ok(ROUTES.exclude.includes('/'), 'the homepage is on the allowlist');
  for (const p of ROUTES.exclude) {
    const { res, seen } = await call(mod, p);
    assert.equal(res.status, 200, p);
    assert.equal(seen.next, 1, p);
  }
});

test('alternative spellings Pages redirects are passed through', async () => {
  const mod = await load();
  for (const p of ['/index.html', '/index', '/404.html', '/404/', '/?utm_source=x']) {
    assert.equal((await call(mod, p)).seen.next, 1, p);
  }
});

test('every tracked file that is not allowlisted answers 404', async () => {
  const mod = await load();
  const files = execFileSync('git', ['-C', root, 'ls-files', '-z'], { encoding: 'utf8' }).split('\0').filter(Boolean);
  const site = new Set(['index.html', ...ROUTES.exclude.flatMap((p) => [p.slice(1), `${p.slice(1)}.html`])]) // Pages serves x.html at /x;
  const hidden = files.filter((f) => !site.has(f));
  assert.ok(hidden.includes('README.md') && hidden.includes('functions/_middleware.js'), 'the list is not vacuous');
  for (const f of hidden) {
    const { res, seen } = await call(mod, '/' + f);
    assert.equal(res.status, 404, f);
    assert.equal(seen.next, 0, f);
  }
});

test('encoded, nested, traversal and case variants do not get past the allowlist', async () => {
  const mod = await load();
  for (const p of ['/%52EADME.md', '/README.md/', '/x/../README.md', '/og.png/../.smoke/RESULTS.md', '//README.md',
    '/README', '/OG.PNG', '/og.png.bak', '/x/og.png', '/.git/config']) {
    const { res, seen } = await call(mod, p);
    assert.equal(res.status, 404, p);
    assert.equal(seen.next, 0, p);
  }
});

test('a blocked path serves the not-found page with safe headers and no redirect', async () => {
  const { res, seen } = await call(await load(), '/README.md?a=1');
  assert.equal(await res.text(), 'NOT FOUND PAGE');
  assert.deepEqual(seen.assets, ['https://openstory.dawnstudio.app/404']);
  assert.equal(res.headers.get('content-type'), 'text/html; charset=utf-8');
  assert.equal(res.headers.get('cache-control'), 'no-store');
  assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
});

test('HEAD on a blocked path is a 404 with no body', async () => {
  const { res } = await call(await load(), '/README.md', 'HEAD');
  assert.equal(res.status, 404);
  assert.equal(res.body, null);
});

test('wildcard rules match by prefix and declared functions are passed through', async () => {
  const mod = await load({ ...ROUTES, exclude: ['/', '/assets/*'] }, { ...CONFIG, functions: ['/api/*', '/go'] });
  for (const [p, next] of [['/assets/a/b.css', 1], ['/api/x', 1], ['/go', 1], ['/assetsx', 0], ['/go/x', 0], ['/apix', 0]]) {
    assert.equal((await call(mod, p)).seen.next, next, p);
  }
});
