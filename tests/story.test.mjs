// Every story and the founding brief it must keep: label, two languages, length, what is true / invented / unknown,
// a source anyone can open, and a page that can be found and shared. A new story is one more entry in STORIES.
// Run: node --test
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { langDom } from './lang-dom.mjs';

const read = (f) => fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const home = read('index.html');
const site = 'https://openstory.dawnstudio.app/';
const text = (h) => h.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
// the paragraphs of one language, as plain text
const only = (h, l) => [...h.matchAll(new RegExp(`<p[^>]* lang="${l}">([\\s\\S]*?)</p>`, 'g'))].map((p) => text(p[1])).join(' ');

// refrain: the line that comes back, and how often, in each language.
const STORIES = [
  { slug: 'the-night-clerk', label: /Retelling[\s\S]*改編/, refrain: [[/When the bell goes quiet/gi, 2], [/鐘聲一靜/g, 2]], says: [/found in mice/] },
  { slug: 'turn-the-chariot-round', label: /Legend[\s\S]*傳說/, refrain: [[/“Turn the chariot round/g, 4], [/「調轉車頭。」/g, 4]],
    says: [/not proven/, /happen to someone else: Vipassī/, /There is no chariot in it/] },
  { slug: 'a-candle-a-mile-away', label: /True story[\s\S]*史實/, refrain: [[/Make it dimmer\. Wait longer\./g, 3], [/整暗啲。等耐啲。/g, 3], [/there were the stripes/gi, 4]],
    says: [/2000 hours or about 3 months/, /A later review of his biography says about six weeks/, /No people, no events and nothing that anyone says/, /does not claim: that Taylor caught light one lump at a time/] },
  { slug: 'one-twig-one-stone', label: /Legend[\s\S]*傳說/, refrain: [[/>One twig\. One stone\. And back again\./g, 3], [/>一條樹枝。一粒石仔。再飛返去。/g, 3]],
    says: [/The bird is a legend/, /It no longer does\. It now belongs to another river system/, /The bird and the river meet only in our story/, /is not the goddess Nüwa/] },
  { slug: 'one-more-hop', label: /Fiction[\s\S]*小說/, refrain: [[/>“I don’t know yet,” said Oona\. “One more hop\.”/g, 3], [/>「仲未知。」烏娜話。「再跳一下。」/g, 3]],
    says: [/There is no Oona, no queen and no frog/, /it crossed the fence at hop 53/, /a close cousin of this rule/, /nobody has found the exact number/] },
  { slug: 'pass-it-on', label: /True story[\s\S]*史實/, refrain: [[/>Pass it on\. A little weaker\.</g, 3], [/>傳落去。再弱啲。</g, 3]],
    says: [/fell ill on 30 March/, /in effect volunteered by the state/, /that this was the first mumps vaccine/, /one of the first to have it, not the very first/, /A story is not medical advice/] },
  { slug: 'the-same-boat', label: /Fiction[\s\S]*小說/, refrain: [[/>One old plank out\. One new plank in\.</g, 3], [/>拆一塊舊。補一塊新。</g, 3]],
    says: [/The story is made up\. The puzzle is real/, /for a ship he went by the wood, so he would have taken Tam’s side/, /whole body is replaced every seven years\. It is not/, /nobody can show that the ship in Athens had ever belonged to Theseus/, /not the full papers/] },
  { slug: 'the-glass-case', label: /Retelling[\s\S]*改編/, refrain: [[/>Eyes shut\. Five minutes\. What do you see\?</g, 3], [/>合埋眼。五分鐘。你見到乜？</g, 3]],
    says: [/its results are averages/, /Neither experiment tested what June does/, /too small to be sure of/, /they could still have been chance/, /found no difference in the midterm exam/, /It is not a promise/, /we have read only its summary/] },
  { slug: 'four-not-three', label: /True story[\s\S]*史實/, refrain: [[/>One, two, three\. And one more\.</g, 3], [/>一個，兩個，三個。仲有一個。</g, 3]],
    says: [/it seemed to me often that we were four, not three/, /Shackleton does not say that he counted/, /The fourth shadow in the picture is ours too/, /no doubt that Providence guided us/, /it cannot tell us what, if anything, was there/, /Three of its men died/, /We have read only its summary/] },
  { slug: 'the-seabird', label: /Legend[\s\S]*傳說/, refrain: [[/>“Only the best for my guest\.”</g, 3], [/>「貴客到，梗係要最好。」</g, 3]],
    says: [/We cannot check that it happened/, /the book does not say that it died/, /The books give the lord no words at all/, /Neither book mentions the other one/, /The wish at the very end is only a wish/, /that does not show that he ever did/, /no source that settles which bird/] },
  { slug: 'the-last-apple', label: /Fiction[\s\S]*小說/, refrain: [[/>“Multiply the two\. Keep it the same\.”</g, 3], [/>「兩邊相乘，答案不變。」</g, 3]],
    says: [/The shop is made up\. The rule is real/, /Nobody swaps apples on Uniswap/, /every trade pays a fee of 0\.3%, so the answer does not stay quite the same/, /real barrels have owners/, /the owners can carry the barrels away/, /A story is not financial advice/, /The rule cannot tell you/, /gave the credit to Martin Köppelmann/, /not the proofs/] },
  { slug: 'the-empty-column', label: /Retelling[\s\S]*改編/, refrain: [[/>“Write what is there\. Not one word more\.”</g, 3], [/>「有嘅就寫。一個字都唔好加。」</g, 3]],
    says: [/Dora is made up\. The page is real/, /Nobody knows who wrote this page/, /And the reason is ours/, /it does not say “I don’t know”/, /Another would accept both/, /There are three more in the Old Testament/, /Whether Mark meant to stop there/, /is a question of faith\. This page does not try to answer it/, /not the whole book/] },
  { slug: 'not-who-but-how-many', label: /True story[\s\S]*史實/, refrain: [[/>Nobody could say who\. But they could say how many\.</g, 3], [/>冇人講得出係邊個。但係講得出有幾多個。</g, 3]],
    says: [/No people, no events and no speeches/, /We have not seen the letter Webster sent/, /not every widow in our numbers was paid/, /It cannot tell you about yourself/, /The title page of 1748 names neither of them/, /we have not found a source from the time for it/, /We have not seen the magazine itself/, /not every page/, /A story is not insurance advice/] },
  { slug: 'easy-to-say', label: /Legend[\s\S]*傳說/, refrain: [[/>“A child of three can say it\.<br>A man of eighty cannot do it\.”</g, 3], [/>「三歲細路都識講。<br>八十歲老人都做唔到。」</g, 3]],
    says: [/Nobody can show that it took place/, /its old man is a hundred, not eighty/, /Bai did not come to Hangzhou until 822/, /Everything after the line in the middle/, /no book says that the old man meant himself/, /we have not read all of them/, /Its life of him does not mention Bai/, /not the whole books/] },
  { slug: 'seven-bridges', label: /Retelling[\s\S]*改編/, refrain: [[/>“Seven bridges\. Each one once\.”</g, 3], [/>「七條橋。<br>每條行一次。」</g, 3], [/Six\. One left over\./g, 3], [/六條。差一條。/g, 3]],
    says: [/nobody claimed that it could/, /We do not know of anybody who spent a week trying/, /Nor do we know that a person in the city found the reason before he did/, /are not a map/, /Nobody has found a quick test that works for every map, and nobody has proved that there is none/, /by one count the walk can now be done, by another it still cannot/, /he did not prove that part in full/, /only Wikipedia’s summary , not his paper/] },
  { slug: 'two-quilts-one-bed', label: /Fiction[\s\S]*小說/, refrain: [[/>“I won’t tell you,” said (?:Grandmother|Tilda)\. “But I will ask you\.”</g, 3], [/>(?:嫲嫲|蒂達)話：<br>「我唔會講你知。<br>但係我會問你。」</g, 3]],
    says: [/In the Meno there is no cloth and no cutting/, /Socrates draws the line from corner to corner himself/, /He was a slave\. Meno owned him/, /A real seam eats a little cloth/, /he is not sure of everything he has said/, /almost half the people who had gone through every question could not then double a square of a different size/, /We cannot tell whether this lesson ever took place/, /not the whole book/, /We have read only its summary/] },
  { slug: 'the-horse-who-knew-when-to-stop', label: /True story[\s\S]*史實/, refrain: [[/>Tap, tap, tap\.<br>And then he stopped\.</g, 3], [/>嗒，嗒，嗒。<br>跟住，佢停咗。</g, 3]],
    says: [/No people, no events and no speeches/, /the book does not say who asked it/, /That is his estimate\. He never measured it on the man himself/, /They did not say that Hans could think/, /Stumpf wrote “probably”, and so do we/, /his end is not known in detail/, /We have not found a source from the time/, /warned against deciding about every animal from one horse/, /nobody could tell for certain whether the dogs had followed their handlers/, /In truth the thirteen came in September/, /not the whole book/] },
  { slug: 'the-first-word', label: /Legend[\s\S]*傳說/, refrain: [[/>He gave them milk\.<br>He said not a word\.</g, 3], [/>佢餵佢哋飲奶。<br>一個字都冇講。</g, 3]],
    says: [/In Herodotus nobody goes back to the hut, and nobody suspects the goats/, /Herodotus has the goats brought to the children, and says no more about them/, /It could not show what the king wanted/, /It was also cruel/, /Nobody can show that it did/, /It may have been a sound that babies make by themselves/, /Never keep words from a baby/, /Nobody had kept them apart/, /Farrar himself liked the story, and thought that it was true/, /We read those two chapters, not the whole book/, /we do not know of one that can/] },
  { slug: 'what-the-hand-knows', label: /Retelling[\s\S]*改編/, refrain: [[/>“Not too slow\.<br>Not too fast\.”</g, 3], [/>「唔好太慢。<br>唔好太快。」</g, 3]],
    says: [/The old tale mentions a son, and gives him no name and no words/, /His last question, here, is a flat statement/, /Everything after the line in the middle is ours/, /Nobody can show that it did/, /scholars doubt that he wrote this chapter himself/, /Neither book tells us/, /So the wheelmaker was not right about everything/, /two studies cannot settle it/, /not the whole books/, /We read only its summary/] },
  { slug: 'seven-in-ten', label: /Fiction[\s\S]*小說/, refrain: [[/>“How sure\?<br>Write it down\.”</g, 3], [/>「有幾肯定？<br>寫低佢。」</g, 3]],
    says: [/The village is made up, and the sum is real/i, /Bram is not one of them/, /Pia goes a little too far/, /by luck alone/, /Ten evenings are too few to say/, /So the number alone is not enough/, /We have read only its summary/, /We worked out the scores and the chances ourselves/] },
  { slug: 'the-wave-with-no-earthquake', label: /True story[\s\S]*史實/, refrain: [[/>The sea came in\.<br>The land lay still\.</g, 3], [/>海水湧入嚟。<br>塊地冇郁過。</g, 3]],
    says: [/No people, no events and no speeches are added/, /The line that comes back is ours/, /is our thought, not his/, /The headman’s page did not solve the puzzle/, /but the page is not signed/, /Nobody is sure any more what it meant/, /Nobody can show for certain that it was this one/, /Nobody can name the day/, /but not the whole book/, /We read only the summary of the first/, /A story is not safety advice/] },
  { slug: 'the-birds-and-the-curtain', label: /Legend[\s\S]*傳說/, refrain: [[/>It was only paint\.<br>But what paint!</g, 3], [/>不過係顏料。<br>但係畫得真好！</g, 3]],
    says: [/Nobody can show that they happened/, /Pliny himself writes only that it is said/, /The line that comes back is ours/, /In Pliny he only asks for the curtain to be taken away/, /are our thought, not his/, /We know of no painting by either man that is left/, /We have not looked for a test/, /Pliny gives him no words at all/, /not the whole book/, /Seneca adds “I think”/, /Only do not say that it surely happened/] },
  { slug: 'the-donkeys-shadow', label: /Retelling[\s\S]*改編/, refrain: [[/>“The donkey, yes\.<br>The shadow, no\.”</g, 3], [/>「你租隻驢仔。<br>冇租個影。」</g, 3]],
    says: [/That does not prove that he ever told it/, /has no trial in it/, /it is unlikely that he wrote it/, /The books do not agree/, /The yawn, the fish and the snoring are ours/, /Everything after the line in the middle is ours/, /The donkey in it is far too big/, /In the three tellings we read, Demosthenes never says/, /Nobody can show that he did/, /not the whole book/, /A story is not legal advice/] },
  { slug: 'go-and-fetch-it', label: /Fiction[\s\S]*小說/, refrain: [[/>“Has it gone\?<br>Go and fetch it\.”</g, 3], [/>「唔見咗？<br>去攞返佢。」</g, 3]],
    says: [/The harbour, the song and the people are made up\. The counting is not/, /is probably “decidedly more advantageous”/, /his numbers were few and uncertain/, /He did both tests himself, at different times/, /less than half as many readings/, /would surely not land on these exact numbers/, /waiting is not a cure/, /He had one person to test, himself/, /We have read only its summary/, /parts of the other two/, /A story is not a sea chart/] },
  { slug: 'not-a-word-is-mine', label: /Legend[\s\S]*傳說/, refrain: [[/>“Not a word is mine\.<br>I heard it so\.”</g, 3], [/>「冇一個字係我作。<br>我聽返嚟係噉。」</g, 3]],
    says: [/Whether it happened is another matter/, /The discourses themselves do not say who is speaking/, /The line that comes back is ours/, /we gave it to Purana as well/, /Ananda is scolded for five things, not one/, /spoke up for women who wanted to become nuns/, /is our reading\. The book only shows that they were kept/, /We do not know of any witness from outside the tradition/, /We read parts of each/, /What the teaching means is for others to say/] },
  { slug: 'push-against-what', label: /True story[\s\S]*史實/, refrain: [[/>Push against what\?<br>There is no air\.</g, 3], [/>靠乜嘢推？<br>嗰度冇空氣。</g, 3]],
    says: [/rests on what one student remembered/, /The line that comes back is ours/, /We joined many shots into one/, /left out what the editorial got right/, /might reach the Moon/, /We put them into Chinese ourselves/, /It was not signed/, /does not mention the book/, /we have not searched its whole archive/, /we could not open the newspaper’s own archive/, /never a gun/] },
  { slug: 'come-to-bremen', label: /Retelling[\s\S]*改編/, refrain: [[/>Come to Bremen\.<br>We will make music\.</g, 3], [/>一齊去不來梅。<br>一齊玩音樂。</g, 3]],
    says: [/The line that comes back is ours/, /is the book’s own line/, /We made it softer/, /The cock is to lose his head that same evening/, /never says how many robbers there were\. We drew three/, /there is no proof/, /says German Wikipedia/, /We have not checked them in the city’s own records/, /We read part of the Grimms’ notes/] },
  { slug: 'not-there-yet', label: /Fiction[\s\S]*小說/, refrain: [[/>“How was today\?”<br>“I’m not there yet\.”</g, 2], [/>「今日過成點？」<br>「我仲未寫到。」</g, 2], [/>“How was today\?”<br>“I looked up\.”</g, 1], [/>「今日過成點？」<br>「我抬起頭。」</g, 1]],
    says: [/Her trouble is famous/, /Tristram has no Aunt Dot/, /A real writer speeds up, slows down and skips/, /may also come back to the nest to sleep/, /You need not be/, /a habit, and not a proof/, /and not the whole novel/, /We read that section and the start of the next/, /The Chinese wording of both writers is ours/] },
  { slug: 'take-the-broom', label: /True story[\s\S]*史實/, refrain: [[/>It was not a yes\.<br>It was not a no\.</g, 3], [/>冇話好。<br>亦冇話唔好。</g, 3], [/>It was a yes\.</g, 1], [/>係話好。</g, 1]],
    says: [/we have no other witness/, /We followed the later book/, /neither may be exact/, /The line that comes back is ours/, /gives him a bed in the school for those hours, and we left that out/, /are our guess/, /We have only his side\. We did not find hers/, /He did not do it alone/, /asked Black people to give up too much/, /There we read only the pages about/, /and we read part of it/, /The Chinese wording of every quotation is ours/] },
  { slug: 'the-frozen-horn', label: /Retelling[\s\S]*改編/, refrain: [[/>He blew and he blew\.<br>Not a sound came out\.</g, 3], [/>佢吹呀吹。<br>一聲都冇。</g, 3], [/>Nobody blew\.<br>Out came the tune\.</g, 1], [/>冇人吹。<br>首歌走咗出嚟。</g, 1]],
    says: [/Sound does not freeze\. The story is a joke/, /Nobody had asked him, and it is said that it made him bitter/, /The line that comes back is ours/, /In the book the driver blows once, for the signal/, /the Baron balances the coach on his head/, /We found no proof either way/, /We did not find a test, so we do not say/, /not the whole of either book/, /rest on Wikipedia/, /All the Chinese wording is ours/] },
  { slug: 'the-missing-minute', label: /Legend[\s\S]*傳說/, refrain: [[/>The film stopped\.<br>The street did not\.</g, 3], [/>菲林停咗。<br>條街冇停。</g, 3], [/>The film stopped\.<br>The lady did not\.</g, 1], [/>菲林停咗。<br>位女士冇停。</g, 1], [/>The film ran on\.<br>The minute was gone\.</g, 1], [/>菲林繼續行。<br>嗰分鐘唔見咗。</g, 1]],
    says: [/That it happened is not/, /He was not the first/, /The line that comes back is ours/, /does not say how many/, /He does not name the vanishing lady there/, /we do not know who/, /Only Méliès tells it/, /impossible to check/, /prefers to believe him/, /All three are lost/, /We found no proof either way/, /not the whole essay/, /We did not read each historian’s own book/, /rest on Wikipedia/, /All the Chinese wording is ours/] },
  { slug: 'the-ninth-line', label: /Fiction[\s\S]*小說/, refrain: [[/>“What’s the ninth\?”<br>“Everybody knows\.”</g, 3], [/>「第九條係乜？」<br>「人人都知啦。」</g, 3], [/>“What’s the ninth\?”<br>“Bring the lamp\.”</g, 1], [/>「第九條係乜？」<br>「攞盞燈嚟。」</g, 1]],
    says: [/The place of the ninth oath was left blank in the Chinese copy/, /This was no kind little club/, /it is a crime to belong to one/, /Kiu’s porters are not a secret society/, /is our answer, and not a finding/, /could not trace it/, /We read all the oaths, and not the whole article/, /rest on the OpenTriad card/, /The Chinese wording of the English sources is ours/] },
  { slug: 'ask-again', label: /Legend[\s\S]*傳說/, refrain: [[/>“Is that all\?”<br>“That is all\.”</g, 3], [/>「就係咁多？」<br>「就係咁多。」</g, 3], [/>“Is that all\?”<br>“Ask again\.”</g, 1], [/>「就係咁多？」<br>「再問一次。」</g, 1]],
    says: [/how Herodotus, a Greek writer, told it about a century later/, /simply an invention of the Delphic priesthood/, /We also left things out/, /sold its people as slaves/, /For the shield we read only the summary/] },
  { slug: 'i-will-remember', label: /Retelling[\s\S]*改編/, refrain: [[/>Tap on the mouth\.<br>Tap on the ear\.</g, 3], [/>輕輕拍嘴。<br>輕輕拍耳。</g, 3], [/>Nobody tapped\.<br>Nobody heard\.</g, 1], [/>冇人拍。<br>冇人聽到。</g, 1]],
    says: [/the second half is ours/, /We made him forget, where Swift made him cruel/, /the king never sends the flappers away/, /some people need no tap/, /We left out Swift’s jokes about the wives/, /he reports what friends believed/, /We found no proof either way/, /We did not look for a study, so we do not say/, /not the company called OpenAI/, /We read chapter 2 in full, and parts of chapters 1, 3 and 4/, /We read only those pages/, /Claude, the AI made by the same company, helped to write this page/, /The Chinese wording of all of them is ours/] },
  { slug: 'who-says-so', label: /True story[\s\S]*史實/, refrain: [[/>“The war is over!”<br>“Who says so\?”</g, 3], [/>「打完仗喇！」<br>「邊個講㗎？」</g, 3]],
    says: [/The line that comes back is ours/, /No paper that we read says that anybody in the crowd asked it/, /Some surely danced at once/, /It doubted the cable, but it still printed it/, /Another agency passed the false news on/, /it was writing about a rival/, /was no friend of its rival/, /no source says how many cars there were/, /gives that official no name/, /People disagreed at once/, /We leave that one to you/, /We read the reports on the armistice, not the whole papers/, /It is a fan page, and not the team’s own/, /The Chinese wording of all of them is ours/] },
  { slug: 'the-cat-in-the-window', label: /Fiction[\s\S]*小說/, refrain: [[/>Same window\.<br>Same cat\.</g, 3], [/>同一個窗。<br>同一隻貓。</g, 3], [/>Same window\.<br>Warm cat\.</g, 1], [/>同一個窗。<br>隻貓暖笠笠。</g, 1]],
    says: [/the town are made up\. The trick is real/, /A careful one would have looked at his own picture/, /So the question is not what kept Ines safe/, /Even that is not a full promise/, /where the story has three/, /its numbers show only a part/, /The fingerprint cannot say/, /would mark honest Mrs Bell’s card as well/, /so we do not say that it would/, /passes it on as he heard it/, /The Chinese wording of every source is ours/, /A story is not legal advice/] },
  { slug: 'the-golden-tooth', label: /Retelling[\s\S]*改編/, refrain: [[/>They all asked why\.<br>Nobody asked if\.</g, 3], [/>人人都問點解。<br>冇人問係咪。</g, 3], [/>They all asked why\.<br>One boy asked if\.</g, 1], [/>人人都問點解。<br>一個男仔問係咪。</g, 1]],
    says: [/Let us be assured of the Matter of Fact/, /It does not rule that a claim is true/, /Fontenelle does not say who asked the goldsmith/, /is the story’s line, and not the whole truth/, /the stone was right, because the outside was gold/, /only “if I remember aright”/, /may have passed on an ending that he had not checked/, /we have read only the summary/, /We have not seen the books of 1595 themselves/] },
  { slug: 'not-his-book', label: /True story[\s\S]*史實/, refrain: [[/>It was not his book\.<br>He read it anyway\.</g, 2], [/>本書唔係佢嘅。<br>佢照讀。</g, 2], [/>This one was his book\.<br>He sent it away\.</g, 1], [/>呢本書係佢嘅。<br>佢送咗出去。</g, 1], [/>It was not his book\.<br>But he was in it\.</g, 1], [/>本書唔係佢嘅。<br>但係佢喺入面。</g, 1]],
    says: [/“anyway” does not mean in secret/, /not what he saw the first time/, /another man’s lost job/, /his result does not yet show that they are/, /may not be the first time that the book named him/, /Faraday does not say, and we have found nobody who can prove it/, /We have not found his answer/, /did not read all of it/, /a door into depth, not a cage/] },
  { slug: 'any-questions', label: /Legend[\s\S]*傳說/, refrain: [[/>“Enough, my friend\.<br>He is tired\.”</g, 3], [/>「夠喇，朋友。<br>佢好攰喇。」</g, 3], [/>“Enough, Ananda\.<br>Let him ask\.”</g, 1], [/>「夠喇，阿難。<br>俾佢問。」</g, 1], [/>“So tell a friend\.<br>Let him ask\.”</g, 1], [/>「噉就話俾朋友知。<br>俾佢問。」</g, 1]],
    says: [/Nobody can show that it happened/, /So let a friend tell a friend\.”/, /He was not being unkind/, /The Pali book does not say\. The four Chinese versions that we looked at all say 120/, /That is a claim for his own side/, /“Do not look for the name” is ours/, /is how we read it/, /The five hundred do not say/, /We did not look for a study/, /not a perfect mask/, /We do not link to it here/, /not the whole discourse/] },
].map((s) => {
  const page = read(`${s.slug}.html`);
  return { ...s, page, url: site + s.slug, main: page.slice(page.indexOf('<main'), page.indexOf('</main>')), story: /<article class="story"[\s\S]*?<\/article>/.exec(page)[0] };
});
const { page, url, main } = STORIES[0];

