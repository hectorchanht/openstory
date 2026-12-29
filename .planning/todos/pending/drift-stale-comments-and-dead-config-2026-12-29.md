# Stale references, an unused handler, an old Node version

Severity: low. Source: `.planning/audits/drift-2026-12-29.md` D9, checked at `f7164f6`.

## Evidence
- `index.html:98` cites `~/workspace/dawn-game-analytics-standard.md` (v1). That path does not exist on this Mac; the canon copy is `workspace-root/dawn-game-analytics-standard.md`, now v1.2.
- `index.html:304-306` tracks `data-cta` clicks, but no element has `data-cta`, so `cta_click` can never fire.
- `.github/workflows/dawn-chrome.yml:12` uses Node 20, past its end of life (April 2026); `dawn-publish.yml:18` uses 24.
- `.smoke/RESULTS.md:3` is a one-off run from 2026-12-10 (1732 characters of text; now 1830).

## Do
Fix the reference with D6, drop or use `data-cta`, move the workflow to Node 24, and re-run or delete `RESULTS.md`, since CI already keeps smoke results.
