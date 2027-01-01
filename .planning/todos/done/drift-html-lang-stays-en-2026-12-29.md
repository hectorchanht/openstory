# The language toggle leaves `<html lang="en">` on Chinese text

Severity: medium. Source: `.planning/audits/drift-2026-12-29.md` D4, checked at `f7164f6`.

## Evidence
`index.html:94` swaps only the body classes; `index.html:2` stays `lang="en"`. Screen readers read the Chinese with English rules, and analytics reports `lang: en` for everyone (`index.html:176`).

## Do
Set `document.documentElement.lang` in the toggle (`zh-Hant-HK` / `en`), then remove the `todo` flag at `tests/page.test.mjs:197`.

## Done 2026-12-31
Fixed with story № 1: see the non-todo tests in `tests/page.test.mjs`.
