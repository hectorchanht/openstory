# `session_end` is never sent, here and on the studio site

Severity: medium. Source: `.planning/audits/drift-2026-12-29.md` D3, checked at `f7164f6`.

## Evidence
`index.html:260` sets `state.enabled = false`, then `index.html:265` calls `flush()`, which returns at `index.html:211` when disabled. Every `session_end`, and any event still queued at `pagehide`, is lost. New in this audit: the module in dawn-studio `index.html`, `privacy.html` and `apps.html` is byte-identical, so they have the bug too. Session duration figures for these sites are therefore missing.

## Do
Flush before disabling, in the shared source first (see D6), then in each copy. Remove the `todo` flag at `tests/page.test.mjs:189`.
