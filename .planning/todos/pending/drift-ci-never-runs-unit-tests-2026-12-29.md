# No CI workflow runs the unit tests

Severity: medium. Source: `.planning/audits/drift-2026-12-29.md` D5, checked at `f7164f6`.

## Evidence
`f7164f6` added 32 tests in `tests/`. None of `.github/workflows/dawn-chrome.yml`, `dawn-publish.yml` or `smoke.yml` runs `node --test`, and no README mentions it. A regression in the publish middleware would show only if someone runs the suite by hand. The coverage audit of 2026-12-28 noted the gap but no todo was filed.

## Do
Add a job on push and pull_request that runs `node --test` (Node 24, no install step needed).