test('every story page in the repo is in STORIES, so none ships untested', () => {
  const pages = fs.readdirSync(new URL('..', import.meta.url)).filter((f) => f.endsWith('.html') && /<article class="story"/.test(read(f)));
  assert.deepEqual(pages.sort(), STORIES.map((s) => `${s.slug}.html`).sort());
});

test('language: ?lang= wins, then the stored choice, then EN; unknown values and blocked storage are safe', () => {
  const lang = (o) => { const p = langDom({ page, ...o }); return [p.document.documentElement.lang, p.store['dawn-lang']]; };
  assert.deepEqual(lang({ url: `${url}?lang=zh`, store: { 'dawn-lang': 'en' } }), ['zh-Hant', 'zh']);
  assert.deepEqual(lang({ url, store: { 'dawn-lang': 'zh' } }), ['zh-Hant', 'zh']);
  assert.deepEqual(lang({ url: `${url}?lang=toString` }), ['en', undefined]);
  assert.deepEqual(lang({ url, blocked: true }), ['en', undefined]);
});

test('language: the choice is stored, shown in the address and carried on Dawn links only', () => {
  const p = langDom({ page, url: `${url}?x=1` });
  p.press('zh');
  assert.equal(p.store['dawn-lang'], 'zh');
  assert.equal(p.window.location.href, `${url}?x=1&lang=zh`);
  assert.ok(p.hrefs().includes('https://openstory.dawnstudio.app/?lang=zh'));
  assert.ok(p.hrefs().includes('https://openpaper.dawnstudio.app/papers/sleep-memory-interneurons?lang=zh'));
  assert.ok(p.hrefs().includes('https://doi.org/10.1016/j.neuron.2026.09.031'), 'a link that leaves Dawn is untouched');
  const h = langDom({ page: home });
  h.press('zh');
  assert.ok(h.hrefs().includes(`${url}?lang=zh`), 'home carries the language to the story');
});

for (const { slug, label, refrain, says, page, url, main, story } of STORIES) {
  test(`${slug}: every EN line has its 繁中 twin right behind it`, () => {
    const en = main.match(/<(p|span)\b[^>]* lang="en">/g).length;
    const pairs = [...main.matchAll(/<(p|span)\b[^>]* lang="en">([\s\S]*?)<\/\1><\1\b[^>]* lang="zh-Hant">([\s\S]*?)<\/\1>/g)];
    assert.ok(en > 40);
    assert.equal(pairs.length, en);
    for (const [, , e, z] of pairs) { assert.ok(text(e)); assert.match(z, /[\u4e00-\u9fff]/); }
  });

  test(`${slug}: the story keeps the brief: length, and one line that comes back`, () => {
    const en = [...story.matchAll(/<p[^>]* lang="en">([\s\S]*?)<\/p>/g)].map((m) => text(m[1])).join(' ');
    const words = en.split(' ').length;
    assert.ok(words >= 400 && words <= 700, `${words} words`);
    for (const [line, times] of refrain) assert.equal(story.match(line)?.length, times, String(line));
  });

  test(`${slug}: the label comes before the story, and the page says what is true, invented and unknown`, () => {
    const labelText = /<p class="label">([\s\S]*?)<\/p>/.exec(main)[1];
    assert.match(labelText, label);
    assert.ok(main.indexOf('class="label"') < main.indexOf('class="story"'));
    for (const h of ['What is true', 'What we made up', 'What nobody knows yet', 'Where it comes from']) assert.ok(main.includes(`<h2><span lang="en">${h}</span>`), h);
    for (const s of says) assert.match(text(main), s);
  });

  test(`${slug}: the page can be found and shared`, () => {
    const meta = (k) => new RegExp(`<meta (?:property|name)="${k}" content="([^"]+)"`).exec(page)?.[1];
    assert.ok(page.includes(`<link rel="canonical" href="${url}">`));
    assert.equal(meta('og:url'), url);
    assert.ok(meta('description').length <= 170, `${meta('description').length}`);
    const png = fs.readFileSync(new URL(`..${new URL(meta('og:image')).pathname}`, import.meta.url));
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630]);
    const work = JSON.parse(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(page)[1])['@graph'][0];
    assert.equal(work.url, url);
    for (const u of work.isBasedOn) assert.ok(main.includes(`<a href="${u}">`), u);
    for (const p of [`/${slug}`, '/lang.js', '/story.css', '/analytics.js', `/og-${slug}.png`]) assert.ok(JSON.parse(read('_routes.json')).exclude.includes(p), p);
  });
}

