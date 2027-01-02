---
name: add-story
description: Use when a new OpenStory story goes out. Lists the finished page on the home page, sitemap, chrome config, READMEs and the "Another story" ring, then runs the checks.
---

# Add a story

1. Write `<slug>.html` from the newest story page, and its link card `og-<slug>.png` (the page's own scene, 1200 × 630).
2. Write `story.json` outside the repo with `slug`, `en`, `zh` (titles), `label`, `hookEn`, `hookZh`, `hallEn`, `hallZh`.
   `label` is True story, Retelling, Legend or Fiction. `hallEn` reads after "from our" (`hall of mirrors`), `hallZh` after 來自 (`鏡之館`).
3. `node scripts/add-story.mjs <path to story.json>`. It works out the numbers and the label counts, and writes nothing if one edit does not fit.
4. Check the date in STATUS and the READMEs: the script leaves it alone.
5. Add the story to the end of STORIES in `tests/story.test.mjs`, with a test for any number the page states.
6. `git add -N` the new files, `node scripts/dawn-chrome.mjs sync`, then `node dawn-publish.mjs sync .`
   (from hectorchanht/dawn-studio, `lib/dawn-publish/v1/dawn-publish.mjs`).
7. `npm test`. Then `node scripts/look-story.cjs <slug> <base url> <outdir>` looks at the page at 320 px in both languages;
   open the pictures it saves. Add `card` at the end to write the link card from the page's picture.
8. `python3 scripts/break-story.py breaks.json` (list of `[file, text, broken text]`, kept outside the repo): every break must turn the tests red.
