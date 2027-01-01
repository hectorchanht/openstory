# The footer says "No trackers" while the page runs PostHog

Severity: high. Source: `.planning/audits/drift-2026-12-29.md` D1, checked at `f7164f6`.

## Evidence
`dawn-chrome.json:14` and the synced `index.html:88` say "No trackers. / 零追蹤器。". `index.html:117` has a live PostHog key, `index.html:240` stores an anonymous id and `index.html:300` sends a pageview. The copy dates from `7663c08` (2026-11-24); `79ab052` (2026-11-30) added analytics and left it. The studio privacy page, linked from the same footer, says PostHog is used. The live page is byte-identical to the repo, so visitors see the false claim.

## Do
Change the tagline in `dawn-chrome.json` (for example "Anonymous analytics, no cookies"), run `node scripts/dawn-chrome.mjs sync`, remove the `todo` flag at `tests/page.test.mjs:203`.

## Done 2026-12-31
Fixed with story № 1: see the non-todo tests in `tests/page.test.mjs`.
