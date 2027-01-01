// lang.js running against a small fake DOM built from a page's own language buttons and links.
import fs from 'node:fs';
import vm from 'node:vm';

const src = fs.readFileSync(new URL('../lang.js', import.meta.url), 'utf8');

export function langDom({ page, url = 'https://openstory.dawnstudio.app/', store = {}, blocked = false }) {
  const node = (attrs) => ({ attrs, on: {}, getAttribute: (k) => attrs[k] ?? null, setAttribute: (k, v) => { attrs[k] = v; }, addEventListener(t, f) { this.on[t] = f; } });
  const buttons = [...page.matchAll(/<button\b[^>]*\bdata-lang="([^"]+)"/g)].map((m) => node({ 'data-lang': m[1] }));
  const links = [...page.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)].map((m) => node({ href: m[1] }));
  const document = { documentElement: { lang: '' }, querySelectorAll: (q) => (q === 'a[href]' ? links : buttons) };
  const window = {
    document, location: { href: url, search: new URL(url).search },
    history: { replaceState: (_, __, u) => { window.location.href = u; } },
    localStorage: {
      getItem: (k) => { if (blocked) throw new Error('blocked'); return store[k] ?? null; },
      setItem: (k, v) => { if (blocked) throw new Error('blocked'); store[k] = v; },
    },
  };
  vm.runInNewContext(src, { window, URL, URLSearchParams });
  window.OpenStoryLang.start();
  return { document, store, window, hrefs: () => links.map((l) => l.attrs.href), press: (l) => buttons.find((b) => b.attrs['data-lang'] === l).on.click() };
}
