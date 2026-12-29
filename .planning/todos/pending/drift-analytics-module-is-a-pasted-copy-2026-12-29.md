# The analytics client is a pasted copy of a shared module

Severity: medium. Source: `.planning/audits/drift-2026-12-29.md` D6, checked at `f7164f6`.

## Evidence
`index.html:97-294` calls itself "SINGLE SOURCE, do not fork" but is pasted inline, byte-identical to the copies in dawn-studio (see D3). The Dawn chrome, 404 and publish tools are fetched from `dawnstudio.app/lib/`; `lib/dawn-analytics/v1/dawn-analytics.js` answers 404 there and in the dawn-studio repo, and no other shared file was found. The duplicate sweep cannot see this: it does not scan HTML, so its zero does not cover `index.html`.

## Do
Reuse, do not fork: publish the module once as `dawnstudio.app/lib/dawn-analytics/v1/`, like `dawn-404`, and load it here. Allow for script blockers and an unreachable host. Consider scanning inline scripts in agent-board `tools/dup-sweep/sweep.js`.
