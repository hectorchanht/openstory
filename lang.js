// Dawn-Lang-Flow for this site: ?lang= wins, then localStorage["dawn-lang"], then EN. The choice is stored,
// shown in the address bar, and carried on every link to this site or another Dawn site.
// Load it in <head> (sets <html lang> before the first paint), then call OpenStoryLang.start(apply) after the body.
(function (root) {
  'use strict';
  var KEY = 'dawn-lang', HTML = { en: 'en', zh: 'zh-Hant' };
  function known(l) { return Object.prototype.hasOwnProperty.call(HTML, l); }

  function pick(search, stored) {
    var p = new URLSearchParams(search).get('lang');
    return known(p) ? p : known(stored) ? stored : 'en';
  }

  // The same link with the language on it; links that leave Dawn, and jumps inside the page, are left alone.
  function carry(href, l, base) {
    if (!href || href.charAt(0) === '#') return href;
    var u, b = new URL(base);
    try { u = new URL(href, b); } catch (e) { return href; }
    if (!/^https?:$/.test(u.protocol)) return href;
    if (u.origin !== b.origin && !/(^|\.)dawnstudio\.app$/.test(u.hostname)) return href;
    u.searchParams.set('lang', l);
    return u.href;
  }

  function read() { try { return root.localStorage.getItem(KEY); } catch (e) { return null; } }
  function store(l) { try { root.localStorage.setItem(KEY, l); } catch (e) { /* blocked storage: the URL still carries it */ } }

  var doc = root.document, now = pick(root.location.search, read());
  if (known(new URLSearchParams(root.location.search).get('lang'))) store(now);
  doc.documentElement.lang = HTML[now];

  function start(apply) {
    function set(l) {
      now = l;
      doc.documentElement.lang = HTML[l];
      doc.querySelectorAll('[data-lang]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-lang') === l)); });
      doc.querySelectorAll('a[href]').forEach(function (a) { a.setAttribute('href', carry(a.getAttribute('href'), l, root.location.href)); });
      if (apply) apply(l);
    }
    doc.querySelectorAll('[data-lang]').forEach(function (b) {
      b.addEventListener('click', function () {
        var l = b.getAttribute('data-lang');
        store(l);
        root.history.replaceState(null, '', carry(root.location.href, l, root.location.href));
        set(l);
      });
    });
    set(now);
  }

  root.OpenStoryLang = { pick: pick, carry: carry, start: start };
})(window);