test('the lamp keeps the rhythm the page states, and stays still under reduced motion', () => {
  assert.match(text(main), /around 0\.015 times a second\. That is about once every 67 seconds/);
  assert.equal(Math.round(1 / 0.015), 67);
  assert.match(page, /@media \(prefers-reduced-motion:no-preference\)\{\.lamp\{animation:hush 67s/);
});

test('one-more-hop: the numbers the page states come out of the rule z² + c', () => {
  // the hop at which the frog is first more than 2 from the well, or 0 if it is still inside after n hops
  const leaves = (x, y, n = 2000) => { let a = 0, b = 0; for (let i = 1; i <= n; i++) { [a, b] = [a * a - b * b + x, 2 * a * b + y]; if (a * a + b * b > 4) return i; } return 0; };
  const { main: hop, story: tale } = STORIES.find((s) => s.slug === 'one-more-hop');
  const [, west, north, at] = /([\d.]+) to the west and ([\d.]+) to the north\. We ran the rule there, and it crossed the fence at hop (\d+)/.exec(text(hop));
  assert.equal(leaves(-west, +north), +at);
  assert.ok(text(tale).includes('at the fifty-third hop') && tale.includes('第五十三下') && at === '53');
  assert.equal(leaves(3, 1), 1, 'far away: gone in one hop');
  assert.equal(leaves(-0.1, 0.2), 0, 'close to the well: stays');
  for (let x = -2; x <= 0.25; x += 0.001) assert.equal(leaves(x, 0), 0, `the line west stays at ${x}`);
  assert.ok(leaves(-1.76, 0.003) === 0 && leaves(-1.76, 0.03) > 0 && leaves(-1.65, 0.003) > 0, 'the speck is there, and is small');
  // size of the speck: from its notch to the centre of its head, against the same distance on the whole (0.25 to -1)
  const sixth = (c) => { let z = 0; for (let i = 0; i < 6; i++) z = z * z + c; return z; };
  let [lo, hi] = [-1.7735, -1.7722];
  for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (Math.sign(sixth(m)) === Math.sign(sixth(lo))) lo = m; else hi = m; }
  const ratio = 1.25 / (-1.75 - lo);
  assert.ok(ratio > 45 && ratio < 60, `${ratio} times smaller`);
});

test('pass-it-on: the story, its notes and its picture agree on the numbers in the 1966 paper', () => {
  const { main: notes, story: tale, page: whole } = STORIES.find((s) => s.slug === 'pass-it-on');
  const [, sick, of, vaccinated, outOf, stated] = /It reached (\d+) of the (\d+) without the vaccine, and (\d+) of the (\d+) with it\. The paper calls that (\d+)% protection/.exec(text(notes));
  assert.deepEqual([sick, of, vaccinated, outOf].map(Number), [61, 100, 2, 100]);
  assert.equal(Math.round(100 * (1 - (vaccinated / outOf) / (sick / of))), +stated);
  for (const s of ['hundred without the vaccine, sixty-one', 'hundred with it, two did', 'After twelve times', 'Seventeen times.', '六十一個中招', '傳咗十二次', '十七次。']) assert.ok(text(tale).includes(s), s);
  assert.equal(whole.match(/<g class="germ"/g).length, 17, 'the picture shows one egg for each passage');
});

test('the-same-boat: one plank each spring, and the ages, the notes and the picture agree', () => {
  const { main: notes, story: tale, page: whole } = STORIES.find((s) => s.slug === 'the-same-boat');
  const WORDS = { six: 6, nine: 9, thirty: 30, 'thirty-eight': 38 };
  const [planks, start, last] = [/made of ([a-z-]+) planks/, /The spring she was ([a-z-]+)/, /until Mina was ([a-z-]+), and took out the very last/].map((r) => WORDS[r.exec(text(tale))[1]]);
  assert.equal(start + planks - 1, last, 'the first plank goes at nine, so the thirtieth goes at thirty-eight');
  assert.ok(text(notes).includes('starting when Mina was nine, brings her to the thirtieth at thirty-eight'));
  for (const s of ['九歲嗰年春天', '三十塊板砌成', '三十八歲，拆走最後一塊', '三十塊舊板全部砌返埋']) assert.ok(text(tale).includes(s), s);
  const boats = whole.split('<g class="bob">').slice(1).map((b) => b.match(/<path class="plank"/g).length);
  assert.deepEqual(boats, [planks, planks], 'two boats in the picture, thirty planks each');
});

test('the-glass-case: the minutes add up, the story fits the experiment, and the desk in her head is the desk in the room', () => {
  const { main: notes, story: tale, page: whole } = STORIES.find((s) => s.slug === 'the-glass-case');
  const N = { five: 5, seven: 7 };
  const [, m1, m2, d1, d2, least, most] = /for ([a-z]+) to ([a-z]+) minutes a day, for ([a-z]+) to ([a-z]+) days\. That is between (\d+) and (\d+) minutes in all/.exec(text(notes));
  assert.deepEqual([N[m1] * N[d1], N[m2] * N[d2]], [+least, +most]);
  assert.ok(text(notes).includes(`每日五至七分鐘，做五至七日，即係前後一共 ${least} 至 ${most} 分鐘`));
  // the experiment: a week before, five minutes or more, the call the night before, hopes one full grade lower, several points
  for (const s of ['exam was a week away', 'The night before the exam, the telephone rang', 'a whole grade lower than the one she had hoped for a week ago', 'It was several points', '仲有一個禮拜', '考試前一晚，電話響', '低咗成級', '係高幾分']) assert.ok(text(tale).includes(s), s);
  const scene = /<svg class="scene"[\s\S]*?<\/svg>/.exec(whole)[0];
  assert.equal(scene.match(/<use href="#desk"/g).length, 2, 'one drawing of the desk: in her head, and in the room');
  const dream = /<g class="dream">[\s\S]*?<\/g><\/g>/.exec(scene)[0];
  assert.ok(!dream.includes('#desk') && dream.includes('#ffd166'), 'only the glass case fades');
  assert.match(whole, /@media \(prefers-reduced-motion:no-preference\)\{\.dream\{/);
});

test('four-not-three: the hours, the days and the men add up, and the picture has three men and four shadows', () => {
  const { main: notes, story: tale, page: whole } = STORIES.find((s) => s.slug === 'four-not-three');
  const n = text(notes);
  const start = Date.UTC(1916, 4, 19, 3), seen = Date.UTC(1916, 4, 20, 13, 30);
  assert.equal(new Date(start).getUTCDay(), 5, '19 May 1916 was a Friday');
  assert.ok(n.includes(`already ${(seen - start) / 36e5 - 0.5} and a half hours`) && n.includes(`已經係 ${(seen - start) / 36e5 - 0.5} 個半鐘`));
  const days = (Date.UTC(1916, 7, 30) - Date.UTC(1916, 4, 20)) / 864e5;
  assert.ok(n.includes(`on 30 August, ${days} days after`) && n.includes(`之後 ${days} 日`));
  const [, away, all] = /Three walked, three waited on the beach and (\d+) waited on Elephant Island: all (\d+) were saved/.exec(n);
  assert.equal(3 + 3 + +away, +all);
  for (const s of ['Twenty-two of their friends', 'All twenty-two were alive', 'Three times the ice turned Shackleton back', '二十二個朋友', '二十二個，全部生還']) assert.ok(text(tale).includes(s), s);
  const scene = /<svg class="scene"[\s\S]*?<\/svg>/.exec(whole)[0];
  assert.deepEqual([scene.match(/<use href="#man"/g).length, scene.match(/<use href="#shade"/g).length], [3, 4]);
  assert.match(whole, /@media \(prefers-reduced-motion:no-preference\)\{\.fourth\{/);
});

test('the-seabird: the years add up, and the picture shows the feast the story tells of, untouched', () => {
  const { main: notes, story: tale, page: whole } = STORIES.find((s) => s.slug === 'the-seabird');
  const n = text(notes);
  const [, died] = /records his death in the year we call (\d+) BC/.exec(n);
  // Zuozhuan: he died in year 10 of Duke Wen, whose year 1 is 626 BC
  assert.equal(626 - (10 - 1), +died);
  const [, born, after] = /born around (\d+) BC, about (\d+) years after the minister died/.exec(n);
  assert.equal(Math.round((died - born) / 10) * 10, +after);
  assert.ok(n.includes(`公元前 ${died} 年過身`) && n.includes(`公元前 ${born} 年左右出世，即係嗰位大臣死後大約 ${after} 年`));
  for (const s of ['an ox killed, and a sheep, and a pig', 'On the third day, the bird was dead', 'it stayed for three days', '一隻牛、一隻羊、一隻豬', '第三日，隻鳥死咗', '一停就三日']) assert.ok(text(tale).includes(s), s);
  const scene = /<svg class="scene"[\s\S]*?<\/svg>/.exec(whole)[0];
  assert.deepEqual(['href="#dish"', 'id="cup"', 'id="bird"'].map((k) => scene.split(k).length - 1), [3, 1, 1], 'a dish for each animal, one cup, one bird');
  assert.match(whole, /@media \(prefers-reduced-motion:no-preference\)\{\.bell\{/);
});

test('the-last-apple: every price comes out of the rule on the wall, and the picture shows the barrels the cook left', () => {
  const { main: notes, story: tale, page: whole } = STORIES.find((s) => s.slug === 'the-last-apple');
  const [n, t] = [text(notes), text(tale)];
  const k = 60 * 60;
  const cost = (from, to) => k / to - k / from; // walnuts to pay for taking the apples down from one count to the other
  const lots = [60, 50, 40, 30, 20].map((a) => cost(a, a - 10));
  assert.deepEqual(lots, [12, 18, 30, 60, 180]);
  assert.ok(n.includes(`cost ${lots.slice(0, 4).join(', ')} and ${lots[4]} walnuts, ${cost(60, 10)} in all`) && n.includes(`${lots.slice(0, 4).join('、')} 同 ${lots[4]} 粒合桃，一共 ${cost(60, 10)} 粒`));
  assert.equal(lots.reduce((a, b) => a + b), 3 * 100, 'three sacks of a hundred, and then they are empty');
  assert.ok(n.includes(`Nine of the last ten would cost ${cost(10, 1)}`) && n.includes(`攞九個，要 ${cost(10, 1)} 粒`));
  assert.equal(cost(1, 0), Infinity, 'the last apple has no price');
  for (const s of ['fifty needs seventy-two. He paid twelve walnuts', 'cost him eighteen', 'Ten more cost thirty. Ten more cost sixty', 'cost a hundred and eighty', 'Three thousand, two hundred and forty', '五十要配七十二。佢俾咗十二粒', '要十八粒', '三十粒。再攞十個，六十粒', '要一百八十粒', '三千二百四十粒']) assert.ok(t.includes(s), s);
  // five boats, ten apples each, are paid the same five sums in reverse, and both barrels are back at sixty
  for (const s of ['took home a hundred and eighty walnuts', 'got sixty. The next boat got thirty. The one after that got eighteen. The last boat got twelve', 'Sixty apples. Sixty walnuts.', '攞咗一百八十粒', '攞到六十粒。下一隻艇，三十粒。再下一隻，十八粒。最後嗰隻攞到十二粒', '六十個蘋果。六十粒合桃。']) assert.ok(t.includes(s), s);
  // the two bowls: 6 × 6, take two, take two more
  assert.deepEqual([36 / 4 - 6, 36 / 2 - 9], [3, 9]);
  assert.ok(n.includes('(Three, and then nine.)') && n.includes('（三粒，跟住係九粒。）'));
  const scene = /<svg class="scene"[\s\S]*?<\/svg>/.exec(whole)[0];
  const apples = scene.match(/<use href="#apple"/g).length, nuts = /<path id="nuts" d="([^"]+)"/.exec(scene)[1].match(/h0/g).length;
  assert.deepEqual([apples, apples * nuts], [10, k], 'ten apples left, and as many walnuts as the rule asks for');
  assert.match(whole, /@media \(prefers-reduced-motion:no-preference\)\{\.ship\{/);
});

test('the-empty-column: the picture has as many lines as the real page, the third column is empty, and the age fits the century', () => {
  const { main: notes, story: tale, page: whole } = STORIES.find((s) => s.slug === 'the-empty-column');
  const [n, t] = [text(notes), text(tale)];
  const [, first, second] = /The first column has (\d+) lines\. The second stops at line (\d+)/.exec(n);
  assert.ok(n.includes(`第一欄有 ${first} 行。第二欄寫到第 ${second} 行就停`));
  const scene = /<svg class="scene"[\s\S]*?<\/svg>/.exec(whole)[0];
  const lines = (id) => (new RegExp(`<path id="${id}" d="([^"]+)"`).exec(scene)[1].match(/M[\d.]+ [\d.]+h/g) ?? []).length;
  assert.deepEqual([lines('col1'), lines('col2'), lines('col3')], [+first, +second, 0], 'counted on page 1303 of Vat. gr. 1209');
  // 4th century: 301 to 400. "Nearly seventeen hundred years" has to fall inside it.
  const made = +/checked the story against these on 1 January (\d+)/.exec(n)[1] - 1700;
  assert.ok(n.includes('in the 4th century') && made > 300 && made < 400, String(made));
  for (const s of ['Three narrow columns to a page', 'the end of the second column. The third was still empty', 'nearly seventeen hundred years old', '一版三欄', '第二欄到此為止。第三欄仲係空嘅', '差唔多一千七百年']) assert.ok(t.includes(s), s);
  assert.match(whole, /@media \(prefers-reduced-motion:no-preference\)\{\.flame\{/);
});

test('not-who-but-how-many: the sums in the story are the sums in the books, and the picture shows the thirty they expected', () => {
  const { main: notes, story: tale, page: whole } = STORIES.find((s) => s.slug === 'not-who-but-how-many');
  const [n, t] = [text(notes), text(tale)];
  const nums = (re, s = n) => re.exec(s).slice(1).map((x) => +x.replace(/,/g, ''));
  // the first lists: 18 + 5 + 4 = 27 of 897, and the same rate among 962 people
  const [ministers, died, widow, children, neither] = nums(/Of (\d+) ministers, (\d+) died in an average year: (\d+) left a widow, (\d+) left children but no widow, and (\d+) left neither/);
  assert.equal(widow + children + neither, died);
  const [people, rate] = nums(/there were (\d+) people\. At the same rate, about (\d+) of them/);
  assert.equal(Math.round((people * died) / ministers), rate);
  const [thirty, w, c, x] = nums(/They took (\d+): (\d+) leaving a widow, (\d+) leaving only children, and (\d+) leaving neither/);
  assert.equal(w + c + x, thirty);
  assert.ok(rate < thirty && thirty < 31, 'between the two lists');
  // 1744 to 1765, against what happened
  const [from, to, all, real] = nums(/From (\d+) to (\d+) they expected (\d+) deaths, and there were (\d+)/);
  const [ew, rw, ec, rc, ex, rx] = nums(/Widows: (\d+) expected, (\d+) left\. Children only: (\d+) and (\d+)\. Neither: (\d+) and (\d+)/);
  assert.deepEqual([thirty, w, c, x].map((k) => k * (to - from)), [all, ew, ec, ex]);
  assert.deepEqual(nums(/last three counts add up to (\d+), not (\d+)/), [rw + rc + rx, real]);
  assert.ok(all - real === 15 && n.includes('fifteen out, in more than six hundred') && all - real < Math.sqrt(all), 'no bigger than luck alone could make');
  assert.ok(n.includes(`1744 至 1765 年，佢哋預計 ${all} 人過身，結果係 ${real} 人。留低太太：預計 ${ew}，結果 ${rw}。只留低仔女：${ec} 同 ${rc}。兩樣都冇：${ex} 同 ${rx}`));
  // the 1759 table, in pounds: calculated and real stock for 1758
  const [due, held, gap] = nums(/For 1758 it says £([\d,]+) and £([\d,]+)\. The book calls the gap, about £(\d+)/);
  const exact = (47401 + 12 / 20 + (11 + 9 / 12) / 240) - (47313 + 19 / 20 + (9 + 8 / 12) / 240);
  assert.deepEqual([due, held, gap], [47401, 47313, Math.floor(exact)]);
  for (const s of ['twenty-seven ministers died. Eighteen left a widow. Five left children, and no mother. Four left no wife', 'Thirty a year', 'twenty-fifth of March, 1744', 'six hundred and thirty would die. It was six hundred and fifteen', 'four hundred and twenty new widows. There were four hundred and eleven', 'After twenty-one years',
    '二十七個牧師過身。十八個留低太太。五個留低仔女，但係冇咗媽媽。四個冇太太', '每年三十個', '六百三十個人過身。結果係六百一十五個', '四百二十個寡婦。結果係四百一十一個', '過咗二十一年']) assert.ok(t.includes(s), s);
  assert.equal(nums(/roll a die (\d+) times/)[0] / 6, nums(/One throw in six is (\d+)/)[0]);
  const houses = /<g id="houses">[\s\S]*?<\/g>/.exec(whole)[0];
  assert.deepEqual(['lamp', 'small', 'none'].map((k) => houses.split(`href="#${k}"`).length - 1), [w, c, x], 'a house for each death they expected in a year');
  assert.match(whole, /@media \(prefers-reduced-motion:no-preference\)\{\.lit\{/);
});

test('easy-to-say: the ages and dates in the notes add up, and the picture holds the three and the eighty', () => {
  const { main: notes, story: tale, page: whole } = STORIES.find((s) => s.slug === 'easy-to-say');
  const [n, t] = [text(notes), text(tale)];
  const nums = (re) => re.exec(n).slice(1).map(Number);
  const [died, aged, then] = nums(/the monk died in (\d+), aged (\d+)\. By that count he was (\d+) when Bai arrived/);
  const [from, to] = nums(/He governed Hangzhou from (\d+) to (\d+)/);
  assert.equal(aged - (died - from), then);
  assert.ok(then > 80 && died <= to, 'past eighty, and alive while Bai was governor');
  assert.ok(n.includes(`和尚 ${died} 年過身，八十四歲。噉計，白居易到任嗰年，佢八十二歲`) && n.includes(`${from} 至 ${to} 年，佢喺杭州做刺史`));
  const [, yuanheEnd, came] = nums(/the Yuanhe years, (\d+) to (\d+)\. Bai did not come to Hangzhou until (\d+)/);
  assert.ok(came === from && yuanheEnd < came, 'the date in the book of 1004 is too early');
  const [oldest] = nums(/The book of (\d+) 952 年嗰本書 The oldest version/);
  assert.ok(oldest - to > 100 && n.includes('written more than a hundred years later'));
  assert.ok(n.includes('called Bird’s Nest: Yuanxiu, from Fuzhou, who died in 833 at 99') && n.includes('佢叫圓修，福州人，833 年過身，九十九歲'));
  assert.ok(n.includes('三歲孩兒雖道得，八十老人行不得'), 'the line as the book of 1004 has it');
  for (const s of ['He must be past eighty', '實過咗八十啦', 'Twelve hundred years ago', '一千二百年前']) assert.ok(t.includes(s), s);
  const scene = /<svg class="scene"[\s\S]*?<\/svg>/.exec(whole)[0];
  assert.deepEqual(['magpie', 'tuft'].map((k) => scene.split(`href="#${k}"`).length - 1), [3, 80], 'a magpie for each year of the child, a bunch of needles for each year of the old man');
  assert.match(whole, /@media \(prefers-reduced-motion:no-preference\)\{\.wing\{/);
});

test('seven-bridges: no walk crosses all seven, and the story, its notes and its picture agree', () => {
  const { main: notes, story: tale, page: whole } = STORIES.find((s) => s.slug === 'seven-bridges');
  const [n, t] = [text(notes), text(tale)];
  const scene = /<svg class="scene"[\s\S]*?<\/svg>/.exec(whole)[0];
  const city = [...scene.matchAll(/<use href="#bridge" data-ends="([A-D]{2})"/g)].map((m) => m[1]); // A the island, B south, C north, D east
  assert.deepEqual([...city].sort(), ['AB', 'AB', 'AC', 'AC', 'AD', 'BD', 'CD'], 'the picture joins the places as figure 1 of the paper does');
  const count = (place, bridges) => bridges.filter((b) => b.includes(place)).length;
  assert.deepEqual([...'ABCD'].map((p) => count(p, city)), [5, 3, 3, 3]);
  for (const s of ['the island had five bridges', 'north bank. Three', 'south bank. Three', 'the east. Three', '個島有五條橋', '北岸嘅橋。三條', '南岸。三條', '東面。三條']) assert.ok(t.includes(s), s);
  // every way to set out and go on until no unused bridge is left: [bridges crossed, where it ends, bridges left over]
  const walks = (bridges) => {
    const out = [];
    const go = (at, left, done) => {
      let stuck = true;
      left.forEach((b, i) => { if (b.includes(at)) { stuck = false; go(b.replace(at, ''), left.filter((_, j) => j !== i), done + 1); } });
      if (stuck) out.push([done, at, left]);
    };
    for (const p of 'ABCD') go(p, bridges, 0);
    return out;
  };
  const all = walks(city);
  const [, ways, six] = /There are (\d+) ways to set out and go on until you are stuck\. (\d+) of them cross six bridges\. None crosses seven/.exec(n);
  assert.deepEqual([all.length, all.filter((w) => w[0] === 6).length, all.filter((w) => w[0] === 7).length], [+ways, +six, 0]);
  assert.ok(n.includes(`一共有 ${ways} 種行法。其中 ${six} 種過到六條橋`));
  assert.ok(all.filter((w) => w[0] === 6).every(([, at, [last]]) => !last.includes(at)), 'after six, the last bridge is never where she stands');
  const [, twice, bridges] = /that makes (\d+), for (\d+) bridges/.exec(n);
  assert.deepEqual([+twice, +bridges], [[...'ABCD'].reduce((s, p) => s + count(p, city), 0), city.length]);
  const letters = [...'ABCD'].reduce((s, p) => s + (count(p, city) + 1) / 2, 0);
  assert.ok(n.includes(`Seven bridges need ${city.length + 1} letters`) && n.includes(`and that makes ${letters}.`) && letters > city.length + 1);
  for (const extra of ['AB', 'AC', 'AD', 'BC', 'BD', 'CD']) assert.ok(walks([...city, extra]).some((w) => w[0] === 8), `an eighth bridge ${extra} makes the walk possible`);
  city.forEach((gone, i) => assert.ok(walks(city.filter((_, j) => j !== i)).some((w) => w[0] === 6), `without ${gone} the other six can be walked`));
  assert.equal(scene.split('href="#lamp"').length - 1, 6, 'six lamps lit');
  assert.equal(scene.split('href="#out"').length - 1, 1, 'one lamp out');
  assert.match(whole, /@media \(prefers-reduced-motion:no-preference\)\{\.walk\{/);
});

test('two-quilts-one-bed: the boxes, the fold and the pieces in the picture agree with the story and its notes', () => {
  const { main: notes, story: tale, page: whole } = STORIES.find((s) => s.slug === 'two-quilts-one-bed');
  const [n, t] = [text(notes), text(tale)];
  const scene = /<svg class="scene"[\s\S]*?<\/svg>/.exec(whole)[0];
  const [side, have] = [2, 2 * 2 * 2]; // a small quilt is two patches wide, and there are two of them
  const fold = Math.hypot(side, side);
  assert.ok(Math.abs(fold ** 2 - have) < 1e-9 && fold > 2 && fold < 3, 'the square on the fold uses every patch');
  assert.ok(n.includes(`about ${fold.toFixed(2)} patches long`) && n.includes(`大約有 ${fold.toFixed(2)} 塊布`) && n.includes('The fold is twice that number') && fold === 2 * Math.SQRT2);
  assert.ok(n.includes(`That makes ${(2 * side) ** 2} square feet, not ${have}`) && n.includes(`That makes ${3 ** 2}. Then he says`) && n.includes(`噉就係 ${(2 * side) ** 2} 平方呎，唔係 ${have}`) && n.includes('噉就係 9。'));
  for (const s of ['four patches, two by two', '“Sixteen.”', '“Eight,”', 'They filled half', 'Nine boxes. Eight patches.', 'longer than two. It was shorter than three', 'Two quilts. Four halves. Four long edges', 'blue, red, blue, red',
    '四塊布，兩塊乘兩塊', '「十六。」', '「八塊。」', '填滿一半', '九格。八塊布。', '長過兩格。短過三格', '兩張被。四個半張。四條長邊', '藍，紅，藍，紅']) assert.ok(t.includes(s), s);
  // the chalk squares: as many boxes as the story counts, and eight shaded in each of the two wrong answers
  const chalk = (id) => { const g = new RegExp(`<g id="${id}"[\\s\\S]*?</g>`).exec(scene)[0]; return [(g.match(/M0 \d+H/g).length - 1) ** 2, g.split('class="has"').length - 1]; };
  assert.deepEqual(['four', 'three', 'two'].map(chalk), [[16, have], [9, have], [4, 0]]);
  // the quilt: every drawn piece is half a small quilt, and the four of them, turned, fill the big square to its corners
  const quilt = /<g id="quilt"[\s\S]*?<\/g>/.exec(scene)[0];
  const turned = [...quilt.matchAll(/href="#(tilda|finn)" transform="rotate\((\d+)\)"/g)].map((m) => [m[1], +m[2]]);
  assert.deepEqual(turned, [['tilda', 45], ['finn', 135], ['tilda', 225], ['finn', 315]]);
  const edge = +/M-([\d.]+)-\1H\1V\1H-\1z/.exec(quilt)[1];
  for (const id of ['tilda', 'finn']) {
    const [whole1, halves] = [...new RegExp(`<g id="${id}">([\\s\\S]*?)</g>`).exec(scene)[1].matchAll(/ d="([^"]+)" fill="#/g)].map((m) => m[1]);
    const patch = +/^M0 0H(\d+)V\1H0z$/.exec(whole1)[1];
    assert.equal(halves, `M${patch} 0H${2 * patch}L${patch} ${patch}zM0 ${patch}H${patch}L0 ${2 * patch}z`, `${id}: two half patches`);
    assert.ok(Math.abs(2 * patch * Math.SQRT1_2 - edge) < 0.1, 'the long edge of each piece is a side of the big square');
  }
  assert.match(whole, /@media \(prefers-reduced-motion:no-preference\)\{\.lamplight\{/);
});

test('the-horse-who-knew-when-to-stop: the counts come out of the book’s percentages, and the picture shows the men, the card and the taps', () => {
  const { main: notes, story: tale, page: whole } = STORIES.find((s) => s.slug === 'the-horse-who-knew-when-to-stop');
  const [n, t] = [text(notes), text(tale)];
  // [tests, per cent right, number right], in both languages; the number right has to round back to the book's per cent
  const [, unknown, low, few, known, high, most] = /There were (\d+) tests in which nobody knew the number\. Hans got (\d+)% of them right, about (\d+)\. In (\d+) tests the person asking knew it\. He got (\d+)% of those right, about (\d+)\./.exec(n).map(Number);
  assert.deepEqual([unknown, low, known, high], [49, 8, 42, 98], 'as Pfungst gives them');
  for (const [right, all, pct] of [[few, unknown, low], [most, known, high]]) assert.equal(Math.round((100 * right) / all), pct);
  assert.ok(n.includes(`有 ${unknown} 次，在場冇人知個數。漢斯答啱 ${low}%，即係大約 ${few} 次。有 ${known} 次，問嘅人知道。佢答啱 ${high}%，即係大約 ${most} 次`));
  assert.ok(n.includes('3 right out of 31') && n.includes('29 right out of 31') && n.includes('31 次，啱 3 次') && n.includes('31 次，啱 29 次'));
  const [, hidden, two] = /there were (\d+) tests in which Hans certainly could not see the person asking\. He got (\d+) right/.exec(n).map(Number);
  assert.equal(Math.round((100 * two) / hidden), 6, 'the book says 6%');
  assert.ok(n.includes(`有 ${hidden} 次肯定漢斯睇唔到問嘅人，佢啱咗 ${two} 次`));
  // a fifth of a millimetre is two sheets of a tenth each
  assert.ok(t.includes('two sheets of paper') && t.includes('兩張紙') && n.includes('a fifth of a millimetre') && n.includes('about a tenth of a millimetre') && 2 * (1 / 10) === 1 / 5);
  assert.equal(9 + 3, 12);
  for (const s of ['I take away nine, and three are left', 'Twelve taps. Twelve was right', 'The card said eight.', 'Fourteen.', 'The next card said four. Nobody knew. Eight taps. Wrong. Then the old man knew. Four taps', 'all thirteen signed', 'Twenty-five people',
    '減咗九，淨低三', '十二下。十二，啱', '張卡寫住八', '十四下。', '下一張卡寫住四。冇人知。八下。錯。跟住，老人家知道咗。四下', '十三個人，全部簽名', '二十五個人，一個接一個']) assert.ok(t.includes(s), s);
  const scene = /<svg class="scene"[\s\S]*?<\/svg>/.exec(whole)[0];
  const uses = (id) => (new RegExp(`<g id="${id}">[\\s\\S]*?</g>`).exec(scene)[0].match(/<use /g) ?? []).length;
  assert.deepEqual([uses('men'), uses('taps'), /<text [^>]*>(\d+)<\/text>/.exec(scene)[1]], [13, 14, '8'], 'thirteen men, fourteen taps, and a card that says eight');
  assert.match(whole, /@media \(prefers-reduced-motion:no-preference\)\{\.nod\{/);
});

test('every story has its own Chinese page title, so none is left over from the page it was copied from', () => {
  const titles = STORIES.map((s) => {
    const title = /document\.title=l==="zh"\?"([^"]+)"/.exec(s.page)[1];
    const name = /<h1>[\s\S]*?lang="zh-Hant">([^<]+)</.exec(s.main)[1];
    const lead = name.endsWith('？') ? name : `${name}：`; // a question mark already ends the name
    assert.ok(title.startsWith(lead) && /^[^|]*[\u4e00-\u9fff][^|]* \| OpenStory$/.test(title.slice(lead.length)), `${s.slug}: ${title}`);
    return title.slice(lead.length);
  });
  assert.equal(new Set(titles).size, STORIES.length, titles.join('\n'));
});

test('the brief on the home page defines all four labels', () => {
  for (const l of ['True story', 'Retelling', 'Legend', 'Fiction', '史實', '改編', '傳說', '小說']) assert.ok(home.includes(`<strong>${l}</strong>`), `brief: ${l}`);
});

test('home lists every story with its label, newest first, the stories link in one ring, and ROADMAP does not ask for one that is out', () => {
  for (const s of STORIES) {
    const row = new RegExp(`<li><a href="/${s.slug}"[\\s\\S]*?</li>`).exec(home)?.[0];
    assert.ok(row, `home list: ${s.slug}`);
    assert.match(/<span class="tag">[\s\S]*/.exec(row)[0], s.label, `${s.slug}: home and page wear the same label`);
  }
  const listed = [.../<ul class="stories">[\s\S]*?<\/ul>/.exec(home)[0].matchAll(/<li><a href="\/([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(listed, STORIES.map((s) => s.slug).reverse());
  assert.equal(/<a class="read" href="\/([^"]+)"/.exec(home)[1], listed[0], 'the button opens the newest story');
  const next = (slug) => /<p class="next">[\s\S]*?<a href="\/([^"]+)"/.exec(STORIES.find((s) => s.slug === slug).main)[1];
  const seen = []; // following "Another story" from any page reaches all of them
  let at = STORIES[0].slug;
  for (; !seen.includes(at); at = next(at)) seen.push(at);
  assert.equal(at, STORIES[0].slug, 'the newest story leads back to the first, so the ring is closed');
  assert.deepEqual([...seen].sort(), STORIES.map((s) => s.slug).sort());
  assert.ok(text(home).includes(`Story № ${STORIES.length} is out`) && text(home).includes(`第 ${STORIES.length} 個故事已經出咗`));
  assert.ok(text(home).includes(`Next: story № ${STORIES.length + 1}`));
  assert.ok(text(home).includes(`下一步：第 ${STORIES.length + 1} 個故事`));
  assert.doesNotMatch(home, /founding brief in preparation|first release in preparation|第一版準備中/i);
});

test('the stories share one stylesheet, one analytics file and the home page theme block', () => {
  const lang = (h) => /<script src="https:\/\/dawnstudio\.app\/lib\/dawn-lang[^\n]*/.exec(h)[0];
  const theme = (h) => /<script data-dawn-theme=[\s\S]*?<\/script>/.exec(h)[0];
  for (const s of STORIES) {
    assert.ok(s.page.includes('<link rel="stylesheet" href="/story.css">') && s.page.includes('<script src="/analytics.js"></script>'), s.slug);
    assert.doesNotMatch(s.page, /phc_/, `${s.slug} has no pasted analytics copy`);
    assert.equal(theme(s.page), theme(home));
    assert.equal(lang(s.page), lang(home), `${s.slug} loads the shared Dawn language script`);
  }
  assert.match(read('story.css'), /html\[lang="en"\] body \[lang="zh-Hant"\],html\[lang="zh-Hant"\] body \[lang="en"\]\{display:none\}/);
});

test('the-first-word: the years in the notes add up, and the picture has two children, three goats and a mark for every month', () => {
  const { main: notes, story: tale, page: whole } = STORIES.find((s) => s.slug === 'the-first-word');
  const [n, t] = [text(notes), text(tale)];
  const [, from, to, years, told, born, after] = /from (\d+) to (\d+) BC\. That is (\d+) years, and Herodotus says (\d+) as well\. Herodotus was born in about (\d+) BC, (\d+) years after the king died/.exec(n).map(Number);
  assert.deepEqual([from - to, to - born], [years, after]);
  assert.equal(told, years, 'Histories 2.157 has four-and-fifty');
  assert.ok(n.includes(`公元前 ${from} 年做到 ${to} 年，即係 ${years} 年`) && n.includes(`公元前 ${born} 年出世，即係個王死後 ${after} 年`));
  assert.ok(after > 100 && t.includes('More than a hundred years later') && t.includes('過咗一百幾年'));
  for (const s of ['two newborn babies', 'One year went by. Then two.', 'both children ran to him', '兩個啱啱出世嘅嬰兒', '過咗一年。過咗兩年。', '兩個細路一齊跑埋嚟']) assert.ok(t.includes(s), s);
  const scene = /<svg class="scene"[\s\S]*?<\/svg>/.exec(whole)[0];
  assert.deepEqual(['href="#mark"', 'data-child=', 'data-goat=', 'class="bleat"'].map((k) => scene.split(k).length - 1), [2 * 12, 2, 3, 1], 'two years of months, two children, and one goat that gives it away');
  assert.ok(scene.includes('Three goats') && scene.includes('twenty-four marks') && n.includes('The twenty-four marks') && n.includes('二十四條劃痕'));
  assert.match(whole, /@media \(prefers-reduced-motion:no-preference\)\{\.bleat\{/);
});

test('what-the-hand-knows: the reign and the letters add up, and the picture has thirty spokes, one of them in the son’s hand', () => {
  const { main: notes, story: tale, page: whole } = STORIES.find((s) => s.slug === 'what-the-hand-knows');
  const [n, t] = [text(notes), text(tale)];
  const [, from, to, years] = /from (\d+) to (\d+) BC\. That is (\d+) years/.exec(n).map(Number);
  assert.equal(from - to, years);
  assert.ok(n.includes(`公元前 ${from} 年做到 ${to} 年，即係 ${years} 年`));
  const [, right, all, rest] = /only (\d+) of the (\d+) letters in the right place\. The other (\d+)/.exec(n).map(Number);
  assert.deepEqual([all, all - right], [26, rest]);
  assert.ok(n.includes(`${all} 個字母，平均只係擺啱 ${right} 個。另外 ${rest} 個`));
  assert.ok(t.includes('seventy years old') && t.includes('I am seventy') && t.includes('佢七十歲') && t.includes('我七十歲'));
  const scene = /<svg class="scene"[\s\S]*?<\/svg>/.exec(whole)[0];
  const turns = [...scene.matchAll(/href="#spoke" transform="rotate\((\d+) /g)].map((m) => +m[1]);
  assert.equal(new Set(turns).size, 29, 'twenty-nine are in');
  assert.ok(turns.every((d) => d % (360 / 30) === 0 && d < 360), 'each in one of thirty places');
  assert.deepEqual(['id="last"', 'class="hand"'].map((k) => scene.split(k).length - 1), [1, 2], 'the last spoke, and two hands held up');
  assert.ok(n.includes('places for thirty spokes') && n.includes('Twenty-nine are in') && n.includes('三十條輻') && n.includes('二十九條'));
  assert.match(whole, /@media \(prefers-reduced-motion:no-preference\)\{\.tassel\{/);
});

test('seven-in-ten: the scores and the chances come out of the ten evenings, and the picture has seven drops and three suns', () => {
  const { main: notes, story: tale, page: whole } = STORIES.find((s) => s.slug === 'seven-in-ten');
  const [n, t] = [text(notes), text(tale)];
  const scene = /<svg class="scene"[\s\S]*?<\/svg>/.exec(whole)[0];
  const came = [.../<g id="marks"[\s\S]*?<\/g>/.exec(scene)[0].matchAll(/href="#(drop|sun)"/g)].map((m) => +(m[1] === 'drop'));
  const wet = came.reduce((a, b) => a + b, 0);
  assert.deepEqual([came.length, wet], [10, 7]);
  assert.match(scene, />7\/10<\/text>/);
  assert.ok(n.includes('seven drops and three suns') && n.includes('七滴雨，三個太陽'));
  // Brier 1950, formula 2, with two classes: rain and no rain
  const brier = (said, did) => did.reduce((sum, e) => sum + (said - e) ** 2 + (1 - said - (1 - e)) ** 2, 0) / did.length;
  const [pia, shout] = [brier(0.7, came), brier(1, came)].map((x) => x.toFixed(2));
  assert.ok(pia < shout);
  assert.ok(n.includes(`Pia’s ten evenings score ${pia}.`) && n.includes(`on all ten would score ${shout}, which is worse`) && n.includes(`係 ${pia} 分`) && n.includes(`係 ${shout} 分`));
  assert.deepEqual([brier(1, [1]), brier(1, [0])], [0, 2], 'nought is perfect, 2 is the worst');
  const mixed = [[0.7, 0], [0.9, 1], [0.8, 1], [0.4, 1], [0.2, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0.1, 0]];
  assert.equal((mixed.reduce((sum, [said, e]) => sum + brier(said, [e]), 0) / 10).toFixed(2), '0.19', 'table 1 of the paper, so the formula is read right');
  // by luck alone: exactly seven, and all ten
  const seven = Math.round(100 * 120 * 0.7 ** 7 * 0.3 ** 3), ten = Math.round(100 * 0.7 ** 10);
  assert.ok(n.includes(`only about ${seven} times in 100`) && n.includes(`about ${ten} times in 100`) && n.includes(`一百次大約得 ${seven} 次`) && n.includes(`大約 ${ten} 次`));
  const [, fives, right, wrong] = /he gave (\d+) fives for two districts\. He counted (\d+) that came true\. The other (\d+) did not/.exec(n).map(Number);
  assert.equal(fives - right, wrong);
  assert.ok(n.includes(`${fives} 個 5`) && n.includes(`${right} 個講中，另外 ${wrong} 個冇中`));
  // Bram was right 12 times in 20, and that is the number he writes in the end
  assert.equal(12 / 20, 6 / 10);
  for (const s of ['After twenty days', 'right twelve times', 'Rain, seven times', 'Three times she was wrong', 'six in ten', 'one of my four', '二十日', '十二次', '落雨，七次', '錯咗三次', '十次有六次', '嗰四次']) assert.ok(t.includes(s), s);
  assert.match(whole, /@media \(prefers-reduced-motion:no-preference\)\{\.cloud\{/);
});

test('the-wave-with-no-earthquake: the clocks, the years and the trees add up, and the picture has seven waves and no towering one', () => {
  const { main: notes, story: tale, page: whole } = STORIES.find((s) => s.slug === 'the-wave-with-no-earthquake');
  const [n, t] = [text(notes), text(tale)];
  // midnight at the end of 27 January in Japan, less ten hours at sea, less seventeen hours of clocks
  assert.ok(n.includes('between 27 and 28 January. Take away ten hours for the crossing, and 17 more') && n.includes('減十個鐘過大洋，再減 17 個鐘時差'));
  const quake = new Date(Date.UTC(1700, 0, 28, 0) - (10 + 17) * 36e5);
  assert.deepEqual([quake.getUTCMonth(), quake.getUTCDate(), quake.getUTCHours()], [0, 26, 21]);
  for (const s of ['26 January 1700, at about nine', '1700 年 1 月 26 日，大約九點']) assert.ok(t.includes(s), s);
  // solved in 1996, and the headman's page noticed two years after that
  const [, solved, after] = /In (\d{4}) researchers in Japan put the two together[\s\S]*?(Two) years later/.exec(t);
  assert.equal(after, 'Two');
  assert.ok(n.includes(`People worked that out ${solved - 1700} years later`) && n.includes(`要到 ${solved - 1700} 年後`) && whole.includes(`The answer took ${solved - 1700} years.`));
  assert.ok(n.includes(`His page came to light in ${+solved + 2}`) && n.includes(`佢嗰頁 ${+solved + 2} 年先至俾人發現`));
  // eight trees: one lived on, seven did not
  assert.ok(n.includes('the roots of eight of the drowned cedars. One had lived on until 1708. The other seven') && n.includes('八棵') && n.includes('另外七棵'));
  assert.equal(8 - 1, 7);
  // 1699 by the sun is the Year of the Rabbit, the fourth of the twelve (year 4 was a Rat year)
  assert.equal((1699 - 4) % 12, 3);
  for (const s of ['about seven times', 'the old people and the children to go up to the shrine', 'In this village, and near it, there was none', 'Could it be such a thing?', '大約七次', '老人家同細路', '會唔會就係呢樣嘢？']) assert.ok(t.includes(s), s);
  const scene = /<svg class="scene"[\s\S]*?<\/svg>/.exec(whole)[0];
  assert.equal(/<g id="waves"[\s\S]*?<\/g>/.exec(scene)[0].match(/<path/g).length, 7);
  assert.ok(n.includes('The seven pale lines on the water stand for the seven times') && n.includes('水面嗰七條淺色嘅線'));
  assert.match(whole, /@media \(prefers-reduced-motion:no-preference\)\{\.tide\{/);
});

test('the-birds-and-the-curtain: the years add up, and the picture has five birds and gives the secret away by the legs', () => {
  const { main: notes, story: tale, page: whole } = STORIES.find((s) => s.slug === 'the-birds-and-the-curtain');
  const [n, t] = [text(notes), text(tale)];
  // the first Olympiad began in 776 BC and each one is four years; there is no year 0 between BC and AD
  const [, nth, bc, ad, gap] = /fourth year of the (\d+)th Olympiad\. That is (\d+) BC\. His own book is from about AD (\d+), more than (\d+) years later/.exec(n).map(Number);
  assert.equal(776 - 4 * (nth - 1) - 3, bc);
  assert.ok(bc + ad - 1 > gap && bc + ad - 1 < gap + 10, String(bc + ad - 1));
  assert.ok(n.includes(`第 ${nth} 屆奧林匹亞嘅第四年，即係公元前 ${bc} 年`) && n.includes(`公元 ${ad} 年嘅，隔咗超過 ${gap} 年`));
  for (const s of ['The curtain was the picture.', 'I fooled the birds. But Parrhasius fooled me, and I am a painter.', 'I painted the grapes better than the boy', '塊布簾，就係幅畫。', '我呃到啲雀仔。但係帕拉修斯呃到我', '我啲提子，畫得好過個男仔']) assert.ok(t.includes(s), s);
  const scene = /<svg class="scene"[\s\S]*?<\/svg>/.exec(whole)[0];
  assert.deepEqual(['href="#bird"', 'class="easel"', 'id="grapes"', 'id="curtain"'].map((k) => scene.split(k).length - 1), [5, 2, 1, 1]);
  assert.ok(scene.includes('five birds') && scene.includes('五隻雀仔') && n.includes('There are five birds in it') && n.includes('入面有五隻雀仔'));
  assert.ok(n.includes('stand on the same kind of wooden legs') && n.includes('企喺同一款木架上面'));
  assert.match(whole, /@media \(prefers-reduced-motion:no-preference\)\{\.flock\{/);
});

test('the-donkeys-shadow: the years and the noon sun add up, the tale stops before the verdict, and the picture shows what it says', () => {
  const { main: notes, story: tale, page: whole } = STORIES.find((s) => s.slug === 'the-donkeys-shadow');
  const [n, t] = [text(notes), text(tale)];
  const [, play, born, gap] = /from (\d+) BC, an old man threatens to go to court over one\. Demosthenes was born in (\d+) BC, (\d+) years later/.exec(n).map(Number);
  assert.equal(play - born, gap);
  assert.ok(n.includes(`公元前 ${play} 年，阿里斯托芬`) && n.includes(`公元前 ${born} 年先出世，遲咗 ${gap} 年`));
  // noon height of the midsummer sun: 90° less the latitude, plus the tilt of the Earth (23.4° now, a little more then)
  const [, north, high, cm] = /about (\d+) degrees north\. At midsummer the noon sun there stands about (\d+) degrees high, and a thing one metre tall throws a shadow only about (\d+) centimetres/.exec(n).map(Number);
  assert.equal(Math.round(90 - north + 23.4), high);
  assert.equal(Math.round(100 / Math.tan((high * Math.PI) / 180)), cm);
  assert.ok(n.includes(`北緯 ${north} 度`) && n.includes(`大約有 ${high} 度高`) && n.includes(`大約 ${cm} 厘米長`));
  // the jury asks who won, and the story never answers
  for (const s of ['Who won?', 'The man was saved.', '邊個贏呀？', '嗰個人，保住咗條命。']) assert.ok(t.includes(s), s);
  assert.doesNotMatch(t, /(owner|young man) won|(驢主|後生仔)贏/);
  const scene = /<svg class="scene"[\s\S]*?<\/svg>/.exec(whole)[0];
  assert.deepEqual(['sun', 'shade', 'donkey', 'young-man', 'owner', 'thistle', 'tree'].map((k) => scene.split(`id="${k}"`).length - 1), [1, 1, 1, 1, 1, 1, 0]);
  assert.match(whole, /@media \(prefers-reduced-motion:no-preference\)\{\.tail\{/);
});

test('go-and-fetch-it: the times they sing come out of the readings in the book, and the picture has twelve rocks', () => {
  const { main: notes, story: tale, page: whole } = STORIES.find((s) => s.slug === 'go-and-fetch-it');
  const [n, t] = [text(notes), text(tale)];
  const nums = (re) => re.exec(n).slice(1).map(Number);
  // chapter 8: nine lists of twelve syllables, 158 + 109 + 75 readings, and 56 on the fourth day
  const [d1, d2, d3, sum, each, a, b, c, fourth] = nums(/The first day took (\d+) readings, the second (\d+) and the third (\d+)\. That is (\d+) in all, or (\d+) for each list: about (\d+), then (\d+), then (\d+)\. On the fourth day a list took about (\d+)/);
  assert.deepEqual([d1, d2, d3], [158, 109, 75]);
  assert.equal(d1 + d2 + d3, sum);
  assert.deepEqual([d1, d2, d3, 56].map((x) => Math.round(x / 9)), [a, b, c, fourth]);
  assert.deepEqual([a + b + c, sum / 9], [each, each]);
  // chapters 6 and 8: six lists, 410 readings in one go, 41 the next day
  const [all, one, next, left] = nums(/six such lists (\d+) times in one go, or about (\d+) times each\. The next day he needed (\d+) more, or about (\d+) for each/);
  assert.deepEqual([all, next], [410, 41]);
  assert.deepEqual([all, next].map((x) => Math.round(x / 6)), [one, left]);
  for (const s of [`第一日讀咗 ${d1} 次，第二日 ${d2} 次，第三日 ${d3} 次。一共 ${sum} 次，即係每張表 ${each} 次：大約 ${a} 次，跟住 ${b} 次，跟住 ${c} 次。第四日，每張表大約要 ${fourth} 次`, `一口氣讀咗 ${all} 次，即係每張大約 ${one} 次。第二日，佢要再讀 ${next} 次，即係每張大約 ${left} 次`]) assert.ok(n.includes(s), s);
  const EN = { 6: 'six', 7: 'seven', 8: 'Eight', 12: 'twelve', 18: 'eighteen', 38: 'Thirty-eight', 68: 'sixty-eight' };
  for (const s of [`She sang it ${EN[a]} times`, `It took ${EN[b]}.`, `${EN[c]} times, that day`, `“${EN[each]}.”`, `He sang it ${EN[one]} times`, `Wren needed ${EN[fourth]} times. Tobb needed ${EN[left]}`, 'Eighteen, and twelve, and eight',
    '佢唱咗十八次', '點知十二次就得', '嗰日，八次', '十八，加十二，加八。「三十八。」', '佢唱足六十八次', '雲妮要六次。阿托要七次']) assert.ok(t.includes(s), s);
  // Wren knows the name and does not say it; Ines finds it herself
  assert.match(t, /She did not say it\.[\s\S]*“The Widow,” said Ines/);
  assert.match(t, /佢冇講出嚟。[\s\S]*伊內絲話：「寡婦。」/);
  const scene = /<svg class="scene"[\s\S]*?<\/svg>/.exec(whole)[0];
  assert.equal(scene.match(/<path class="rock"/g).length, 12, 'a rock for each name in the song');
  assert.deepEqual(['goat', 'loaf', 'widow', 'wren', 'tobb', 'ines', 'lantern'].map((k) => scene.split(`id="${k}"`).length - 1), [1, 1, 1, 1, 1, 1, 1]);
  assert.match(whole, /@media \(prefers-reduced-motion:no-preference\)\{\.gone\{/);
});

test('not-a-word-is-mine: the monks and the small rules add up, Ananda says he did not ask, and the picture holds five hundred and one more', () => {
  const { main: notes, story: tale, page: whole } = STORIES.find((s) => s.slug === 'not-a-word-is-mine');
  const [n, t] = [text(notes), text(tale)];
  // Kassapa chooses 499 and Ananda makes 500
  assert.match(t, /He chose four hundred and ninety-nine people[\s\S]*“You have left out Ananda,”[\s\S]*And that made five hundred\./);
  assert.match(t, /佢揀咗四百九十九個人[\s\S]*「你漏咗阿難喎。」[\s\S]*噉就啱啱好五百個。/);
  // the chapter's classes of rules, each opinion keeping one class more: 4, 13, 2, 30, 92 and 4
  const sums = [4, 13, 2, 30, 92, 4].map((_, i, a) => a.slice(0, i + 1).reduce((x, y) => x + y));
  assert.ok(n.includes(`They leave out ${sums[0]} rules, then ${sums.slice(1, 5).join(', ')} and ${sums[5]}, and call all the others small`));
  assert.ok(n.includes(`除咗 ${sums.join(' 條，')} 條，其他都算小`));
  assert.deepEqual(sums.slice(0, 3), [4, 17, 19]);
  for (const s of ['“All but four of them are small,”', '“All but seventeen,”', '“All but nineteen!”', '除咗四條', '「除咗十七條。」', '「除咗十九條！」']) assert.ok(t.includes(s), s);
  // he could have said anything, and says that he did not ask; the answer to Purana is not made up
  assert.match(t, /Ananda could have said anything\.[\s\S]*“I did not ask,” he said\./);
  assert.match(t, /阿難講乜都得。[\s\S]*佢話：「我冇問到。」/);
  assert.match(t, /what did Kassapa say to that\? The old book does not tell us\./);
  assert.match(t, /迦葉點答佢呢？本古書冇講。/);
  const scene = /<svg class="scene"[\s\S]*?<\/svg>/.exec(whole)[0];
  const monks = (id) => new RegExp(`<g id="${id}"[\\s\\S]*?\\n?</g>\\n(?=<use id=|<g id=)`).exec(scene)[0].split('href="#m"').length - 1;
  const ids = ['ananda', 'kassapa', 'purana', 'side', 'other-side'].map((k) => scene.split(`id="${k}"`).length - 1);
  assert.deepEqual(ids, [1, 1, 1, 1, 1]);
  assert.match(scene, /<use id="other-side" href="#side"/);
  assert.equal(2 * monks('side') + monks('front') + 2, 500, 'both sides, the front, Ananda and Kassapa');
  assert.equal(scene.match(/<path class="new"/g).length, 3, 'three new boards in the mended roof');
  assert.ok(scene.includes('Three boards in the roof are pale and new') && scene.includes('屋頂有三塊木板係淺色嘅'));
  assert.match(whole, /@media \(prefers-reduced-motion:no-preference\)\{\.beam\{/);
});

test('push-against-what: the air left in the tank and the years add up, he tried it before they laughed, and the revolver turns four times', () => {
  const { main: notes, story: tale, page: whole } = STORIES.find((s) => s.slug === 'push-against-what');
  const [n, t] = [text(notes), text(tale)];
  const nums = (re) => re.exec(n).slice(1).map(Number);
  // share of the air left: 760 mm of mercury outside, 1.5 mm after 25 minutes, 0.5 mm at the lowest
  const [full, low, mins, one] = nums(/holds up (\d+) mm of mercury\. The pump brought that down to ([\d.]+) mm in (\d+) minutes, or about 1 part in (\d+)/);
  assert.deepEqual([full, low, mins], [760, 1.5, 25]);
  assert.equal(Math.round(full / low / 100) * 100, one);
  assert.equal(Math.round(full / 0.5 / 100) * 100, 1500);
  assert.match(n, /done at 0\.5 mm, or about 1 part in 1,500/);
  assert.match(n, /760 毫米水銀。個泵用 25 分鐘抽到剩 1\.5 毫米，即係大約 500 份剩 1 份。[^。]*0\.5 毫米，即係大約 1500 份剩 1 份/);
  for (const s of ['After twenty-five minutes, only one part in five hundred was left', '抽咗二十五分鐘，五百份空氣，淨返一份']) assert.ok(t.includes(s), s);
  // the test, the letter, the book, then the laughing: in that order
  const order = nums(/^[\s\S]*?In (\d{4}), in a laboratory[\s\S]*?letter of September (\d{4})[\s\S]*?book is dated (\d{4})\. The editorial came out on 13 January (\d{4})/);
  assert.deepEqual(order, [1915, 1916, 1919, 1920]);
  const [from, to, years] = nums(/From January (\d+) to July (\d+) is (\d+) years/);
  assert.equal(to - from, years);
  assert.equal(years, 49);
  const missed = (Date.UTC(1969, 6, 17) - Date.UTC(1945, 7, 10)) / (365.25 * 864e5);
  assert.ok(missed > 23.9 && missed < 24, `${missed}`);
  assert.match(n, /died on 10 August 1945, so he missed the correction by almost 24/);
  assert.match(n, /1945 年 8 月 10 日過身，同嗰篇更正差咗將近 24 年/);
  for (const s of ['forty-nine years before', '四十九年前', 'The Times regrets the error.', '時報對此錯誤表示遺憾。']) assert.ok(t.includes(s), s);
  // four turns in the words, four rings in the picture
  assert.match(t, /round it went\. Once\. Twice\. Three times\. Four\. 槍一響[\s\S]*“So much for The New York Times,” said Goddard/);
  assert.match(t, /一個圈。兩個圈。三個圈。四個圈。 “So much for[\s\S]*戈達德話：「《紐約時報》，不過如此。」/);
  const scene = /<svg class="scene"[\s\S]*?<\/svg>/.exec(whole)[0];
  assert.equal(scene.match(/<path class="turn"/g).length, 4);
  assert.deepEqual(['moon', 'jar', 'revolver', 'goddard', 'newspaper', 'key', 'pump', 'students'].map((k) => scene.split(`id="${k}"`).length - 1), Array(8).fill(1));
  assert.match(whole, /@media \(prefers-reduced-motion:no-preference\)\{\.turn\{/);
});

test('come-to-bremen: the four stand, sleep and are met in the order the tale gives, the years add up, and the robber hears the crow in the same beats', () => {
  const { main: notes, story: tale, page: whole } = STORIES.find((s) => s.slug === 'come-to-bremen');
  const [n, t] = [text(notes), text(tale)];
  // the tower: in the words, then from the ground up in the picture
  assert.match(t, /donkey set his front feet on the window sill\. The dog jumped on the donkey’s back\. The cat climbed on the dog\. The cock flew up and sat on the cat’s head/);
  assert.match(t, /驢仔將對前腳擺上窗台。狗跳上驢仔背脊。貓爬上狗背脊。公雞飛上去，坐喺貓個頭上面/);
  const scene = /<svg class="scene"[\s\S]*?<\/svg>/.exec(whole)[0];
  const feet = ['donkey', 'dog', 'cat', 'cock'].map((k) => Number(new RegExp(`<g id="${k}" transform="translate\\(\\d+ (\\d+)\\)`).exec(scene)[1]));
  assert.deepEqual(feet, [...feet].sort((a, b) => b - a));
  assert.equal(new Set(feet).size, 4);
  assert.equal(scene.match(/<path class="cry"/g).length, 4, 'four voices');
  assert.equal(scene.match(/<g class="robber"/g).length, 3);
  assert.match(whole, /@media \(prefers-reduced-motion:no-preference\)\{\.cry\{/);
  // each sleeps where the man meets it, and each turns into something else when he tells it
  assert.match(t, /donkey lay down in the yard\. The dog lay behind the door\. The cat lay on the hearth[^.]*\. The cock sat on the beam/);
  assert.match(t, /驢仔瞓喺院仔。狗瞓喺門後面。貓瞓喺爐邊[^。]*。公雞就企喺屋頂下面條橫樑/);
  assert.match(t, /On the hearth he saw[\s\S]*the cat’s eyes[\s\S]*door, and the dog bit his leg[\s\S]*yard, and the donkey gave him a kick[\s\S]*beam, the cock woke[\s\S]*a witch[\s\S]*door a man with a knife stabbed my leg[\s\S]*yard a black monster[\s\S]*roof sits the judge/);
  assert.match(t, /貓對眼[\s\S]*狗咬咗佢隻腳[\s\S]*院仔，驢仔踢咗佢[\s\S]*橫樑上面，公雞醒咗[\s\S]*巫婆[\s\S]*門口有個男人揸住把刀，拮咗我隻腳[\s\S]*院仔瞓住隻黑色怪物[\s\S]*屋頂仲坐住個法官/);
  // what the cock cried and what the robber heard have the same number of beats
  const beats = (re) => re.exec(t)[1].replace('doodle', 'doo dle').split(/[\s-]+/).length;
  assert.equal(beats(/cried: “([^!]+)!”/), 5);
  assert.equal(beats(/shouted: ‘([^!]+)!’/), 5);
  assert.equal(/大聲啼：「([^」]+)」/.exec(t)[1].match(/！/g).length, /大聲嗌：『([^』]+)』/.exec(t)[1].match(/！/g).length);
  // 1595, 1819, 1953, and the six animals of the older poem
  const nums = (re) => re.exec(n).slice(1).map(Number);
  const [print] = nums(/first printed it in (\d{4})/), [poem, before] = nums(/Rollenhagen, from (\d{4})\. That is (\d+) years before/), [statue, after] = nums(/In (\d{4}), which is (\d+) years after the book/);
  assert.deepEqual([poem, print, statue], [1595, 1819, 1953]);
  assert.deepEqual([print - poem, statue - print], [before, after]);
  assert.match(n, /格林兄弟喺 1819 年第一次印[\s\S]*羅倫哈根 1595 年嘅一首詩，早過佢哋本書 224 年[\s\S]*1953 年，即係本書出咗 134 年之後/);
  assert.equal(/six animals charge at a house[^:]*: ([^.]+)\./.exec(n)[1].split(/, | and /).length, 6);
  assert.equal(/有六隻動物[^：]*：([^。]+)。/.exec(n)[1].split('，').length, 6);
  // the title is the one place they never reach
  assert.match(t, /They never saw Bremen\./);
  assert.match(t, /佢哋從來冇見過不來梅。/);
});

test('not-there-yet: two days of writing for each day give every number on the page, the swallows have time to fly, and the picture shows what she missed', () => {
  const { main: notes, story: tale, page: whole } = STORIES.find((s) => s.slug === 'not-there-yet');
  const [n, t] = [text(notes), text(tale)];
  const DAY = 864e5, june1 = Date.UTC(2026, 5, 1);
  const nth = (m, d) => (Date.UTC(2026, m - 1, d) - june1) / DAY + 1; // 1 June is day 1
  const date = (k) => new Date(june1 + (k - 1) * DAY).toISOString().slice(5, 10);
  const written = (k) => Math.floor(k / 2); // day k is finished on the evening of day 2k
  assert.equal(date(2 * 1), '06-02', 'the first page is done on the evening of 2 June');
  const [june, summer] = [nth(6, 30), nth(8, 31)];
  assert.deepEqual([june, written(june), june - written(june)], [30, 15, 15]);
  assert.deepEqual([summer, written(summer), summer - written(summer)], [92, 46, 46]);
  assert.equal(date(written(summer)), '07-16', 'on 31 August she is finishing 16 July');
  assert.equal(date(2 * summer), '12-01');
  assert.ok(n.includes('After 30 days she has written 15, and 15 are waiting. After 92 days she has written 46, and 46 are waiting. At that speed she would finish 31 August on 1 December.'));
  assert.ok(n.includes('過咗 30 日，佢寫好 15 日，仲有 15 日等緊。過咗 92 日，佢寫好 46 日，仲有 46 日等緊。照呢個速度，八月三十一號嗰日，要到十二月一號先寫得完'));
  for (const s of ['It took her until the evening of the second of June', 'By the last night of June she had written down fifteen days. Fifteen more', 'On the last day of August, Nell was finishing the sixteenth of July', 'She had written down forty-six days. Forty-six more were waiting, with today at the very end. In June it had only been fifteen',
    '寫到六月二號夜晚先寫完', '到六月最後一晚，佢寫好咗十五日。後面仲有十五日', '八月最後一日，妮妮就快寫完七月十六號', '寫好咗四十六日。仲有四十六日等緊，今日排喺最尾']) assert.ok(t.includes(s), s);
  // today is one of the 46 and gets its line, so 45 pages stay white
  assert.equal(nth(8, 30) - nth(7, 16), 45);
  assert.match(t, /turned over forty-five white pages/);
  assert.match(t, /揭過四十五版白紙/);
  // the last line is as long as the story says
  assert.equal('I looked up'.split(' ').length, 3);
  assert.equal([...'我抬起頭'].length, 4);
  assert.match(t, /“I looked up\.”[\s\S]*those three words/);
  assert.match(t, /「我抬起頭。」[\s\S]*嗰四個字/);
  // eggs on 16 July, gone by 24 August: inside the nesting times the page gives
  const [sit0, sit1, stay0, stay1, gap] = /eggs for (\d+) to (\d+) days, and that the young leave the nest (\d+) to (\d+) days later\. So eggs on 16 July can be empty air by 24 August, which is (\d+) days/.exec(n).slice(1).map(Number);
  assert.deepEqual([sit0, sit1, stay0, stay1], [16, 18, 20, 22]);
  assert.equal(nth(8, 24) - nth(7, 16), gap);
  assert.ok(gap >= sit0 + stay0 && gap <= sit1 + stay1);
  assert.ok(n.includes(`孵蛋 ${sit0} 至 ${sit1} 日，雛鳥再過 ${stay0} 至 ${stay1} 日離竇`) && n.includes(`即係 ${gap} 日後`));
  assert.match(t, /Nell turned to the twenty-fourth of August\. Swallows gone\. Nell busy\./);
  assert.match(t, /妮妮揭到八月二十四號。 ?燕子走咗。妮妮唔得閒。/);
  // Tristram: one day written in a year leaves 364
  assert.match(n, /he has 364 more days to write/);
  assert.match(n, /佢仲多咗 364 日要寫/);
  const scene = /<svg class="scene"[\s\S]*?<\/svg>/.exec(whole)[0];
  assert.deepEqual(['nest', 'nell', 'chair', 'book', 'dot', 'line'].map((k) => scene.split(`<g id="${k}"`).length - 1), [1, 1, 1, 1, 1, 1]);
  assert.equal(scene.match(/<g class="feather"/g).length, 1, 'one feather');
  assert.doesNotMatch(scene, /(id|class)="(bird|swallow|egg)/);
  assert.match(whole, /@media \(prefers-reduced-motion:no-preference\)\{\.feather\{/);
});

test('take-the-broom: the sweeping, the sums and the picture agree with the two books', () => {
  const { main: notes, story: tale, page: whole } = STORIES.find((s) => s.slug === 'take-the-broom');
  const [n, t] = [text(notes), text(tale)];
  // three sweepings, one sentence each; one dusting and three more make four
  assert.match(t, /He swept the floor\. He swept it again\. He swept it a third time\./);
  assert.match(t, /佢掃地。再掃一次。掃到第三次。/);
  const [, more] = /dusted the walls, the tables and the desks, and when he had finished he went back and did them ((?:again(?:, and )?)+)\./.exec(t);
  assert.equal(1 + more.match(/again/g).length, 4);
  assert.equal(1 + /抹完，返去((?:再抹，?)+)。/.exec(t)[1].match(/再抹/g).length, 4);
  assert.ok(n.includes('swept the room three times and dusted it four times') && n.includes('掃咗三次，抹咗四次'));
  assert.ok(n.includes('swept the room three times, and dusted it four. She rubbed'));
  // fifty cents against ten dollars a month
  assert.match(n, /cost ten dollars a month, so fifty cents was about a day and a half/);
  assert.match(n, /食宿每個月要十蚊，所以五毫子大約夠一日半/);
  assert.equal(0.5 / (10 / 30), 1.5);
  // autumn 1872: his age by each birth year, and nine years to July 1881
  const [, a, b, x, y, c, z] = /born in (\d{4}) or (\d{4}), which would make him (\d+) or (\d+)\. The National Park Service says (\d{4}), and that he was (\d+)\./.exec(n).map(Number);
  assert.deepEqual([1872 - b, 1872 - a, 1872 - c], [x, y, z]);
  assert.match(n, /係 1858 或者 1859 年出世，咁就係 13 或者 14 歲。美國國家公園管理局就話係 1856 年，即係 16 歲/);
  assert.match(t, /In the autumn of 1872 .*Nine years later, he opened a school/);
  assert.match(t, /1872 年秋天.*九年後，佢自己開咗間學校/);
  const opened = +/on 4 July (\d{4}), with thirty students/.exec(n)[1];
  assert.equal(opened - 1872, 9);
  assert.match(n, /1881 年 7 月 4 日開學，有三十個學生/);
  assert.match(t, /about five hundred miles/);
  assert.match(t, /大約五百英里/);
  // what was said to him stays as he wrote it
  assert.match(t, /“Take the broom and sweep it\.”/);
  assert.match(t, /“I guess you will do,” she said quietly, “to enter this institution\.”/);
  // the hotel's no is told plainly, in both languages
  assert.match(t, /That one was a no, and it was for the colour of his skin/);
  assert.match(t, /呢次，係唔好，因為佢嘅膚色/);
  const scene = /<svg class="scene"[\s\S]*?<\/svg>/.exec(whole)[0];
  assert.deepEqual(['booker', 'broom', 'mackie', 'desk', 'satchel', 'benches', 'door'].map((k) => scene.split(`<g id="${k}"`).length - 1), [1, 1, 1, 1, 1, 1, 1]);
  assert.equal(scene.match(/<g class="window"/g).length, 2, 'two windows, as the picture text says');
  assert.match(scene, /<g class="handkerchief"><path d="[^"]+" fill="#ffffff"\/>/, 'the handkerchief is still white');
  assert.match(whole, /@media \(prefers-reduced-motion:no-preference\)\{\.handkerchief\{/);
});

test('the-frozen-horn: the tunes come out in the order they went in, the sums hold, and the picture has five tunes and no one blowing', () => {
  const { main: notes, story: tale, page: whole } = STORIES.find((s) => s.slug === 'the-frozen-horn');
  const [n, t] = [text(notes), text(tale)];
  // five tunes go in by day, and the same five come out by the fire, in the same order
  const tunes = { en: [/signal for the road|a march|a dance|a love song|the quiet one/g, /signal for the road|the march|the dance|the love song|the quiet one/g], zh: [/開路嗰個信號|進行曲|舞曲|情歌|靜靜哋/g, /開路嗰個信號|進行曲|舞曲|情歌|靜靜哋/g] };
  for (const [lang, cut] of [['en', 'Nobody blew.'], ['zh-Hant', '冇人吹。']]) {
    const own = text([...tale.matchAll(new RegExp(`<p[^>]* lang="${lang}">([\\s\\S]*?)</p>`, 'g'))].map((m) => m[1]).join(' '));
    const halves = own.split(cut);
    assert.equal(halves.length, 2, cut);
    const [went, came] = halves.map((h, i) => h.match(tunes[lang === 'en' ? 'en' : 'zh'][i]).map((w) => w.replace(/^(a|the) /, '')));
    assert.equal(went.length, 5, went.join());
    assert.deepEqual(came, went);
  }
  // the Baron's age when the book came out in the autumn, and the years the song waited
  const [, born] = /born on 11 May (\d{4})/.exec(n), [, book] = /came out in London in (\d{4})/.exec(n), [, age] = /He was (\d+) when the book came out/.exec(n);
  assert.equal(book - born, +age);
  assert.match(n, /1720 年 5 月 11 日出世.*本書出嗰陣，佢 65 歲/);
  const [, sung] = /On 9 April (\d{4}), in Paris/.exec(n), [, heard, waited] = /In (\d{4}) a computer turned the line into sound\. The song had waited (\d+) years/.exec(n);
  assert.equal(heard - sung, +waited);
  assert.match(n, /1860 年 4 月 9 日.*2008 年，電腦.*首歌等咗 148 年/);
  // the speed of sound in dry air
  const speed = (c) => Math.round(331.3 * Math.sqrt(1 + c / 273.15));
  const [, warm, fast, cold, slow] = /In air at (\d+) °C sound goes about (\d+) metres in a second, and at (\d+) below zero about (\d+)\./.exec(n).map(Number);
  assert.deepEqual([speed(warm), speed(-cold)], [fast, slow]);
  assert.match(n, /喺 20 °C 嘅空氣入面，聲音一秒行大約 343 米；零下 20 度，就大約 319 米/);
  // the tall part stays as tall as the book has it, and the teller is known for what he is
  assert.match(t, /The Baron was famous for his tall tales/);
  assert.match(t, /男爵出晒名識車大炮/);
  assert.ok(t.includes('The hedge was nine feet high.') && t.includes('道籬笆有九呎高') && n.includes('the nine-foot hedge') && n.includes('九呎高嘅籬笆'));
  const scene = /<svg class="scene"[\s\S]*?<\/svg>/.exec(whole)[0];
  assert.deepEqual(['window', 'hearth', 'tunes', 'horn', 'driver', 'baron'].map((k) => scene.split(`<g id="${k}"`).length - 1), [1, 1, 1, 1, 1, 1]);
  const fills = [...scene.matchAll(/<path class="tune" d="[^"]+" fill="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual([fills.length, new Set(fills).size], [5, 5], 'five tunes, each its own colour');
  assert.match(scene, /<path class="frost" d="[^"]+" fill="#f4f8fb"\/>/, 'the frost is still on the horn');
  assert.match(whole, /@media \(prefers-reduced-motion:no-preference\)\{\.tune\{/);
});

test('the missing minute: what goes by during the jam is what he finds after the join, and the years add up', () => {
  const { main: m, page: p } = STORIES.find((s) => s.slug === 'the-missing-minute');
  const t = text(m);
  assert.match(t, /Crunch,[\s\S]*The omnibus rolled away[\s\S]*Two women with umbrellas[\s\S]*black carriage[\s\S]*It had taken one minute[\s\S]*it turned into a hearse[\s\S]*two men in tall hats were two women with umbrellas/);
  assert.match(t, /架公共馬車行走咗[\s\S]*兩個擔住遮嘅女人[\s\S]*一架黑色馬車[\s\S]*前後用咗一分鐘[\s\S]*變咗做一架靈車[\s\S]*變咗做兩個擔遮嘅女人/);
  const year = (re) => Number(re.exec(t)[1]);
  const told = year(/wrote it down in (\d{4})/), lady = year(/“The Vanishing Lady” is from (\d{4})/), edison = year(/In (\d{4}), one year before the lady in the garden/);
  assert.equal(told - lady, 11);
  assert.match(t, /about eleven years after his first films/);
  assert.match(t, /大約十一年之後/);
  assert.equal(lady - edison, 1);
  const scene = /<svg class="scene"[\s\S]*?<\/svg>/.exec(p)[0];
  assert.equal(scene.match(/class="man"/g).length, 2);
  assert.equal(scene.match(/class="woman"/g).length, 2);
  assert.match(scene, /id="omnibus" clip-path="url\(#before\)"/);
  assert.match(scene, /id="hearse" clip-path="url\(#after\)"/);
});

test('the-ninth-line: twelve rules and eleven written, seven answers for one place, each answer is done at the door, and the oaths add up', () => {
  const { main: m, story: tale, page: whole } = STORIES.find((s) => s.slug === 'the-ninth-line');
  const [t, n] = [text(tale), text(m)];
  // three porters and four more give seven ninths
  const asked = tale.match(/<br>“Everybody knows\.”/g).length;
  assert.equal(asked + 4, 7);
  assert.match(t, /Then four more people told her, all at once\. Now Kiu had seven ninths, and room for one\./);
  assert.match(t, /跟住仲有四個人，同一時間講俾佢聽。阿喬而家有七條第九條，得一個位。/);
  // what each one says is the ninth, that one does when somebody knocks
  assert.match(t, /carry his load,” said Old Fuk[\s\S]*feed the children,” said Ngan[\s\S]*Leave a lamp in the window,” said Ding[\s\S]*Somebody knocked\.[\s\S]*Old Fuk took his load\. Ngan filled a bowl\. Ding put the lamp back in the window/);
  assert.match(t, /福伯話：「有挑夫病咗，就幫佢擔埋[\s\S]*阿銀話：「有挑夫過咗身，就養佢啲細路[\s\S]*阿定話：「窗口要留盞燈[\s\S]*有人拍門。[\s\S]*福伯接過佢擔嘢。阿銀裝滿一碗。阿定將盞燈放返喺窗口/);
  // both writers stop at the nine and go on with the ten
  assert.match(t, /I wrote the nine\. Then somebody knocked\.[\s\S]*I wrote the ten\.[\s\S]*She wrote the nine\.[\s\S]*Somebody knocked\.[\s\S]*wrote the ten\./);
  assert.match(t, /寫咗個『九』字，就有人拍門[\s\S]*我就寫第十條[\s\S]*佢寫咗個「九」字[\s\S]*有人拍門。[\s\S]*寫第十條。/);
  // the list of 1841: 36 numbers, one blank; Li's oaths of mutual help
  const help = [[4, 6], [11, 12], [14, 16], [20, 22], [26, 26], [29, 31], [33, 35]].reduce((s, [a, b]) => s + b - a + 1, 0);
  const [, last] = /They are numbered to (\d+)\./.exec(n).map(Number);
  const [, got, all] = /counts (\d+) of the (\d+) as help for each other/.exec(n).map(Number);
  assert.deepEqual([all, got], [last - 1, help]);
  assert.ok(got * 2 > all && (got - 1) * 2 < all, 'just over half');
  assert.ok(n.includes(`編號去到 ${last}`) && n.includes(`實際得 ${all} 條`) && n.includes(`${all} 條入面有 ${got} 條`));
  const scene = /<svg class="scene"[\s\S]*?<\/svg>/.exec(whole)[0];
  const marks = [...scene.matchAll(/<circle class="number" cx="(\d+)"[^>]*\/>(<path class="words")?/g)];
  assert.equal(marks.length, 12);
  assert.deepEqual(marks.flatMap((k, i) => (k[2] ? [] : [i + 1])), [9], 'only the ninth has no words');
  assert.ok(marks.every((k, i) => i === 0 || Number(k[1]) < Number(marks[i - 1][1])), 'the rules run from right to left');
  assert.equal(scene.match(/class="copied"/g).length, 8, 'eight rules are copied when she meets the gap');
  assert.equal(scene.match(/class="porter"/g).length, asked);
  assert.match(whole, /@media \(prefers-reduced-motion:no-preference\)\{\.flame\{/);
});

test('ask-again: three questions get three answers, whose empire is asked only at the end, the gold adds up, and the picture has a hundred chalk marks', () => {
  const { main: m, story: tale, page: whole } = STORIES.find((s) => s.slug === 'ask-again');
  const [t, n] = [text(tale), text(m)];
  // test, war, throne: each answer is followed by the line that comes back, and the last one turns it
  assert.match(t, /smell a tortoise, boiling with a lamb\.[\s\S]*“That is all\.”[\s\S]*“he will destroy a great empire\.”[\s\S]*“That is all\.”[\s\S]*“When a mule is king of the Medes,”[\s\S]*“That is all\.”[\s\S]*It was his own\.[\s\S]*sent back to ask whose\.”[\s\S]*“Ask again\.”/);
  const halves = (own, cut) => { const p = own.split(cut); assert.equal(p.length, 2, cut); return p; };
  const [before, after] = halves(t, 'It was his own.');
  assert.doesNotMatch(before, /whose/i, 'nobody asks whose before the empire is gone');
  assert.match(after, /you should have sent back to ask whose\.”/);
  const [zBefore, zAfter] = halves(t, '係佢自己嗰個。');
  assert.doesNotMatch(zBefore, /邊個嘅？/);
  assert.match(zAfter, /就應該派人返嚟問：邊個嘅？」/);
  // the pot he filled is the pot Delphi smelled: a tortoise, a lamb, bronze below and above
  assert.match(t, /cut up a tortoise and a lamb[\s\S]*in a bronze pot with a bronze lid\.[\s\S]*Bronze is under it, and bronze is over it\.”/);
  assert.match(t, /切開一隻龜、一隻羊仔[\s\S]*煲係銅，蓋都係銅。[\s\S]*下面係銅，上面都係銅。」/);
  // seven oracles, and the notes name seven
  const named = /Herodotus names them: ([^.]+) in Libya\./.exec(n)[1].split(/, (?:and )?/), zNamed = /希羅多德有寫名：([^。]+)。/.exec(n)[1].split(/、|，仲有/);
  assert.deepEqual([named.length, zNamed.length], [7, 7]);
  assert.ok(t.includes('Croesus knew of seven.') && t.includes('messengers to all seven') && t.includes('知道有七間') && t.includes('去晒七間'));
  // the bricks: count, talents, and tonnes at Parke's 60 pounds
  const [, bricks, pure, mixed, talents, pounds] = /There were (\d+), and only (\d+) were pure gold, of two and a half talents each\. The other (\d+) were gold mixed with silver, of two talents each\. That makes (\d+) talents\.[^.]*\. W\. Parke takes a talent as about (\d+) pounds, so the bricks would weigh more than six tonnes/.exec(n).map(Number);
  assert.equal(pure + mixed, bricks);
  assert.equal(pure * 2.5 + mixed * 2, talents);
  const tonnes = talents * pounds * 0.45359237 / 1000;
  assert.ok(tonnes > 6 && tonnes < 7, `${tonnes}`);
  assert.ok(n.includes(`一共 ${bricks} 塊，得 ${pure} 塊係純金`) && n.includes(`其餘 ${mixed} 塊`) && n.includes(`加埋 ${talents} 個`) && n.includes(`大約 ${pounds} 磅`));
  assert.ok(t.includes('a hundred and seventeen golden bricks') && t.includes('一百一十七塊金磚') && bricks === 117);
  const scene = /<svg class="scene"[\s\S]*?<\/svg>/.exec(whole)[0];
  assert.equal(scene.match(/<path class="day"/g).length, 100, 'a mark for every day');
  assert.ok(t.includes('On the hundredth day he went in') && t.includes('到第一百日，佢入咗廚房'));
  assert.deepEqual(['window', 'temple', 'days', 'door', 'table', 'croesus', 'fire', 'pot'].map((k) => scene.split(`<g id="${k}"`).length - 1), [1, 1, 1, 1, 1, 1, 1, 1]);
  assert.match(scene, /<path id="lid"/);
  assert.match(whole, /@media \(prefers-reduced-motion:no-preference\)\{\.steam\{/);
});

test('i-will-remember: the tap comes from outside, the letters are counted, the island has the size the page says, and the picture agrees', () => {
  const { main: m, story: tale, page: whole } = STORIES.find((s) => s.slug === 'i-will-remember');
  const [e, z, n] = [only(tale, 'en'), only(tale, 'zh-Hant'), text(m)];
  // the king promises, the boys go, nobody taps, and then the boy he sent away taps him
  assert.match(e, /“I will remember\.” And he sent the boys and their sticks away\.[\s\S]*Nobody tapped\. Nobody heard\.[\s\S]*He lifted his foot\. Something soft tapped him on the eyes\.[\s\S]*“I sent you away,”[\s\S]*“But when you are thinking, who is there to remember\?”/);
  assert.match(z, /「由聽日開始，我會記得。」跟住，佢叫啲男仔同啲棍全部走。[\s\S]*冇人拍。 冇人聽到。[\s\S]*佢提起隻腳。 有樣軟熟嘅嘢，輕輕拍咗佢對眼一下。[\s\S]*「我叫咗你走㗎。」[\s\S]*「我知。不過你諗緊嘢嗰陣，邊個喺度幫你記？」/);
  // who did not need a tap at the start gets one at the end
  assert.match(e, /Gulliver shook his head\. He could listen without any help[\s\S]*He did not see that the king had come to say goodbye\.[\s\S]*He looked at Gulliver\. He lifted his stick\. Tap on the mouth\. Tap on the ear\.$/);
  assert.match(z, /格列佛擰頭。佢自己識聽[\s\S]*佢冇留意到，國王嚟咗同佢講再見。[\s\S]*輕輕拍耳。$/);
  // one letter, then three, then seven: the same seven are counted, read, told again and drawn
  assert.match(e, /sent up a letter[\s\S]*there were three letters\. The day after that there were seven\.[\s\S]*counted seven letters[\s\S]*read all seven aloud/);
  assert.match(z, /將封信綁喺條繩度[\s\S]*有三封信。第三日，有七封。[\s\S]*數到七封信[\s\S]*將七封信逐封讀出嚟/);
  assert.ok(n.includes('Three days later a town was in the dark, seven letters were waiting') && n.includes('三日之後，一個小鎮冇咗太陽，七封信等緊人睇'));
  const scene = /<svg class="scene"[\s\S]*?<\/svg>/.exec(whole)[0];
  assert.equal(scene.match(/<g class="letter">/g).length, 7);
  assert.ok(scene.includes('Four strings with seven letters') && scene.includes('四條繩、七封信'));
  assert.equal(/<g id="strings">([\s\S]*?)<\/g><\/g><\/g>\n/.exec(scene)[1].match(/stroke="#f1e6cf"/g).length, 4);
  assert.deepEqual(['sun', 'town', 'island', 'palace', 'king', 'boy', 'stick'].map((k) => scene.split(`<g id="${k}"`).length - 1), [1, 1, 1, 1, 1, 1, 1]);
  assert.match(scene, /<ellipse id="balloon"/);
  // a circle 7837 yards across, in acres of 4840 square yards
  const [, yards, acres] = /a circle (\d+) yards across, and he says that it therefore contains ten thousand acres\. We worked it out: (\d+) acres\./.exec(n).map(Number);
  assert.equal(Math.round(Math.PI * (yards / 2) ** 2 / 4840), acres);
  assert.ok(Math.abs(acres - 10000) < 50, 'very nearly right');
  assert.ok(n.includes(`直徑 ${yards} 碼`) && n.includes(`我哋計過：${acres} 英畝`));
  assert.match(whole, /@media \(prefers-reduced-motion:no-preference\)\{\.letter\{/);
});

test('who-says-so: the chain is the same everywhere, nobody in it saw the signing, the hours add up, and the picture agrees', () => {
  const { main: m, story: tale, page: whole } = STORIES.find((s) => s.slug === 'who-says-so');
  const [e, z, n] = [only(tale, 'en'), only(tale, 'zh-Hant'), text(m)];
  // the first time nobody waits for the answer; the last time people ask, are told, and only then dance
  assert.match(e, /“Who says so\?” Nobody waited for the answer\.[\s\S]*“Who says so\?” Well, who did\?[\s\S]*They came out to ask\. “The war is over!” “Who says so\?” This time, somebody could tell them\. And then they danced\.$/);
  assert.match(z, /「邊個講㗎？」 冇人等個答案。[\s\S]*「邊個講㗎？」 咁到底係邊個講？[\s\S]*佢哋係落嚟問。 「打完仗喇！」 「邊個講㗎？」 今次，有人答到佢哋。 跟住，佢哋先跳舞。$/);
  // president, admiral, officer, somebody: in the tale, and again in the short telling
  assert.match(e, /New York had it from the agency’s president, in a port in France\. He had it from an admiral\. The admiral had it from an officer in Paris\. And the officer had it from somebody whose name we do not know\.[\s\S]*Not one of them had seen anybody sign\./);
  assert.match(z, /社長係聽一個海軍上將講。上將係聽巴黎一個軍官講。軍官又係聽另一個人講[\s\S]*冇一個親眼見過有人簽字。/);
  assert.match(n, /the cable had it from a man, who had it from an admiral, who had it from an officer, who had it from somebody\./);
  assert.match(n, /封電報係聽一個人講，嗰個人係聽上將講，上將係聽軍官講，軍官又係聽另一個人講。/);
  assert.match(n, /Jackson, the naval attaché at the embassy, wired Admiral Wilson in the port of Brest\. Wilson showed the wire to Howard\./);
  // from Thursday to Monday, and from the false end of the fighting to the real one, both in French time
  const [day, real] = [/Thursday the seventh of November 1918/, /On Monday, long before daylight/].map((r) => e.search(r));
  assert.ok(day >= 0 && real > day);
  const [thursday, monday] = [new Date(Date.UTC(1918, 10, 7, 14)), new Date(Date.UTC(1918, 10, 11, 11))];
  assert.deepEqual([thursday.getUTCDay(), monday.getUTCDay()], [4, 1]);
  const hours = (monday - thursday) / 36e5;
  assert.ok(n.includes('stopped at two in the afternoon') && n.includes('stopped at eleven on Monday morning') && n.includes(`That is ${hours} hours later.`) && n.includes(`即係遲咗 ${hours} 個鐘`));
  assert.ok(n.includes('Four days later the real news came') && n.includes('四日之後，真消息到咗') && whole.includes('a peace that was four days away'));
  // in the cable they had signed at eleven; they were due to leave at noon
  assert.match(n, /signed at eleven that morning[\s\S]*would leave at noon, French time[\s\S]*they were not yet due to set out/);
  assert.match(n, /當日上午十一點簽咗[\s\S]*法國時間正午出發[\s\S]*連出發嘅時間都未到/);
  assert.ok(e.includes('a hundred and fifty copies that said the peace was not signed') && z.includes('一百五十份報紙，寫住停戰未簽'));
  const scene = /<svg class="scene"[\s\S]*?<\/svg>/.exec(whole)[0];
  const count = (c) => scene.split(`class="${c}"`).length - 1;
  assert.deepEqual([count('car'), count('whiteflag'), count('mender')], [3, 3, 3]);
  assert.ok(scene.includes('three motor cars with white flags') && scene.includes('three men with shovels') && scene.includes('三架掛住白旗') && scene.includes('三個揸鏟嘅人'));
  assert.deepEqual(['city', 'france', 'crowd', 'stand', 'paper-snow'].map((k) => scene.split(`<g id="${k}"`).length - 1), [1, 1, 1, 1, 1]);
  assert.match(scene, /<path id="cable"/);
  assert.match(whole, /@media \(prefers-reduced-motion:no-preference\)\{#paper-snow\{/);
});

test('the-cat-in-the-window: only the owner knows the cat, she asks for no money, the price line adds up, and the picture agrees', () => {
  const { main: m, story: tale, page: whole } = STORIES.find((s) => s.slug === 'the-cat-in-the-window');
  const [e, z, n] = [only(tale, 'en'), only(tale, 'zh-Hant'), text(m)];
  // one question to three landlords: two do not know the cat, and the one who does asks for no money
  assert.match(e, /What is the cat called\?[\s\S]*Mr Vale wrote back first\. No pets\.[\s\S]*Mr Snow wrote back next\. What cat\? Send the money\.[\s\S]*Mrs Bell[^.]*\. He is called Captain, and he is not mine\.[\s\S]*Do not send me any money\. You have not seen the stairs\./);
  assert.match(z, /請問隻貓叫乜名？[\s\S]*韋先生最快覆： 唔准養寵物。[\s\S]*薛先生： 乜嘢貓？寄錢嚟先啦。[\s\S]*貝太第二日先覆： 佢叫船長，唔係我養㗎。[\s\S]*你唔好寄錢住，你都未見過啲樓梯。/);
  // stairs, door and dripping tap come first; she pays after that, and the key goes into her hand
  assert.match(e, /a hundred and four stairs[\s\S]*Mrs Bell opened the door[\s\S]*“I wanted you to see that before you paid,”[\s\S]*Ines paid ninety\. Mrs Bell put the key in her hand\.[\s\S]*It had one torn ear\.[\s\S]*Warm cat\.$/);
  assert.match(z, /一百零四級[\s\S]*貝太開門[\s\S]*「我想你睇咗先好俾錢。」[\s\S]*伊妮俾咗九十。貝太將條鎖匙放喺佢手心。[\s\S]*有隻耳仔崩咗。[\s\S]*隻貓暖笠笠。$/);
  // the same three prices in both tales, in the picture, and on the right sides of the line at seven tenths
  assert.match(e, /Ninety a month\.[\s\S]*this card said sixty[\s\S]*Forty, said this one/);
  assert.match(z, /每月九十。[\s\S]*呢張寫六十[\s\S]*呢張寫四十/);
  const scene = /<svg class="scene"[\s\S]*?<\/svg>/.exec(whole)[0];
  const prices = [...scene.matchAll(/<text[^>]*>(\d+)<\/text>/g)].map((x) => +x[1]);
  assert.deepEqual(prices, [90, 60, 40]);
  const line = +/the line would be at (\d+)\. Sixty and forty are both under it\./.exec(n)[1];
  assert.equal(line, prices[0] * 7 / 10);
  assert.deepEqual(prices.map((x) => x < line), [false, true, true]);
  assert.ok(n.includes(`條線就係 ${line}。六十同四十，兩個都低過佢。`));
  // three cards carry one drawing, and the real window is drawn once
  assert.equal(scene.match(/<g class="card"/g).length, 3);
  assert.equal(scene.match(/<use href="#photo"/g).length, 3);
  assert.deepEqual(['photo', 'real-window', 'ines', 'young-man', 'stairs', 'board'].map((k) => scene.split(`<g id="${k}"`).length - 1), [1, 1, 1, 1, 1, 1]);
  assert.ok(scene.includes('the prices are 90, 60 and 40') && scene.includes('價錢係 90、60 同 40'));
  // the FTC's numbers are the same in both languages
  assert.ok(n.includes('nearly 65,000 rental scams') && n.includes('about 65 million dollars') && n.includes('接近 65,000 宗') && n.includes('大約 6,500 萬美元'));
  assert.match(whole, /@media \(prefers-reduced-motion:no-preference\)\{\.card\{/);
});

test('the-golden-tooth: four men and five works, the boy’s age, the sun is nowhere near the Ram, and the picture agrees', () => {
  const { main: m, story: tale, page: whole } = STORIES.find((s) => s.slug === 'the-golden-tooth');
  const [e, z, n] = [only(tale, 'en'), only(tale, 'zh-Hant'), text(m)];
  // the narrator says what people could see, never that the tooth was gold; the leaf comes off at the end
  assert.match(e, /^In 1593, in Silesia, a boy of seven[\s\S]*one of the big ones at the back shone like gold\.[\s\S]*“It is very good gold\. Somebody has laid a leaf of it over your tooth[\s\S]*“And under it\?” said the boy\.[\s\S]*Under it was a tooth\.[\s\S]*One boy asked if\.$/);
  assert.match(z, /^1593 年，西里西亞有個七歲男仔[\s\S]*後面有隻大牙，金光閃閃。[\s\S]*貼咗塊金葉[\s\S]*「噉下面呢？」[\s\S]*下面，係一隻牙。[\s\S]*一個男仔問係咪。$/);
  // Horst, Ruland, Ingolstetter, Ruland again, Libavius
  assert.match(e, /called Horst, and he wrote a book\.[\s\S]*called Ruland wrote a book[\s\S]*Two years later a third man, Ingolstetter, wrote one[\s\S]*Ruland answered him at once[\s\S]*a fourth man, Libavius[\s\S]*That made five\./);
  assert.match(z, /霍斯特[\s\S]*寫咗本書[\s\S]*魯蘭嘅醫生，又為隻牙寫咗一本。兩年之後，第三個人英格斯特特寫咗一本[\s\S]*魯蘭即刻寫返一份回應[\s\S]*第四個人利巴菲烏斯[\s\S]*噉就五份喇。/);
  assert.ok(n.includes('Four men, five works.') && n.includes('四個人，五份著作。') && whole.includes('five books and one goldsmith') && whole.includes('五份著作，一個金匠'));
  // seven in 1593, and two years after the books of 1595
  const [, first, last] = /the four years from (\d{4}) to (\d{4})\./.exec(n).map(Number);
  assert.deepEqual([first, last, 7 + last - first], [1593, 1595 + 2, 11]);
  assert.ok(e.includes('the boy was eleven') && z.includes('男仔已經十一歲') && n.includes('七歲，加 1593 到 1597 年嗰四年'));
  // where the sun stands on 22 December 1585, in either calendar: the Ram is the first 30 degrees, from March
  const sun = (ms) => { const d = ms / 864e5 - 10957.5, g = (357.528 + 0.9856003 * d) * Math.PI / 180; return (((280.46 + 0.9856474 * d + 1.915 * Math.sin(g)) % 360) + 360) % 360; };
  assert.ok(sun(Date.UTC(1585, 2, 25)) < 30, 'in late March it is in the Ram');
  for (const day of [22, 32]) assert.ok(sun(Date.UTC(1585, 11, day)) > 260 && sun(Date.UTC(1585, 11, day)) < 290);
  assert.ok(n.includes('on 22 December') && n.includes('does not reach the Ram until March') && n.includes('12 月 22 日') && n.includes('要到 3 月先入白羊宮'));
  // the other ending has a surgeon and no goldsmith, and the page says so
  assert.match(n, /But was there a goldsmith\?[\s\S]*Perhaps not\. A letter dated 31 December 1595 tells another ending\.[\s\S]*The surgeon who came saw the trick\./);
  assert.match(n, /但係真係有金匠？[\s\S]*可能冇。有封信，日期係 1595 年 12 月 31 日[\s\S]*外科醫生，睇穿咗個把戲。/);
  const scene = /<svg class="scene"[\s\S]*?<\/svg>/.exec(whole)[0];
  assert.deepEqual(['class="book"', 'class="scholar"', 'id="gold-tooth"', 'id="boy"', 'id="goldsmith"', 'id="shop"', 'id="tower"'].map((k) => scene.split(k).length - 1), [5, 4, 1, 1, 1, 1, 1]);
  assert.ok(scene.includes('four scholars') && scene.includes('five great books') && scene.includes('五本大書') && scene.includes('四個戴黑帽嘅學者'));
  assert.match(whole, /og:image:alt" content="[^"]*four scholars write on top of a tower of five great books/);
  assert.match(whole, /@media \(prefers-reduced-motion:no-preference\)\{\.glint\{/);
});

test('not-his-book: two borrowed books, one of his own, the years and pages add up, and the picture agrees', () => {
  const { main: m, story: tale, page: whole } = STORIES.find((s) => s.slug === 'not-his-book');
  const [e, z, n] = [only(tale, 'en'), only(tale, 'zh-Hant'), text(m)];
  // reading comes before trying, the borrowed books go home, and his own goes out with the letter
  assert.match(e, /^In 1804 [\s\S]*He was thirteen\.[\s\S]*It fell open at “Electricity”\. It was not his book\. He read it anyway\.[\s\S]*He found a glass bottle[\s\S]*small and blue\.[\s\S]*a book about chemistry[\s\S]*no author’s name on the front\. It was not his book\. He read it anyway\.[\s\S]*the books went home\.[\s\S]*“No answer\.”[\s\S]*he put the book in with the letter\. This one was his book\. He sent it away\. Davy answered on Christmas Eve\.[\s\S]*But he was in it\.$/);
  assert.match(z, /^1804 年[\s\S]*佢十三歲。[\s\S]*「電」嗰篇。 本書唔係佢嘅。 佢照讀。[\s\S]*玻璃樽[\s\S]*藍色。[\s\S]*講化學嘅書[\s\S]*冇寫作者係邊個。 本書唔係佢嘅。 佢照讀。[\s\S]*返屋企喇。[\s\S]*「冇回覆。」[\s\S]*連埋本書一齊寄。 呢本書係佢嘅。 佢送咗出去。 戴維喺平安夜回信。[\s\S]*但係佢喺入面。$/);
  // born on 22 September 1791: twenty at all four lectures of 1812
  for (const [mo, d] of [[2, 29], [3, 14], [4, 8], [4, 10]]) assert.equal(1812 - 1791 - (mo * 100 + d < 922 ? 1 : 0), 20);
  assert.ok(e.includes('When he was twenty') && z.includes('佢二十歲嗰年') && n.includes('on 24 December 1812') && n.includes('1812 年 12 月 24 日'));
  // from the shop to Mrs Marcet's letter, and from her letter to the new edition
  const [start, wrote] = [/^In (\d{4})/, /in November (\d{4}) she wrote/].map((r) => +r.exec(e)[1]);
  const edition = +/fifteenth edition, of (\d{4})/.exec(n)[1];
  assert.deepEqual([wrote - start, edition - wrote], [41, 1]);
  assert.ok(n.includes('Forty-one years after he first walked into the shop') && n.includes('四十一年之後') && e.includes('came out the next year') && z.includes('第二年，本書出咗'));
  // the article, first page and last page counted
  const [, from, to, pages] = /from page (\d+) to page (\d+) of volume 6\. That is (\d+) pages/.exec(n).map(Number);
  assert.equal(to - from + 1, pages);
  assert.ok(n.includes(`由第 6 冊第 ${from} 頁去到第 ${to} 頁，即係 ${pages} 頁`));
  for (const s of [e, z]) assert.ok(s.includes('386') && s.includes('186'));
  assert.ok(n.includes('386 small quarto pages') && n.includes('386 頁，細四開本'));
  const scene = /<svg class="scene"[\s\S]*?<\/svg>/.exec(whole)[0];
  assert.deepEqual(['class="parcel"', 'id="door"', 'id="boy"', 'id="machine"', 'id="spark"'].map((k) => scene.split(k).length - 1), [3, 1, 1, 1, 1]);
  assert.ok(scene.includes('three finished books are tied up') && scene.includes('三本釘好嘅書綁起咗') && scene.includes('one small blue spark') && scene.includes('一粒細細嘅藍色火花'));
  assert.match(whole, /og:image:alt" content="[^"]*an open book stands on the floor as tall as a door/);
  assert.match(whole, /@media \(prefers-reduced-motion:no-preference\)\{\.spark\{/);
});

test('any-questions: three noes at the gate, three calls that nobody answers, the years and the path add up, and the picture agrees', () => {
  const { main: m, story: tale, page: whole } = STORIES.find((s) => s.slug === 'any-questions');
  const [e, z, n] = [only(tale, 'en'), only(tale, 'zh-Hant'), text(m)];
  // each request meets the same no, and the third no is followed by the voice; then the calls, and only the last one names a friend
  assert.match(e, /^Late one night(?:[\s\S]*?May I see him\?” “Enough, my friend\. He is tired\.”){3} And it was true\.[\s\S]*between the two trees\. “Enough, Ananda\. Let him ask\.”[\s\S]*they let him in\. Then the Buddha turned to his own people\.[\s\S]*“Ask me\.[\s\S]*Nobody said a word\. He asked a second time\.[^“]*Nobody said a word\. He asked a third time\.[^“]*Nobody said a word\. That same night[\s\S]*because you respect me,” he said\. “So tell a friend\. Let him ask\.” Even then, nobody did\.[\s\S]*nearly sent home\.$/);
  assert.match(z, /^好耐以前(?:[\s\S]*?我可唔可以見下佢？」 「夠喇，朋友。 佢好攰喇。」){3} 阿難冇講大話[\s\S]*傳嚟一把聲。 「夠喇，阿難。 俾佢問。」[\s\S]*佢哋就收咗佢。 跟住，佛陀望向自己嘅弟子。[\s\S]*問我啦。[\s\S]*冇人出聲。 佢問第二次。[^「]*冇人出聲。 佢問第三次。[^「]*冇人出聲。 同一晚[\s\S]*所以唔問。」 「噉就話俾朋友知。 俾佢問。」 就算係噉，都冇人問。[\s\S]*叫返屋企嗰個。$/);
  assert.deepEqual([e.split('May I see him?”').length - 1, e.split('Nobody said a word.').length - 1, z.split('我可唔可以見下佢？」').length - 1, z.split('冇人出聲。').length - 1], [3, 3, 3, 3]);
  // the path has eight parts: the ones named and the ones left
  const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'];
  const [, named, left] = /he told him about it: ([^.]+), and (\w+) things more\./.exec(e);
  const [, whole8, told] = /The path has (\w+) parts, and we named (\w+)\./.exec(n);
  const parts = named.split(', ').length;
  assert.deepEqual([WORDS[parts], WORDS[parts + WORDS.indexOf(left)]], [told, whole8]);
  assert.ok(z.includes('睇得清楚，講真話，唔傷害人，時時留心，仲有另外四樣。') && n.includes('條路有八部分，我哋講咗四樣。'));
  // he left home at 29, more than 50 years before the night on which he is 80
  const [, left29, years, sum] = /he left home at (\d+), more than (\d+) years before\. \d+ and \d+ make (\d+),/.exec(n).map(Number);
  assert.equal(left29 + years, sum);
  assert.ok(sum < 80 && e.includes('He was eighty years old') && z.includes('佢八十歲'));
  assert.ok(n.includes(`佢 ${left29} 歲離家，到嗰晚已經過咗 ${years} 年有多。${left29} 加 ${years} 係 ${sum}`));
  assert.ok(e.includes('a hundred and twenty years old') && z.includes('一百二十歲') && n.includes('全部都話 120 歲'));
  // OpenQ is named, and not linked while its page carries sponsored money links
  assert.ok(n.includes('This story began at OpenQ') && n.includes('嘅排隊問答 OpenQ 開始'));
  assert.doesNotMatch(whole, /href="https:\/\/openq\./);
  const scene = /<svg class="scene"[\s\S]*?<\/svg>/.exec(whole)[0];
  assert.deepEqual(['class="tree"', 'class="monk"', 'id="buddha"', 'id="ananda"', 'id="subhadda"', 'id="stick"'].map((k) => scene.split(k).length - 1), [2, 15, 1, 1, 1, 1]);
  assert.ok(scene.includes('fifteen monks sit in three rows') && scene.includes('十五個僧人，坐成三行') && n.includes('fewer than five hundred monks'));
  assert.equal(new Set([...scene.matchAll(/class="monk" transform="translate\(\d+ (\d+)\)/g)].map((x) => x[1])).size, 3, 'three rows');
  assert.equal(scene.match(/class="monk" transform="[^"]*rotate/g).length, 1, 'one leans to his neighbour');
  assert.match(whole, /og:image:alt" content="[^"]*a friend holds up a hand to stop a man with a stick/);
  assert.match(whole, /@media \(prefers-reduced-motion:no-preference\)\{\.petal\{/);
});
