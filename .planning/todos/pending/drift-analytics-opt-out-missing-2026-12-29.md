# The promised analytics opt-out does not exist on this site

Severity: medium. Source: `.planning/audits/drift-2026-12-29.md` D2, checked at `f7164f6`.

## Evidence
`index.html:95` says "opt-out in footer/settings" and `index.html:111` says a settings toggle must call `DA.setOptOut`. Nothing calls it. The footer links to the opt-out on dawnstudio.app/privacy, but that flag is in localStorage (`index.html:122`), which browsers keep per origin, so it cannot reach openstory.dawnstudio.app. Only Do Not Track works here.

## Do
Add an opt-out control on this origin that calls `DA.setOptOut`, then remove the `todo` flag at `tests/page.test.mjs:207`. Every other subdomain that inlines the module needs the same check.
