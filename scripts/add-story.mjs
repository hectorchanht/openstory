// Lists a finished story page everywhere the site names its stories: home (hero, list, ROADMAP, STATUS), sitemap,
// chrome config, sitemap test, READMEs, and the "Another story" ring. Write the page <slug>.html first.
// Run: node scripts/add-story.mjs story.json   (fields: .claude/skills/add-story/SKILL.md)
// It changes nothing unless every edit fits.
import fs from 'node:fs';

const need = ['slug', 'en', 'zh', 'label', 'hookEn', 'hookZh', 'hallEn', 'hallZh'];
const story = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
for (const k of need) if (!story[k]) throw new Error(`story.json: ${k} is missing`);
const { slug, en, zh, label, hookEn, hookZh, hallEn, hallZh } = story;
const LABELS = [['True story', '史實', 'True stories'], ['Retelling', '改編', 'Retellings'], ['Legend', '傳說', 'Legends'], ['Fiction', '小說', 'Fictions']];
const own = LABELS.find((l) => l[0] === label);
if (!own) throw new Error(`label must be one of: ${LABELS.map((l) => l[0]).join(', ')}`);
if (!fs.existsSync(`${slug}.html`)) throw new Error(`write ${slug}.html first`);

const ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ');
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const word = (n) => (n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? `-${ONES[n % 10]}` : ''));
const ODD = { one: 'first', two: 'second', three: 'third', five: 'fifth', eight: 'eighth', nine: 'ninth', twelve: 'twelfth' };
const ordinal = (n) => word(n).replace(/[a-z]+$/, (w) => ODD[w] ?? `${w.replace(/y$/, 'ie')}th`);
const HAN = '零一二三四五六七八九';
const han = (n) => (n < 10 ? HAN[n] : `${n < 20 ? '' : HAN[Math.floor(n / 10)]}十${n % 10 ? HAN[n % 10] : ''}`);

const files = {};
const edit = (f, re, to) => {
  const s = files[f] ?? fs.readFileSync(f, 'utf8');
  const hits = s.match(new RegExp(re.source, `${re.flags}g`))?.length ?? 0;
  if (hits !== 1) throw new Error(`${f}: expected one match, found ${hits}: ${re}`);
  files[f] = s.replace(re, to);
};

const home = fs.readFileSync('index.html', 'utf8');
if (home.includes(`href="/${slug}"`)) throw new Error(`${slug} is already listed`);
const rows = [...home.matchAll(/<li><a href="\/([^"]+)"[\s\S]*?<span class="tag"><span data-en>([^<]+)</g)];
const n = rows.length + 1, last = rows[0][1], first = rows.at(-1)[1];
const worn = (l) => rows.filter((r) => r[2] === l).length;
const others = LABELS.filter((l) => l !== own);
const url = 'https://openstory.dawnstudio.app/';
const firstNames = /<h1><span lang="en">([^<]+)<\/span><span lang="zh-Hant">([^<]+)</.exec(fs.readFileSync(`${first}.html`, 'utf8'));

edit('index.html', new RegExp(`Story № ${n - 1} is out`), `Story № ${n} is out`);
edit('index.html', new RegExp(`第 ${n - 1} 個故事已經出咗`), `第 ${n} 個故事已經出咗`);
edit('index.html', /<a class="read" href="[^"]+" data-cta="[^"]+">/, `<a class="read" href="/${slug}" data-cta="story-${n}">`);
edit('index.html', /<ul class="stories">\n/, () => `<ul class="stories">\n<li><a href="/${slug}" data-cta="story-${n}"><span class="story-name"><span data-en>${en}</span><span data-zh>${zh}</span></span><span class="tag"><span data-en>${own[0]}</span><span data-zh>${own[1]}</span></span><span class="hook"><span data-en>${hookEn}</span><span data-zh>${hookZh}</span></span></a></li>\n`);
edit('index.html', new RegExp(`, and (story № ${n - 1} from [^.]+?)\\. Next: story № ${n},`), `, $1, and story № ${n} from our ${hallEn}. Next: story № ${n + 1},`);
edit('index.html', new RegExp(`，同(來自[^，。]+嘅第 ${n - 1} 個故事)。下一步：第 ${n} 個故事`), `，$1，同來自${hallZh}嘅第 ${n} 個故事。下一步：第 ${n + 1} 個故事`);
edit('index.html', /[a-z-]+ stories are live in English and Traditional Chinese: .*?<\/a>, our [^.]+\./, `${word(n)} stories are live in English and Traditional Chinese: ${others.map((l) => `${word(worn(l[0]))} ${l[2]}`).join(', ')} and, with <a href="/${slug}">${en}</a>, our ${ordinal(worn(label) + 1)} ${label}.`);
edit('index.html', /[一二三四五六七八九十]+個故事已上線，有英文同繁體中文：.*?<\/a>。[一二三四五六七八九十]+個都/, `${han(n)}個故事已上線，有英文同繁體中文：${others.map((l) => `${han(worn(l[0]))}個${l[1]}`).join('，')}，仲有第${han(worn(label) + 1)}個${own[1]}<a href="/${slug}">《${zh}》</a>。${han(n)}個都`);

edit('sitemap.xml', new RegExp(`[^\\n]*<loc>${url}${last}</loc>[^\\n]*`), (l) => `${l}\n${l.replace(last, slug)}`);
edit('dawn-chrome.json', new RegExp(`( +"${last}\\.html")`), `$1,\n    "${slug}.html"`);
edit('tests/site.test.mjs', new RegExp(`\`\\$\\{home\\}${last}\`\\]`), () => `\`\${home}${last}\`, \`\${home}${slug}\`]`);

edit('README.en.md', /Status: [a-z-]+ stories are live/, `Status: ${word(n)} stories are live`);
edit('README.en.md', new RegExp(` and (\\[[^\\]]+\\]\\(${url}${last}\\)) \\(`), `, $1 and [${en}](${url}${slug}) (`);
edit('README.en.md', new RegExp(`Next: story № ${n}`), `Next: story № ${n + 1}`);
edit('README.md', /狀態：[一二三四五六七八九十]+個故事已上線/, `狀態：${han(n)}個故事已上線`);
edit('README.md', new RegExp(`同(\\[《[^》]+》\\]\\(${url}${last}\\))（`), `、$1同[《${zh}》](${url}${slug})（`);
edit('README.md', new RegExp(`下一步：第 ${n} 個`), `下一步：第 ${n + 1} 個`);

const link = (to, e, z) => `<a href="/${to}" data-cta="next-story"><span lang="en">${e}</span><span lang="zh-Hant">《${z}》</span></a>`;
const ring = /<a href="\/[^"]+" data-cta="next-story">.*?<\/a>/;
edit(`${last}.html`, ring, () => link(slug, en, zh));
edit(`${slug}.html`, ring, () => link(first, firstNames[1], firstNames[2]));

for (const [f, s] of Object.entries(files)) fs.writeFileSync(f, s);
console.log(`story № ${n} listed in: ${Object.keys(files).join(', ')}`);
