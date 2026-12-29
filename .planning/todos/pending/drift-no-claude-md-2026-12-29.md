# No CLAUDE.md, so the repo rules live only in file comments

Severity: low. Source: `.planning/audits/drift-2026-12-29.md` D8, checked at `f7164f6`.

## Evidence
There is no `CLAUDE.md` or `AGENTS.md` in the tree or in history. Rules an editor needs are scattered: edit `dawn-chrome.json` and sync, not the header or footer (`dawn-chrome.json:2`); run the publish `sync` for a new file (`functions/_middleware.js:3`); never edit `.smoke/check-site.py` or `404.html` here (`.smoke/check-site.py:5`, `404.html:11`). `README.md:5` and `README.en.md:5` give no commands.

## Do
Write a short `CLAUDE.md` with those rules and the four checks: `node --test`, chrome check, publish check, smoke.
