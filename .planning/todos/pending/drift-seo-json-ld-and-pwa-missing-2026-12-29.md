# No JSON-LD and no web app manifest

Severity: medium. Source: `.planning/audits/drift-2026-12-29.md` D7, checked at `f7164f6`.

## Evidence
`index.html:1-62` has title, description, canonical, Open Graph and Twitter tags, but no `application/ld+json` and no manifest. The standing canon rule "PWA + SEO" (Hector 2026-10-24, canon `memory/MEMORY.md:837`) asks for both on every site.

## Do
Add JSON-LD (`WebSite` or `CreativeWork`) and a manifest with icons. New files must go through the dawn-publish `sync`, or the middleware answers 404 for them.
