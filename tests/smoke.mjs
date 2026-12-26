// Walks through the page in a headless browser the way people use it, on a phone-sized screen, and fails on script errors,
// missing text or answers that disagree with each other. The walks don't depend on each other and run side by side. Run with: npm test
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
// Served like the real site: opened as a file, the browser sometimes forgets what was saved when the page reloads.
const TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css', woff2: 'font/woff2', png: 'image/png', webmanifest: 'application/manifest+json' };
const server = createServer(async (q, r) => {
  const f = new URL('..' + new URL(q.url, 'http://x').pathname, import.meta.url);
  try { const b = await readFile(f); r.writeHead(200, { 'content-type': TYPES[f.pathname.split('.').pop()] || 'application/octet-stream' }).end(b); } catch { r.writeHead(404).end(); }
});
await new Promise(ok => server.listen(0, '127.0.0.1', ok));
const url = `http://127.0.0.1:${server.address().port}/index.html`;
const browser = await chromium.launch();
let bad = 0;
const open = async (name, q = '', before) => {
  const c = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }), g = await c.newPage();
  g.name = name; g.fail = m => { bad++; console.error(`✗ ${name}: ${m}`); };
  g.on('pageerror', e => g.fail('script error ' + e.message)); g.on('console', m => { if (m.type() === 'error' && !/Failed to load|ERR_/.test(m.text())) g.fail(m.text()); });
  if (before) await g.addInitScript(before);
  await g.goto(url + q); await g.waitForTimeout(500);
  g.text = s => g.locator(s).first().innerText(); g.until = f => g.waitForFunction(f, null, { timeout: 15000 });
  g.clean = async w => {
    const t = await g.evaluate(() => document.body.innerText), raw = [...new Set(t.match(/\b[a-zA-Z]{1,6}(?:\.[a-zA-Z0-9]+){1,3}\b/g) || [])].filter(k => k !== 'e.g' && k !== 'J.P');
    if (raw.length) g.fail(`${w}: text missing for ${raw.join(', ')}`); if (/\{\w+\}|NaN|undefined|Infinity/.test(t)) g.fail(`${w}: something wasn't filled in`);
    if (await g.evaluate(() => document.documentElement.scrollWidth > innerWidth)) g.fail(`${w}: wider than the screen`);
  };
  return g;
};
const next = async g => { await g.click('#qNext'); await g.waitForTimeout(40); };
// a plan with the last three pages still open, as saved before the test was one
const planOnly = async g => {
  if (await g.locator('#setX').count()) g.fail('the first run can be left halfway');
  await g.evaluate(() => { const k = 'paying-in-stop-v4', s = JSON.parse(localStorage.getItem(k)); s.ui.flow = false; localStorage.setItem(k, JSON.stringify(s)); }); await g.reload(); await g.waitForTimeout(500);
  if (await g.locator('#sheet').isVisible()) await g.click('#sheetX');
};
const setup = async (g, a = {}) => {
  a = Object.assign({ age: '30', stop: '60', now: '1900', later: 'less', saved: '10000', place: 'world', add: '1500' }, a);
  await next(g); await g.fill('#qIn', a.age); await next(g); await g.fill('#qIn', a.stop); await next(g); await g.fill('#qIn', a.now); await next(g); await g.click(`[data-ch=${a.later}]`); await next(g);
  await g.fill('#qIn', a.saved); await next(g); await g.click(`.setup [data-pl=${a.place}]`); await next(g); await g.fill('#qIn', a.add); await next(g); await g.click('[data-ch=no]'); await next(g);
  // straight on to the last three pages; most walks only need the plan
  if (!(await g.locator('#sIncome').isVisible())) g.fail('the first questions don’t go straight on to the last pages'); if (a.all) return; await planOnly(g);
  await g.until(() => document.getElementById('setup').hidden && document.querySelector('.ansh'));
};
const chips = async (g, o) => { for (const [k, v] of Object.entries(o)) await g.click(`.chips[data-for=${k}] [data-v=${v}]`); };
const LIFE = { sJob: 'steady', sHouse: 'rent', sCar: 'none', sCarNeed: 'no', sDeps: 'no', sKids: 'no', sBig: 'no', sWill: 'yes' }, INS = { sHealth: 'yes', sHomeIns: 'contents', sIncomeIns: 'yes', sCritical: 'yes', sAccident: 'yes' };
const pctOf = s => parseFloat((s.match(/([\d.]+)%/) || [])[1]);

// the fun lines never talk about money, so they can't be wrong about anyone
{ const { readFileSync } = await import('node:fs'), w = { MMA: {} }; new Function('window', readFileSync(new URL('../themes/lines.js', import.meta.url), 'utf8'))(w);
  for (const [k, l] of Object.entries(w.MMA.lines)) { if (l.length !== 30 || new Set(l).size !== 30) { bad++; console.error(`✗ ${k} needs 30 different lines`); } l.filter(x => /\b(saved|savings|debts?|money|cash|purse|poor|rich|owes?|invest\w*|retire\w*|broke|afford)\b/i.test(x)).forEach(x => { bad++; console.error(`✗ ${k}: a fun line about money: ${x}`); }); } }
const walks = {
  async 'first visit to adventurer'() {
    const g = await open('first visit to adventurer'); await next(g); await next(g);
    if (!(await g.text('#qErr'))) g.fail('an empty answer was accepted');
    await g.fill('#qIn', '30'); await next(g); await g.reload(); await g.waitForTimeout(400);
    if (!/stop working/.test(await g.text('#qH'))) g.fail('halfway answers were not kept');
    await g.click('#qBack'); await g.click('#qBack'); await setup(g, { add: '800' }); await g.clean('my plan');
    await g.click('#carryOn'); await g.click('#setGo'); if (!(await g.text('#qErr'))) g.fail('open questions were skipped');
    await g.fill('#sIncome', '5,000'); await g.fill('#sCash', '20,000'); await g.waitForTimeout(100); await g.click('#setGo'); await chips(g, LIFE); await g.click('#setGo'); await chips(g, INS); await g.click('#setGo');
    await g.fill('#rvName', 'Beach house'); if (!/Level 24/.test(await g.text('#setup'))) g.fail('expected level 24, got ' + await g.text('#setup'));
    if (!/Be proud of it/.test(await g.text('#setup'))) g.fail('no encouragement for the level'); if (!/You have 10,000 saved and add 800 a month/.test(await g.text('#setup'))) g.fail('the reveal doesn’t show their real numbers'); await g.click('#rvQ'); await g.waitForTimeout(1500); await g.clean('quests');
    if (await g.locator('#rankGrid .rk').count() !== 30) g.fail('there should be 30 adventurers');
    // trying a change leaves the plan alone until it's kept
    await g.click('#tabPlan'); await g.click('[data-ed=X]'); await g.click('[data-tg="0.8"]'); await g.until(() => /Level \d+ →/.test(document.getElementById('edChg').textContent));
    const c = pctOf((await g.text('#edChg')).split('→')[1]); if (!(c >= 80 && c < 81.5)) g.fail('80% gave ' + c);
    if (await g.inputValue('#monthly') !== '800') g.fail('trying changed the plan');
    await g.click('#edUse'); await g.waitForTimeout(300); if (Math.abs(pctOf(await g.text('.chance')) - c) > 0.05) g.fail('the plan shows a different chance from the trial');
    // comes back to the plan, not the questions
    await g.click('#jBtn'); if (!/Beach house/.test(await g.text('#sheetIn'))) g.fail('the journey lost its name');
    await g.click('#sheetX'); await g.reload(); await g.waitForTimeout(600); if (await g.locator('#setup').isVisible()) g.fail('someone who finished was asked again');
    // a second journey is a plan of its own
    await g.click('#jBtn'); await g.click('#jNew'); await setup(g, { saved: '500', add: '100' }); await g.click('#jBtn'); if (await g.locator('.jrow').count() !== 2) g.fail('there should be two journeys');
    await g.click('.jgo >> nth=0'); await g.waitForTimeout(400); if (Math.abs(pctOf(await g.text('.chance')) - c) > 0.05) g.fail('the first journey changed');
  },
  async 'Thai'() {
    const g = await open('Thai'), eng = async w => { const l = await g.evaluate(() => [...new Set((document.body.innerText.match(/[A-Za-z][A-Za-z’' ]{3,}/g) || []).map(x => x.trim()))].filter(x => !/^(English|Facebook|Nasdaq|REITs?|Thailand|Target Date|S&P)$/.test(x) && x.length > 3)); if (l.length) g.fail(`${w}: English left in the Thai page: ${l.slice(0, 5).join(' | ')}`); };
    // an English phone starts in English; the choice comes before the first question
    if (await g.evaluate(() => document.documentElement.lang) !== 'en-GB') g.fail('an English phone should start in English');
    await g.click('.langs [data-lang=th]'); await g.waitForTimeout(700); if (await g.evaluate(() => document.documentElement.lang) !== 'th' || !/เงินเราพอไหม/.test(await g.text('#qH'))) g.fail('picking Thai did nothing');
    await g.clean('welcome in Thai'); await eng('welcome');
    // changing language halfway keeps the question and what's typed; Thai number keys work
    await next(g); await g.fill('#qIn', '๓๐'); if (await g.inputValue('#qIn') !== '30') g.fail('Thai digits were not understood');
    await g.click('#setup .langbtn'); await g.waitForTimeout(700); if (!/How old/.test(await g.text('#qH')) || await g.inputValue('#qIn') !== '30') g.fail('the question or the typed age was lost'); await g.click('#setup .langbtn'); await g.waitForTimeout(700); await g.click('#qBack');
    await setup(g, { add: '800' }); await g.clean('plan in Thai'); await eng('plan'); const c = pctOf(await g.text('.chance'));
    for (const [tab, w] of [['#tabDet', 'details'], ['#tabQ', 'quests']]) { await g.click(tab); await g.evaluate(() => document.querySelectorAll('details').forEach(d => { d.open = true; })); await g.waitForTimeout(500); await g.clean(w + ' in Thai'); await eng(w); }
    // the button at the top: same plan, same page, same answer
    await g.click('#strip .langbtn'); await g.waitForTimeout(1200); if (await g.locator('#pageQ').isHidden()) g.fail('changing language left the page'); await g.click('#tabPlan'); if (pctOf(await g.text('.chance')) !== c) g.fail('the chance changed with the language');
    await g.click('#jBtn'); if (!/My plan/.test(await g.text('#sheetIn'))) g.fail('the plan’s own name stayed in Thai'); await g.click('#sheetX');
    await g.click('#strip .langbtn'); await g.waitForTimeout(1200);
    await g.click('#carryOn'); await g.fill('#sIncome', '5,000'); await g.fill('#sCash', '20,000'); await g.waitForTimeout(100); await g.click('#setGo'); await chips(g, LIFE); await g.click('#setup .langbtn'); await g.waitForTimeout(1000); if (!/Page 2/.test(await g.text('#setup'))) g.fail('changing language left the second set'); await g.click('#setup .langbtn'); await g.waitForTimeout(1000);
    await g.click('#setGo'); await chips(g, INS); await g.click('#setGo'); await g.clean('reveal in Thai'); await eng('reveal'); await g.click('#rvQ'); await g.waitForTimeout(1500); await g.clean('all quests in Thai'); await eng('all quests');
  },
  async 'one test, start to answer'() {
    const g = await open('one test, start to answer'); if (!/11 short pages/.test(await g.text('#setup'))) g.fail('the first page should say how long it is'); await setup(g, { all: true });
    if (!/9 of 11/.test(await g.text('.prog'))) g.fail('the pages should count on: ' + await g.text('.prog')); if (await g.locator('#sSpend').isVisible()) g.fail('spending was asked twice');
    await g.fill('#sIncome', '5,000'); await g.fill('#sCash', '20,000');
    // back to the eighth question and on again keeps both
    await g.click('#setB'); if (!/8 of 11/.test(await g.text('.prog'))) g.fail('back doesn’t go to question 8'); await next(g); if (await g.inputValue('#sIncome') !== '5,000' || await g.inputValue('#sCash') !== '20,000') g.fail('going back lost the pay or cash');
    await g.click('#setGo'); await g.reload(); await g.waitForTimeout(600); if (!/10 of 11/.test(await g.text('.prog'))) g.fail('closing the page halfway lost the place');
    await chips(g, LIFE); await g.click('#setGo'); await chips(g, INS); await g.click('#setGo'); await g.until(() => document.getElementById('rvP')); await g.clean('who am I');
    if (await g.locator('.jrow').count()) g.fail('unexpected list'); await g.click('#rvP'); await g.until(() => document.querySelector('.chance')); if (await g.locator('#carryOn').count()) g.fail('there’s still something left to answer'); await g.reload(); await g.waitForTimeout(500); if (await g.locator('#setup').isVisible()) g.fail('someone who finished was asked again');
    if (await g.evaluate(() => JSON.parse(localStorage['paying-in-journeys-v1']).list.length) !== 1) g.fail('one test should make one plan');
    await g.click('#tabQ'); await g.waitForTimeout(600); if (/quest|mission/i.test(await g.text('#pageQ'))) g.fail('“quest” is still on the page');
  },
  async 'a Thai phone'() {
    const g = await open('a Thai phone', '', () => Object.defineProperty(navigator, 'language', { get: () => 'th-TH' })), lang = () => g.evaluate(() => document.documentElement.lang);
    if (await lang() !== 'th') g.fail('a Thai phone should start in Thai'); await g.click('#skinPick [data-skin=dino]'); await g.waitForTimeout(800); if (await lang() !== 'th') g.fail('picking a theme changed the language');
    // someone who used the page before it had Thai keeps English
    await g.evaluate(() => localStorage.removeItem('paying-in-lang-v1')); await g.reload(); await g.waitForTimeout(500); if (await lang() !== 'en-GB') g.fail('people from before Thai should stay in English');
  },
  async 'every Thai page and theme'() {
    const g = await open('every Thai page and theme', '?lang=th'); await setup(g, { add: '2600' }); await g.waitForTimeout(900);
    for (const k of ['pEnough', 'pStop', 'pAges', 'pLife', 'compare', 'pKeep', 'pPlans', 'pLeast', 'pMethod']) { await g.click('[data-pane=closer]'); await g.click(`#sheetIn [data-pane=${k}]`); await g.waitForTimeout(k === 'compare' ? 1800 : 500); await g.clean(k); await g.click('#sheetX'); }
    for (const s of ['fantasy', 'dino', 'queenbee', 'space', 'wildlife']) { await g.evaluate(k => { const x = JSON.parse(localStorage['paying-in-stop-v4']); x.ui.skin = k; localStorage['paying-in-stop-v4'] = JSON.stringify(x); }, s); await g.reload(); await g.waitForTimeout(600); await g.click('#tabQ'); await g.waitForTimeout(300); await g.clean(s + ' in Thai'); }
  },
  async 'weak plan'() {
    const g = await open('weak plan'); await setup(g, { age: '45', now: '1500', later: 'same', saved: '3000', place: 'mix', add: '200' });
    if (!/So far your money covers/.test(await g.text('#answer'))) g.fail('a weak plan should start with what’s covered'); if (!/under 0.1%/.test(await g.text('#answer'))) g.fail('the real chance has to stay visible');
    await g.until(() => document.querySelector('[data-way]')); await g.clean('weak plan'); await g.click('[data-way="0"]'); await g.waitForTimeout(300);
    if (!/→/.test(await g.text('#tryBar'))) g.fail('trying a step showed nothing'); await g.click('[data-back]'); await g.click('#tabQ'); await g.waitForTimeout(300); if (!/Things you can do now/.test(await g.text('#smallQuests'))) g.fail('no small things to do');
  },
  async 'every page, one answer'() {
    const g = await open('every page, one answer'); await setup(g, { add: '2600' }); await g.waitForTimeout(900); const c = await g.text('.chance');
    for (const k of ['pEnough', 'pStop', 'pAges', 'pLife', 'compare', 'pKeep', 'pPlans', 'pLeast', 'pMethod']) {
      await g.click('[data-pane=closer]'); await g.click(`#sheetIn [data-pane=${k}]`); await g.waitForTimeout(k === 'compare' ? 1800 : 500); await g.clean(k);
      const t = await g.text('#sheetIn'); if (['pAges', 'pPlans', 'compare', 'pStop'].includes(k) && !t.includes(c)) g.fail(`${k} doesn’t show the same ${c}`);
      await g.click('#sheetX');
    }
    if (/100(\.0)?%/.test(await g.text('#answer'))) g.fail('100% is never shown');
    await g.click('[data-pane=pSure]'); await g.waitForTimeout(900); await g.clean('how sure'); await g.click('#sheetX');
    await g.click('#tabDet'); await g.evaluate(() => document.querySelectorAll('#pageDet details').forEach(d => { d.open = true; })); await g.clean('my details');
    await g.fill('#growth', '4'); await g.waitForTimeout(300); if (await g.inputValue('#place')) g.fail('typing a rate should make it your own');
    await g.fill('#spend', ''); await g.click('#tabPlan'); if (!/One more number/.test(await g.text('#answer'))) g.fail('no spending: there’s nothing to answer yet');
  },
  async 'several places'() {
    const g = await open('several places'); await setup(g); const one = pctOf(await g.text('.chance'));
    const fill = (i, k, v) => g.fill(`[data-sp="${i}"][data-k=${k}]`, v), pick = (i, k, v) => g.selectOption(`[data-sp="${i}"][data-k=${k}]`, v);
    await g.click('[data-ed=place]'); await g.click('#sheetIn [data-ed=split]'); await pick(1, 'p', 'world'); await fill(0, 'a', '4000'); await fill(0, 'm', '500'); await fill(1, 'a', '6000'); await fill(1, 'm', '1000'); await g.click('#spSave'); await g.waitForTimeout(500);
    if (Math.abs(pctOf(await g.text('.chance')) - one) > 0.05) g.fail('two halves of the same thing should give the same answer');
    await g.click('[data-back]'); await g.click('[data-ed=place]'); await g.click('#sheetIn [data-ed=split]'); await fill(0, 'a', '5000'); await fill(0, 'm', '1000'); await pick(1, 'p', 'btc'); await fill(1, 'a', '5000'); await fill(1, 'm', '500'); await pick(1, 'rk', 'unit'); await fill(1, 'rv', '1'); await fill(1, 'rp', '70000'); await pick(1, 'to', '0'); await g.clean('split');
    await g.click('#spSave'); await g.waitForTimeout(400); await g.click('[data-use]'); await g.waitForTimeout(400); if (!/2 places/.test(await g.text('#tiles'))) g.fail('the split wasn’t kept');
    await g.click('[data-pane=pSure]'); await g.until(() => /Bitcoin/.test((document.getElementById('spParts') || {}).innerText || '')); if (!/Adding stops at 1 unit/.test(await g.text('#spParts'))) g.fail('the stop rule isn’t explained'); await g.clean('each place'); await g.click('#sheetX');
    // most of what's added goes into Bitcoin: the warning has to show even if today's pot is elsewhere
    await g.click('[data-ed=place]'); await g.click('#sheetIn [data-ed=split]'); await pick(0, 'p', 'bank'); await fill(0, 'a', '20000'); await fill(0, 'm', '0'); await fill(1, 'a', '0'); await fill(1, 'm', '1500'); await pick(1, 'rk', ''); await g.click('#spSave'); await g.waitForTimeout(400);
    if (!/fallen by more than half in a single year/.test(await g.text('#answer'))) g.fail('no Bitcoin warning'); await g.click('[data-use]'); await g.waitForTimeout(400);
    // a partner's savings are spread like what's held now, not like the monthly amounts
    await g.click('#tabDet'); await g.evaluate(() => { const s = document.getElementById('two'); s.checked = true; for (const [k, v] of Object.entries({ pAge: '30', pRetire: '60', pStart: '20,000', pMonthly: '0' })) document.getElementById(k).value = v; s.dispatchEvent(new Event('input', { bubbles: true })); }); await g.click('#tabPlan'); await g.waitForTimeout(400); await g.click('[data-pane=pSure]'); await g.until(() => /Left in the bank/.test((document.getElementById('spParts') || {}).innerText || ''));
    const bank = parseInt((await g.text('#spParts .ptr')).match(/Middle\s*([\d,]+)/)[1].replace(/,/g, ''), 10); if (!(bank > 50000 && bank < 58000)) g.fail('40,000 in the bank should be about 54,000 by 60, got ' + bank);
  },
  async 'numbers from the old version'() {
    const g = await open('numbers from the old version', '', () => { if (!localStorage['paying-in-stop-v4']) localStorage['paying-in-stop-v4'] = JSON.stringify({ raw: { start: '25,000', monthly: '900', age: '35', retire: '62', spend: '1,200', growth: '7', growth2: '5', infl: '3', vol1: '15', vol2: '10', fall: '30', s1: '25', nInc: 1, in1Amt: '300', in1From: '67' }, ui: { tab: 'sum', live: 90, liveSet: true, lang: 'th' } }); });
    if (await g.locator('#setup').isVisible()) g.fail('old numbers should skip the questions'); if (!/25,000/.test(await g.text('#tiles')) || !/My own %/.test(await g.text('#tiles'))) g.fail('old numbers were changed'); if (!/300 a month from 67/.test(await g.text('#added'))) g.fail('the pension is missing');
    await g.click('[data-ed=start]'); await g.fill('#stIn', '26,000'); await g.click('#stSave'); await g.waitForTimeout(300); if (!/1,000 more than last time/.test(await g.text('#done'))) g.fail('no word on the new savings'); await g.click('#undoBtn'); await g.waitForTimeout(200); if (await g.inputValue('#start') !== '25,000') g.fail('undo didn’t undo');
    // a cost the money can't cover counts as running out, on both kinds of sums
    await g.evaluate(() => { const s = document.getElementById('on1Amt'); s.value = '9,000,000'; document.getElementById('on1Age').value = '45'; s.dispatchEvent(new Event('input', { bubbles: true })); }); await g.waitForTimeout(400); if (!/under 0.1%/.test(await g.text('#answer'))) g.fail('a cost that can’t be paid was forgiven');
  },
  async 'retired, no pay'() {
    const g = await open('retired, no pay'); await next(g); await g.fill('#qIn', '70'); await next(g); await g.click('[data-ch=stopped]'); await g.waitForTimeout(60); await g.fill('#qIn', '28000'); await next(g); await g.click('[data-ch=same]'); await next(g); await g.fill('#qIn', '2200000'); await next(g); await g.click('.setup [data-pl=mix]'); await next(g);
    if (!/other money/.test(await g.text('#qH'))) g.fail('someone who has stopped was asked what they add'); await g.click('[data-ch=yes]'); await g.fill('#qAmt', '9000'); await g.fill('#qAge', '65'); await next(g); if (!(await g.text('#qErr'))) g.fail('a pension went in without saying whether it rises'); await g.click('[data-ch=upYes]'); await g.waitForTimeout(60); if (await g.inputValue('#qAmt') !== '9,000') g.fail('the pension amount was lost'); await next(g); await planOnly(g); await g.waitForTimeout(700); await g.clean('retired plan');
    if (!/Stopped/.test(await g.text('#tiles'))) g.fail('the plan doesn’t say they’ve stopped'); if (/Stop work at|more a month/.test(await g.text('#pagePlan'))) g.fail('a retired person was told to work longer or add more');
    await g.click('#carryOn'); await g.fill('#sIncome', '0'); await g.fill('#sCash', '300,000'); await g.waitForTimeout(100); await g.click('#setGo'); if (await g.locator('.chips[data-for=sJob]').isVisible()) g.fail('someone who has stopped was asked about their job'); { const { sJob, ...rest } = LIFE; await chips(g, { ...rest, sHouse: 'own' }); } await g.click('#setGo'); { const { sIncomeIns, ...rest } = INS; await chips(g, { ...rest, sHomeIns: 'yes' }); } await g.click('#setGo'); await g.waitForTimeout(200);
    if (!/Level \d+/.test(await g.text('#setup'))) g.fail('no pay should not stop anyone meeting their adventurer'); await g.click('#rvQ'); await g.waitForTimeout(900); await g.clean('retired quests'); if (/Invest [\d,]+ a month|In crisis/.test(await g.text('#pageQ'))) g.fail('a retired person got a working person’s advice');
  },
  async 'debt before saving'() {
    const g = await open('debt before saving'); await setup(g, { age: '37', now: '20000', later: 'same', saved: '5000', place: 'btc', add: '1000' }); await g.click('#carryOn'); await g.fill('#sIncome', '34,000'); await g.fill('#sCash', '500'); await g.click('#setIn .more summary'); await g.fill('#sDebtPay', '9,000'); await g.fill('#sDebt', '480,000'); await g.fill('#sRate', '25'); await g.waitForTimeout(150); await g.click('#setX'); await g.waitForTimeout(700);
    const w = await g.text('#ways'); if (!/First, clear the 25% debt/.test(w) || !/growing|debt adviser/.test(w)) g.fail('dear, growing debt should come first'); if (/Add [\d,]+ more a month/.test(w) || (/Earn [\d,]+ more/.test(w) && !/Put it on your expensive debt first|Use it for the month first/.test(w))) g.fail('told to add more while in dear debt'); await g.click('#tabQ'); await g.waitForTimeout(900); const q = await g.text('#pageQ'); if (/Keep adding/.test(q) || /Invest [\d,]+ a month instead/.test(q)) g.fail('quests put saving before dear debt');
    await g.click('#tabPlan'); await g.click('[data-pane=compare]'); await g.waitForTimeout(1500); await g.until(() => document.querySelector('.sides')); const bs = await g.text('.sides'); if (!/Why it’s tempting/.test(bs) || !/What it usually does/.test(bs) || !/What helps more surely/.test(bs)) g.fail('Bitcoin needs both sides: ' + bs); await g.clean('both sides'); if (/% to 100/.test(await g.text('#cmBox'))) g.fail('on a weak plan tiny chances make the wildest place look best');
  },
  async 'hoped-for growth and long amounts'() {
    const g = await open('hoped-for growth and long amounts'); await setup(g, { now: '115000', later: 'same', saved: '2500000', add: '110000' }); await g.click('[data-ed=spend]'); await g.fill('#edNum', '105000'); await g.waitForTimeout(300); await g.click('#sheetX');
    if (await g.evaluate(() => [...document.querySelectorAll('.tile b')].some(e => e.scrollWidth > e.clientWidth + 1))) g.fail('a long amount is cut off'); if (!/was 115,000/.test(await g.text('#tiles'))) g.fail('the old amount is missing'); await g.click('[data-back]');
    await g.click('#tabDet'); await g.evaluate(() => { for (const [k, v] of Object.entries({ growth: '20', pay: '300,000', sCash: '100,000', sDebtPay: '6,000', sDebt: '100,000', sRate: '15' })) document.getElementById(k).value = v; document.getElementById('growth').dispatchEvent(new Event('input', { bubbles: true })); }); await g.waitForTimeout(400); await g.click('#tabQ'); await g.waitForTimeout(600);
    if (!/isn’t certain, but this cost is/.test(await g.evaluate(() => document.getElementById('atExp').textContent))) g.fail('hoping for 20% growth hid a 15% debt');
  },
  async 'earning more'() {
    const g = await open('earning more'); await setup(g, { age: '35', now: '14000', later: 'same', saved: '20000', place: 'world', add: '1000' }); await g.click('#carryOn'); await g.fill('#sIncome', '16,000'); await g.fill('#sCash', '10,000'); await g.waitForTimeout(100); await g.click('#setX'); await g.until(() => document.querySelector('[data-pane=earn]'));
    if (!/^Earn 1,600 more a month/.test(await g.text('#ways .go2'))) g.fail('earning more should lead: ' + await g.text('#ways .go2')); if (!/only about 16 in 100/.test(await g.text('#answer'))) g.fail('no word that being behind is common');
    await g.click('.ages summary'); if (!/Never/i.test(await g.text('.ages .path'))) g.fail('the chance at each age is missing'); await g.clean('weak plan'); await g.click('#ways [data-pane=earn]'); await g.until(() => document.querySelectorAll('#erBox [data-earn]').length === 3); await g.clean('earning more');
    const yrs = await g.evaluate(() => [...document.querySelectorAll('#erBox small')].map(e => /(\d+)( and a half)? years/.exec(e.textContent)).map(m => m ? +m[1] + (m[2] ? 0.5 : 0) : 101)); if (!(yrs[0] <= yrs[1] && yrs[1] < yrs[2])) g.fail('more pay should last longer: ' + yrs);
    if (/and beyond/.test(await g.text('#erBox')) || !/For a 75% chance to last to/.test(await g.text('#erBox'))) g.fail('earning more should say how likely 100 is');
    await g.click('[data-earn="2"]'); await g.waitForTimeout(700); if (await g.inputValue('#pay') !== '16,000') g.fail('trying a rise changed the plan'); await g.click('[data-use]'); await g.waitForTimeout(400);
    if (await g.inputValue('#pay') !== '24,000' || await g.inputValue('#monthly') !== '9,000') g.fail('the rise should raise pay and saving together'); if (/month running short/.test(await g.text('#ways').catch(() => ''))) g.fail('a rise must not unbalance the month');
  },
  async 'land, loans, a will and leaving money'() {
    const g = await open('land, loans, a will and leaving money'); await setup(g, { age: '45', now: '20000', later: 'same', saved: '100000', place: 'mix', add: '1000' }); await g.click('#addBtn'); await g.click('[data-pane=land]'); await g.clean('land'); await g.click('#sheetIn [data-fold=fOne]'); if (!(await g.evaluate(() => document.getElementById('fOne').open))) g.fail('land doesn’t lead to where it’s added');
    await g.evaluate(() => { for (const [k, v] of Object.entries({ pay: '40,000', sHouse: 'mortgage', sHomePay: '9,000', sCar: 'loan', sCarPay: '6,000', sDebtPay: '10,000', sDeps: 'yes', sWill: 'no', legacy: '500,000' })) document.getElementById(k).value = v; document.getElementById('pay').dispatchEvent(new Event('input', { bubbles: true })); }); await g.waitForTimeout(700);
    if (!/add up to 15,000, more than the 10,000/.test(await g.evaluate(() => document.getElementById('debtNote').textContent))) g.fail('loans above the total were not pointed out');
    if (!(await g.evaluate(() => /Someone depends on you/.test(document.getElementById('atWill').textContent) && /Needs/i.test(document.getElementById('ptWill').textContent)))) g.fail('a missing will is still only Okay with someone depending on you');
    await g.click('#tabPlan'); await g.waitForTimeout(500); if (!/500,000 you want to leave behind isn’t covered/.test(await g.text('#answer'))) g.fail('nothing about money to leave behind');
    if (await g.evaluate(() => [...document.querySelectorAll('#ways button')].some(b => /^(Try|Add)$/.test(b.textContent) && !(b.getAttribute('aria-label') || '').includes(':')))) g.fail('Try buttons sound the same');
  },
  async 'short month, debt and Bitcoin'() {
    const g = await open('short month, debt and Bitcoin'); await setup(g, { age: '37', now: '20000', later: 'less', saved: '0', place: 'btc', add: '1000' }); await g.click('#carryOn'); await g.fill('#sIncome', '28,000'); await g.fill('#sCash', '500'); await g.click('#setIn .more summary'); await g.fill('#sDebtPay', '12,000'); await g.fill('#sDebt', '480,000'); await g.fill('#sRate', '25'); await g.waitForTimeout(150); await g.click('#setX'); await g.until(() => document.querySelector('#ways [data-pane=earn]'));
    const w = await g.text('#ways'); if (!/5,000 short each month\. You could pause the 1,000 you save for now\. Then you’d be 4,000 short/.test(w)) g.fail('doesn’t say saving can pause: ' + w.slice(0, 200)); if (/16 in 100/.test(await g.text('#answer'))) g.fail('a survey is no help to someone in debt');
    if (await g.evaluate(() => /to be on track|rule of thumb/.test(document.getElementById('atFit').textContent + document.getElementById('atRate').textContent))) g.fail('a target for later while the month runs short'); await g.click('.flag [data-pane=compare]'); await g.until(() => document.querySelector('.sides')); if (!/a few futures go very well/.test(await g.text('.sides')) || /Nothing else here/.test(await g.text('.sides'))) g.fail('a weak plan isn’t told why Bitcoin’s chance looks higher'); if (!/debt at 25%/.test(await g.text('.sides'))) g.fail('Bitcoin isn’t weighed against the debt');
  },
  async 'no plan to stop working'() {
    const g = await open('no plan to stop working'), begin = async () => { await next(g); await g.fill('#qIn', '45'); await next(g); await g.click('[data-ch=never]'); await g.waitForTimeout(60); if (!/no longer be able to work/.test(await g.text('#qH'))) g.fail('not asked when they may have to stop'); await next(g); if (!(await g.text('#qErr'))) g.fail('went on without that age'); await g.fill('#qIn', '72'); await next(g); await g.fill('#qIn', '40000'); await next(g); await g.click('[data-ch=same]'); await next(g); };
    const quiz = async () => { if (!(await g.locator('#sIncome').isVisible())) await g.click('#carryOn'); await g.fill('#sIncome', '150,000'); await g.fill('#sCash', '600,000'); await g.waitForTimeout(100); await g.click('#setGo'); await chips(g, LIFE); await g.click('#setGo'); await chips(g, INS); await g.click('#setGo'); await g.until(() => document.getElementById('rvP')); return +/Level (\d+)/.exec(await g.text('#setup'))[1]; };
    await begin(); await g.fill('#qIn', '9000000'); await next(g); await g.click('.setup [data-pl=world]'); await next(g); await g.fill('#qIn', '50000'); await next(g); await g.click('[data-ch=no]'); await next(g); await planOnly(g); await g.until(() => document.querySelector('.ansh'));
    if (!/will (very likely|probably) last to 100/.test(await g.text('.ansh')) || !/I may stop at\s+72/.test(await g.text('#tiles'))) g.fail('the plan isn’t tested from 72'); await g.clean('plan'); const lv = await quiz(); if (lv < 20) g.fail('someone with plenty who loves working got level ' + lv); await g.click('#rvQ'); await g.waitForTimeout(700); await g.clean('quests'); if (!/keep earning past that age/.test(await g.text('#pageQ'))) g.fail('nothing about earning for longer');
    await g.click('#tabPlan'); await g.click('[data-ed=retire]'); await g.fill('#edNum', '75'); await g.waitForTimeout(400); await g.click('#edUse'); await g.waitForTimeout(400); if (await g.inputValue('#lastWork') !== '75') g.fail('changing the age didn’t stick');
    // plans saved before the question existed are asked for the age, not marked down
    await g.evaluate(() => { const l = document.getElementById('lastWork'); l.value = ''; l.dispatchEvent(new Event('input', { bubbles: true })); }); await g.waitForTimeout(400); if (!/At what age might you/.test(await g.text('#answer'))) g.fail('an older plan isn’t asked for the age'); if (/Level 0/.test(await g.evaluate(() => document.getElementById('rpgLvl').textContent))) g.fail('level 0 for a missing age');
    // level 0 is only for nothing saved at all
    await g.click('#jBtn'); await g.click('#jNew'); await begin(); await g.fill('#qIn', '0'); await next(g); await g.click('[data-ch=unsure]'); await next(g); await g.fill('#qIn', '0'); await next(g); await g.click('[data-ch=no]'); await next(g); await g.until(() => document.querySelector('.ansh')); const l0 = await quiz(); if (l0 !== 0) g.fail('nothing saved and no plan to stop should be level 0, got ' + l0);
  },
  async 'doing better never lowers a level'() {
    const g = await open('doing better never lowers a level'); await setup(g); const full = { ...LIFE, ...INS, sJob: 'steady' }, level = o => g.evaluate(o => { for (const [k, v] of Object.entries(o)) { const e = document.getElementById(k); if (e.type === 'checkbox') e.checked = !!v; else e.value = String(v); } document.getElementById('monthly').dispatchEvent(new Event('input', { bubbles: true })); return +(/\d+/.exec(document.getElementById('rpgLvl').textContent) || [-1])[0]; }, o);
    const people = [{ age: 55, retire: 79, start: 49000, monthly: 500, spend: 1800, sSpend: 1800, pay: 3000, sCash: 3200 }, { age: 45, retire: 69, start: 0, monthly: 1400, spend: 2790, sSpend: 3100, pay: 4600, sCash: 14300 }, { age: 62, retire: 75, start: 0, monthly: 1500, spend: 3600, sSpend: 4000, pay: 5500, sCash: 21800 }, { age: 62, retire: 63, start: 26100, monthly: 900, spend: 2520, sSpend: 2800, pay: 2900, sCash: 7600, sDebt: 1700, sDebtPay: 400, sRate: 3 }];
    for (const p of people) { const base = await level({ ...full, sDebt: '', sDebtPay: '', sRate: '', ...p }); if (base < 1) g.fail('no level for ' + JSON.stringify(p)); for (const [k, d] of Object.entries({ 'a year more work': { retire: p.retire + 1 }, 'five years more work': { retire: p.retire + 5 }, 'more savings': { start: p.start * 1.3 + 5000 }, 'more pay': { pay: p.pay + 1000 }, 'more cash': { sCash: p.sCash + 5000 } })) { const x = await level({ ...p, ...d }); if (x < base) g.fail(`${k} took level ${base} to ${x}: ${JSON.stringify(p)}`); } await level(p); }
  },
  async 'fees and tax'() {
    const g = await open('fees and tax'); await setup(g); const set = (k, v) => g.evaluate(([k, v]) => { const e = document.getElementById(k); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }, [k, v]), ch = async () => pctOf(await g.text('.chance'));
    const a = await g.text('#answer'), typical = await ch(); if (!/fund fee of 0\.06% a year is already taken off/.test(a) || !/Tax isn’t counted/.test(a)) g.fail('no word on the fee and tax'); if (await g.getAttribute('#fees', 'placeholder') !== '0.06') g.fail('the typical fee isn’t shown where it can be changed');
    await set('fees', '0'); const none = await ch(); await set('fees', '1'); const one = await ch(); if (!(none > typical && typical > one + 3)) g.fail(`fees 0, typical, 1%: ${none}, ${typical}, ${one}`); if (!/Your fee of 1% a year/.test(await g.text('#answer'))) g.fail('their own fee isn’t shown');
    await set('fees', ''); await set('tax', '10'); if (!/Your tax of 10%/.test(await g.text('#answer')) || !(await ch() < typical)) g.fail('tax isn’t counted'); await set('tax', '');
    await g.click('[data-ed=place]'); await g.click('#sheetIn [data-pl=gold]'); await g.waitForTimeout(500); if (/fund fee/.test(await g.text('#answer'))) g.fail('gold has no fund fee');
  },
  async 'the savings graph'() {
    const g = await open('the savings graph'); await setup(g, { saved: '30000', add: '1200' }); await g.until(() => document.querySelector('#ansLinks [data-pane=pEnough]'));
    if (await g.locator('#links [data-pane=pEnough], #links [data-pane=pStop]').count()) g.fail('the two sections should sit with the graph'); await g.clean('graph');
    const y = await g.evaluate(() => document.querySelector('.gl').getAttribute('d').match(/[\d.]+/g).map(Number)); if (y.length !== 142 || y.some(v => !(v >= 0 && v <= 100))) g.fail('the line should have a point for every age to 100, got ' + y.length / 2);
    const out = await g.evaluate(() => { const c = document.getElementById('answer').getBoundingClientRect(); return [...document.querySelectorAll('.gm span, .gax span, .path > div')].filter(e => { const b = e.getBoundingClientRect(); return b.left < c.left || b.right > c.right; }).map(e => e.textContent); }); if (out.length) g.fail('graph labels run off the side: ' + out);
    await g.click('#grPlot', { position: { x: 200, y: 100 } }); const at = await g.text('#grTxt'); if (!/^At \d+, the middle is about .* Half of the futures are between .* and /.test(at)) g.fail('tapping the graph says ' + at); await g.focus('#grPlot'); await g.keyboard.press('ArrowRight'); if (await g.text('#grTxt') === at) g.fail('the arrow keys don’t move along the graph');
    // tapping an age changes the sentence, the exact chance and the mark on the graph, and they agree with each other
    let was = 101; for (const a of [70, 80, 90, 100]) { await g.click(`[data-say="${a}"]`); const h = await g.text('.ansh'), c = pctOf(await g.text('.chance')), s = await g.text('#ansSay p'); if (!h.includes(` ${a}.`) || !(await g.text('#ansEx')).includes(`lasting to ${a}`) || !(await g.text('#grTxt')).startsWith(`At ${a},`) || await g.locator('[data-say][aria-pressed="true"]').innerText() !== String(a)) g.fail(`tapping ${a} says ${h}`);
      if (c > was) g.fail(`lasting to ${a} is more likely than to the age before`); was = c; if ((c >= 90) !== /very likely/.test(h) || (c >= 75 && c < 90) !== /will probably/.test(h)) g.fail(`${c}% is called: ${h}`); const n = /(about|almost|more than) (\d+) out of (\d+)/.exec(s), v = n ? n[2] / n[3] * 100 : 0; if (n ? (n[1] === 'about' ? Math.abs(v - c) > 2.1 : n[1] === 'almost' ? c >= v : c < v - 0.1) : c < 95) g.fail(`${c}% is described as: ${s}`); }
    // drawing the plan again keeps the age picked
    await g.click('[data-say="90"]'); await g.evaluate(() => document.getElementById('monthly').dispatchEvent(new Event('input', { bubbles: true }))); await g.waitForTimeout(900); if (await g.locator('#grCur').isHidden() || !/ 90\.$/.test(await g.text('.ansh'))) g.fail('drawing the plan again lost the age picked');
    await g.clean('the last age'); await g.click('.ages summary'); if (!/Never/i.test(await g.text('.ages .path'))) g.fail('the chance at each age is missing');
    const sh = await g.evaluate(() => { const b = [...document.querySelectorAll('.gb')], z = document.querySelector('.gone path').getAttribute('d').match(/[\d.]+/g).map(Number); return { n: b.length, bad: b.some(e => /NaN|Infinity/.test(e.getAttribute('d'))), z: z.filter((_, i) => i % 2) }; }); if (sh.n !== 10 || sh.bad || sh.z.slice(1, -1).some((v, i, a) => i && v < a[i - 1] - 0.02)) g.fail('the shading is wrong: ' + JSON.stringify(sh));
    await g.click('#ansLinks [data-pane=pEnough]'); await g.until(() => !document.getElementById('sheet').hidden);
  },
  async 'how sure, with its ages'() {
    const g = await open('how sure, with its ages'); await setup(g, { saved: '60000', add: '1500' }); await g.click('[data-pane=pSure]'); await g.until(() => /left at 100/.test(document.getElementById('mcP90').textContent));
    if (!/in today’s prices/.test(await g.text('#mcP90'))) g.fail('a far-off amount needs today’s value'); if (!(await g.evaluate(() => document.getElementById('mcFigNote').getBoundingClientRect().bottom <= document.getElementById('mcP10').getBoundingClientRect().top))) g.fail('the explanation should come before the numbers'); await g.clean('how sure');
  },
  async 'what someone typed stays typed'() {
    const g = await open('what someone typed stays typed'); await setup(g); await g.evaluate(() => { for (const [k, v] of Object.entries({ infl: '3.5', growth2: '5' })) { const e = document.getElementById(k); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); } }); await g.waitForTimeout(300);
    if (!/grows 8\.00% a year/.test(await g.text('#answer'))) g.fail('growth should show two decimals'); await g.evaluate(() => { const e = document.getElementById('growth'); e.value = '7.25'; e.dispatchEvent(new Event('input', { bubbles: true })); }); await g.waitForTimeout(300); if (!/7\.25%/.test(await g.text('#answer'))) g.fail('a typed 7.25% isn’t shown as typed');
    for (let i = 0; i < 2; i++) { await g.reload(); await g.waitForTimeout(500); } if (await g.inputValue('#infl') !== '3.5' || await g.inputValue('#growth2') !== '5') g.fail('typed rates changed after opening the page again');
    // a partner whose money grows differently: the suggested amount gives the chance it was asked for
    await g.evaluate(() => { for (const [k, v] of Object.entries({ start: '20,000', monthly: '300', spend: '1,300', pAge: '30', pRetire: '60', pStart: '100,000', pMonthly: '0', pGrowth: '1', pGrowth2: '1', pVol1: '1', pVol2: '1' })) document.getElementById(k).value = v; document.getElementById('two').checked = true; document.getElementById('pSame').checked = false; document.getElementById('monthly').dispatchEvent(new Event('input', { bubbles: true })); }); await g.waitForTimeout(700);
    await g.click('[data-ed=X]'); await g.click('[data-tg="0.8"]'); await g.waitForTimeout(900); await g.click('#edUse'); await g.waitForTimeout(700); const c = pctOf(await g.text('.chance')); if (!(c >= 79.5 && c < 82)) g.fail('with a partner, 80% gave ' + c);
    // a fixed pension already being paid is today's amount, whenever it began
    const seen = []; for (const from of ['65', '75']) { await g.evaluate(f => { const k = 'paying-in-stop-v4', s = JSON.parse(localStorage.getItem(k)); Object.assign(s.raw, { two: false, age: '75', stopped: true, start: '150,000', spend: '2,000', nInc: 1, in1Amt: '1,400', in1From: f, in1Ix: 'fixed', in1Who: 'you' }); localStorage.setItem(k, JSON.stringify(s)); }, from); await g.reload(); await g.waitForTimeout(500); seen.push(await g.evaluate(() => document.getElementById('answer').innerText)); } if (seen[0] !== seen[1]) g.fail('a pension that began earlier is counted smaller');
    // already stopped: where the money is matters
    const at = async p => { await g.evaluate(([p, x]) => { const k = 'paying-in-stop-v4', s = JSON.parse(localStorage.getItem(k)); Object.assign(s.raw, { place: p, growth: x[0], growth2: '7', vol1: x[1], vol2: '11' }); localStorage.setItem(k, JSON.stringify(s)); }, [p, { btc: ['8', '70'], world: ['8', '17'] }[p]]); await g.reload(); await g.waitForTimeout(500); return g.evaluate(() => document.getElementById('answer').innerText); }; if (await at('btc') === await at('world')) g.fail('for someone who has stopped, Bitcoin and world shares give the same answer');
  },
  async 'commas while typing'() {
    const g = await open('commas while typing'), type = async (sel, keys, want) => { await g.click(sel); await g.fill(sel, ''); await g.locator(sel).pressSequentially(keys); const v = await g.inputValue(sel); if (v !== want) g.fail(`typing ${keys} in ${sel} shows ${v}, not ${want}`); };
    await next(g); await type('#qIn', '30', '30'); await next(g); await type('#qIn', '60', '60'); await next(g); await type('#qIn', '45000', '45,000'); await next(g); await g.click('[data-ch=own]'); await type('#qIn', '30000', '30,000'); await next(g);
    await type('#qIn', '0', '0'); await type('#qIn', '0500', '500'); await type('#qIn', '5555555', '5,555,555');
    // the cursor stays by the same digit, and deleting next to a comma takes a digit away
    const at = i => g.evaluate(i => document.getElementById('qIn').setSelectionRange(i, i), i), see = async (keys, want, pos) => { for (const k of keys) await g.keyboard.press(k); const [v, p] = await g.evaluate(() => { const e = document.getElementById('qIn'); return [e.value, e.selectionStart]; }); if (v !== want || p !== pos) g.fail(`${keys} gave ${v} at ${p}, not ${want} at ${pos}`); };
    await type('#qIn', '1234567', '1,234,567'); await at(5); await see(['9'], '12,349,567', 6); await see(['Backspace'], '1,234,567', 5); await at(6); await see(['Backspace'], '123,567', 3); await see(['Delete'], '12,367', 4); await see(['Home', 'Delete'], '2,367', 0); await type('#qIn', '2700000', '2,700,000'); await next(g);
    await g.click('.setup [data-pl=world]'); await next(g); await type('#qIn', '15500', '15,500'); if (!/186,000/.test(await g.text('#qYear'))) g.fail('the yearly amount is wrong while typing'); await next(g); await g.click('[data-ch=yes]'); await type('#qAmt', '10000', '10,000'); await g.click('[data-ch=no]'); await next(g);
    await type('#sIncome', '50000', '50,000'); await type('#sCash', '100000', '100,000'); await planOnly(g); await g.until(() => document.querySelector('.ansh'));
    if (await g.inputValue('#start') !== '2,700,000' || await g.inputValue('#monthly') !== '15,500') g.fail('the plan got a different amount from the one typed');
    await g.click('[data-ed=X]'); await type('#edNum', '1234567', '1,234,567'); await g.click('#sheetX'); await g.click('[data-ed=start]'); await type('#stIn', '7654321', '7,654,321'); await g.click('#sheetX');
    // every amount box in My details, and rates left alone
    await g.click('#tabDet'); await g.evaluate(() => { document.querySelectorAll('#pageDet details').forEach(d => { d.open = true; }); });
    const wrong = await g.evaluate(() => [...document.querySelectorAll('[data-money]')].filter(e => { const was = e.value; e.value = '1234567.5'; e.dispatchEvent(new InputEvent('input', { bubbles: true })); const bad = e.value !== '1,234,567.5'; e.value = was; return bad; }).map(e => e.id)); if (wrong.length) g.fail('no commas in ' + wrong);
    await g.evaluate(() => { const e = document.getElementById('growth'); e.value = '7.25'; e.dispatchEvent(new InputEvent('input', { bubbles: true })); }); if (await g.inputValue('#growth') !== '7.25') g.fail('a growth rate was changed');
  },
  async 'what if I stop'() {
    // a plan between 50% and 75%, a strong one and a weak one: both questions sit under the graph, and the slider answers with the same test
    const g = await open('what if I stop');
    await setup(g, { age: '32', now: '45000', later: 'same', saved: '2700000', add: '15500' }); await g.waitForTimeout(900);
    for (const X of ['15500', '60000', '500']) {
      await g.evaluate(v => { const m = document.getElementById('monthly'); m.value = v; m.dispatchEvent(new Event('input', { bubbles: true })); }, X); await g.waitForTimeout(1200);
      if (await g.locator('#ansLinks [data-pane=pStop]').count() !== 1 || await g.locator('#ansLinks [data-ed=retire]').count() !== 1) g.fail(`adding ${X}: the two “what if I stop” questions should always show`);
      await g.click('#ansLinks [data-pane=pStop]'); await g.until(() => document.querySelector('.stbig'));
      const pick = async a => { await g.evaluate(a => { const s = document.getElementById('stop'); s.value = a; s.dispatchEvent(new Event('input', { bubbles: true })); }, a); if (!(await g.text('#stopOut')).includes(String(a))) g.fail(`the slider doesn’t say ${a}`); const s = await g.text('.stbig'); return /under/.test(s) ? 0 : pctOf(s); };
      const got = []; for (const a of [32, 40, 50, 60]) got.push(await pick(a)); if (got.some((c, i) => !(c >= 0) || (i && c < got[i - 1]))) g.fail(`adding ${X}: stopping later should never hurt: ${got}`);
      await g.clean('stop adding'); await g.click('#sheetX'); if (X !== '500' && got[3] !== pctOf(await g.text('#ansEx .chance'))) g.fail(`carrying on to the end gives ${got[3]}, the plan says ${await g.text('#ansEx .chance')}`);
    }
    await g.click('#ansLinks [data-ed=retire]'); if (!/What if I stop work at this age/.test(await g.text('#sheet'))) g.fail('the question about work opens something else'); await g.click('#sheetX');
    await g.evaluate(() => { const m = document.getElementById('monthly'); m.value = '0'; m.dispatchEvent(new Event('input', { bubbles: true })); }); await g.waitForTimeout(900); if (await g.locator('#ansLinks [data-pane=pStop]').count()) g.fail('nothing is added, so there’s nothing to stop');
  },
  async 'the ages are steps'() {
    const g = await open('the ages are steps'); await setup(g, { age: '35', now: '20000', later: 'same', saved: '1500000', add: '1000' });
    await g.click('#tabQ'); await g.waitForTimeout(700); const f = await g.text('#scFuture'); if (!/Likely to last to 70/.test(f) || !/Next step: last to 80/.test(f)) g.fail('passing 70 isn’t shown as a step: ' + f); if (/not on track/i.test(await g.evaluate(() => document.body.textContent))) g.fail('a plan is called not on track');
    await g.evaluate(() => { document.getElementById('lvFuture').closest('details').open = true; }); await g.until(() => [...document.querySelectorAll('#lvFuture .lvhow')].length === 5 && [...document.querySelectorAll('#lvFuture .lvhow')].every(e => /To get here|One change/.test(e.textContent)));
    // what a step asks for really gets there
    const x = await g.evaluate(() => { const e = [...document.querySelectorAll('#lvFuture li')].find(l => /last to 80/.test(l.textContent)); return /add ([\d,]+) a month/.exec(e.textContent)[1]; });
    await g.fill('#monthly', x).catch(() => g.evaluate(v => { const m = document.getElementById('monthly'); m.value = v; m.dispatchEvent(new Event('input', { bubbles: true })); }, x)); await g.waitForTimeout(500); if (!/Likely to last to 80/.test(await g.text('#scFuture'))) g.fail(`adding ${x} should reach 80: ` + await g.text('#scFuture'));
  },
  async 'each place has its own growth'() {
    const g = await open('each place has its own growth'); await setup(g, { saved: '200000', add: '2000', place: 'btc' }); const set = x => g.evaluate(x => { document.getElementById('place').value = 'split'; document.getElementById('placeMix').value = JSON.stringify([{ p: 'world', a: 100000, m: 500 }, { p: 'btc', a: 100000, m: 1500, g: x, rule: { k: 'unit', v: 1, price: 150000 }, to: 0 }]); const m = document.getElementById('monthly'); m.dispatchEvent(new Event('input', { bubbles: true })); }, x);
    const seen = []; for (const x of [undefined, 12]) { await set(x); await g.waitForTimeout(1500); seen.push(await g.evaluate(() => document.getElementById('answer').innerText)); } if (seen[0] === seen[1]) g.fail('typing a growth for Bitcoin changed nothing');
    await g.evaluate(() => { const k = 'paying-in-stop-v4', s = JSON.parse(localStorage.getItem(k)); Object.assign(s.raw, { place: 'btc', placeMix: '', growth: '0' }); delete s.raw.gv; localStorage.setItem(k, JSON.stringify(s)); }); await g.reload(); await g.waitForTimeout(600); if (await g.inputValue('#growth') !== '6.00') g.fail('an older Bitcoin plan should move to 6%, got ' + await g.inputValue('#growth'));
    for (const [place, growth, g2, want, want2] of [['world', '6', '5', '8.00', '7.00'], ['', '6', '5', '6', '5'], ['world', '6', '3', '8.00', '3']]) { await g.evaluate(([place, growth, growth2]) => { const k = 'paying-in-stop-v4', s = JSON.parse(localStorage.getItem(k)); Object.assign(s.raw, { place, placeMix: '', growth, growth2 }); delete s.raw.gv; localStorage.setItem(k, JSON.stringify(s)); }, [place, growth, g2]); await g.reload(); await g.waitForTimeout(500); const got = [await g.inputValue('#growth'), await g.inputValue('#growth2')]; if (got[0] !== want || got[1] !== want2) g.fail(`saved ${place || 'own'} ${growth}/${g2} became ${got}`); }
    // a plan saved with Bitcoin at 8% or 7% moves to 6%, and nothing else in it changes
    await g.evaluate(() => { const k = 'paying-in-stop-v4', s = JSON.parse(localStorage.getItem(k)); Object.assign(s.raw, { gv: 2, place: 'btc', placeMix: '', growth: '8', growth2: '5', infl: '3.5' }); localStorage.setItem(k, JSON.stringify(s)); }); await g.reload(); await g.waitForTimeout(600); { const v = await Promise.all(['#growth', '#growth2', '#infl'].map(x => g.inputValue(x))); if (v.join() !== '6.00,5,3.5') g.fail('a Bitcoin plan saved at 8% became ' + v); }
    await set(6); await g.waitForTimeout(1200);
    await g.click('#tabDet'); if (await g.locator('#growth').isVisible()) g.fail('one growth rate shown for several places');
  },
  async 'very large text'() {
    const g = await open('very large text', '', () => document.addEventListener('DOMContentLoaded', () => { document.documentElement.style.fontSize = '175%'; document.body.style.fontSize = '1rem'; })); await g.setViewportSize({ width: 360, height: 740 });
    const fits = async w => { await g.clean(w); const x = await g.evaluate(() => [...document.querySelectorAll('button,b,h1,h2,p,small,span,label')].filter(e => e.checkVisibility() && e.innerText.trim() && !e.closest('svg,[aria-hidden=true],.sr,details:not([open]) > :not(summary)') && (e.getBoundingClientRect().right > innerWidth + 1 || (e.matches('button') && e.scrollWidth > e.clientWidth + 2))).map(e => e.innerText.slice(0, 30))); if (x.length) g.fail(`${w}: doesn’t fit: ${x.slice(0, 4).join(' / ')}`); };
    await fits('welcome'); if (!(await g.evaluate(() => document.documentElement.classList.contains('big')))) g.fail('the large-text layout didn’t switch on'); await setup(g, { saved: '1400000', add: '5000', now: '20000' }); await fits('plan'); await g.click('[data-ed=X]'); await fits('editor'); await g.click('#sheetX'); await g.click('[data-ed=place]'); await fits('places'); await g.click('#sheetX'); await g.click('#carryOn'); await fits('set 1'); await g.click('#setX'); await g.click('#tabQ'); await fits('quests'); await g.click('#tabDet'); await fits('details');
  },
  async 'God Emperor, theme and example'() {
    const g = await open('God Emperor, theme and example'); await g.click('#qEx'); await g.waitForTimeout(400); if (!/example/i.test(await g.text('#exBar'))) g.fail('example numbers need a label');
    if (await g.evaluate(() => (JSON.parse(localStorage['paying-in-stop-v4'] || '{}').raw || {}).sSpend === '1,900')) g.fail('the example was saved as theirs');
    await g.click('#exStart'); await g.click('#skinPick [data-skin=dino]'); await g.waitForTimeout(900); if (await g.evaluate(() => document.documentElement.dataset.skin) !== 'dino') g.fail('the theme didn’t change');
    await setup(g, { saved: '30000000', add: '5000' }); await g.click('#carryOn'); await g.fill('#sIncome', '30,000'); await g.fill('#sCash', '60,000'); await g.waitForTimeout(100); await g.click('#setGo'); await chips(g, { ...LIFE, sHouse: 'own' }); await g.click('#setGo'); await chips(g, { ...INS, sHomeIns: 'yes' }); await g.click('#setGo');
    if (!/Level 29/.test(await g.text('#setup'))) g.fail('expected level 29, got ' + await g.text('#setup')); await g.click('#rvP'); await g.waitForTimeout(300); if (!/99.9%/.test(await g.text('#answer'))) g.fail('the highest chance shown is 99.9%'); await g.clean('top level');
  },
  async 'investments from Money Tracking'() {
    const app = () => { const hs = [{ id: 'a', name: 'S&P 500 fund', value: 300000, monthly: 5000 }, { id: 'b', name: 'Growth plan', value: 100000, monthly: 0 }, { id: 'c', name: 'Bitcoin', value: 50000, monthly: 1000, kind: 'btc' }, { id: 'd', name: 'World fund', value: 40000, monthly: 0 }, { id: 'e', name: 'Sam’s fund', value: 9000, monthly: 0, by: 'Sam' }]; window.__hs = hs;
      Object.defineProperty(window, 'parent', { value: { mtCalcHost: { holdings: () => JSON.parse(localStorage.getItem('test-hs') || 'null') || hs } } }); try { localStorage.setItem('paying-in-lang-v1', 'th'); } catch (e) {} };
    const row = (i, k) => `#apBox [data-ap="${i}"][data-k=${k}]`, mix = g => g.evaluate(() => JSON.parse(document.getElementById('placeMix').value || '[]')), num = async (g, id) => +(await g.inputValue(id)).replace(/,/g, '');
    // someone new: straight from the question about savings
    let g = await open('investments, first test', '?look=cream&skin=dino', app);
    if (await g.evaluate(() => document.documentElement.lang) !== 'en-GB' || await g.evaluate(() => localStorage.getItem('paying-in-lang-v1')) !== 'th') g.fail('the app should be in English and leave the website’s language alone');
    if (await g.locator('.langbtn').count()) g.fail('a language button inside the app');
    await next(g); await g.fill('#qIn', '30'); await next(g); await g.fill('#qIn', '60'); await next(g); await g.fill('#qIn', '19000'); await next(g); await g.click('[data-ch=less]'); await next(g); await g.click('#setup [data-apopen]'); await g.clean('the list');
    if (await g.inputValue(row(0, 'p')) !== 'sp500' || await g.inputValue(row(2, 'p')) !== 'btc' || await g.inputValue(row(3, 'p')) !== 'world' || !/doesn’t say/.test(await g.text('#apBox .spart:nth-of-type(2)'))) g.fail('names were read wrongly'); if (await g.locator(row(4, 'on')).isChecked()) g.fail('someone else’s money was ticked');
    await g.click(row(3, 'on')); await g.click('#apGo'); if (await g.locator('#spBox .spart').count() !== 3 || !/450,000 now, 6,000/.test(await g.text('#spTot'))) g.fail('the first test didn’t get them: ' + await g.text('#spTot'));
    await next(g); await g.click('[data-ch=no]'); await next(g); await planOnly(g); await g.waitForTimeout(500);
    if (await num(g, '#start') !== 450000 || (await mix(g)).map(h => h.n).join() !== 'S&P 500 fund,Growth plan,Bitcoin') g.fail('the plan didn’t keep them apart');
    await g.click('#tabDet'); const st = await g.locator('#fSet summary').innerText(); if (!/Amounts, a copy/.test(st) || /Language|theme|colours/i.test(st)) g.fail('the settings heading names things the app doesn’t have: ' + st); await g.click('#fSet summary'); for (const id of ['langRow', 'skinRow', 'lookRow']) if (await g.locator('#' + id).isVisible()) g.fail(id + ' shows inside the app'); await g.click('#tabPlan');
    // the app's values move on: the button says so, and what was set here stays
    if (!/Change what/.test(await g.text('#apBtn'))) g.fail('nothing had changed yet');
    await g.click('[data-ed=place]'); await g.click('#sheetIn [data-ed=split]'); await g.selectOption('[data-sp="1"][data-k=p]', 'gold'); await g.selectOption('[data-sp="2"][data-k=rk]', 'age'); await g.fill('[data-sp="2"][data-k=rv]', '45'); await g.selectOption('[data-sp="2"][data-k=to]', '0'); await g.click('#spAdd'); await g.selectOption('[data-sp="3"][data-k=p]', 'bank'); await g.fill('[data-sp="3"][data-k=a]', '20000'); await g.click('#spSave'); await g.click('[data-use]');
    await g.evaluate(() => { __hs[0].value = 360000; localStorage.setItem('test-hs', JSON.stringify(__hs)); }); await g.reload(); await g.waitForTimeout(700); if (await g.locator('#sheet').isVisible()) await g.click('#sheetX');
    if (!/now has 510,000, this plan has 450,000/.test(await g.text('#apBtn'))) g.fail('no word about new values: ' + await g.text('#apBtn')); await g.click('#apBtn'); if (!(await g.locator('#apKeep').isChecked())) g.fail('the bank money typed here would be lost');
    await g.click(row(3, 'on')); await g.click('#apGo'); await g.clean('trying it'); if (!/570,000/.test(await g.text('#tiles'))) g.fail('the new total isn’t shown while trying'); if (await num(g, '#start') !== 470000) g.fail('trying changed the plan'); await g.click('[data-use]'); await g.waitForTimeout(300);
    const m = await mix(g); if (await num(g, '#start') !== 570000 || m.length !== 5 || m[1].p !== 'gold' || m[2].rule.v !== 45 || m[m[2].to].n !== 'S&P 500 fund' || m[4].p !== 'bank') g.fail('the update lost something: ' + JSON.stringify(m));
    // a plan with one place: its monthly amount stays when the app has none
    g = await open('investments, one place', '?look=night&skin=space', app); await g.evaluate(() => { __hs.forEach(h => { h.monthly = 0; }); localStorage.setItem('test-hs', JSON.stringify(__hs)); localStorage.setItem('paying-in-stop-v4', JSON.stringify({ raw: { age: '40', retire: '60', start: '200,000', monthly: '7,000', spend: '20,000', place: 'world', growth: '8', growth2: '5.5', gv: 4 }, ui: { done: true } })); }); await g.reload(); await g.waitForTimeout(700);
    await g.click('#apBtn'); if (await g.locator('#apKeep').isChecked()) g.fail('the same money would count twice'); if (!/7,000 a month/.test(await g.text('#apStay'))) g.fail('it doesn’t say the monthly amount stays'); await g.click('#apGo'); await g.click('[data-use]'); await g.waitForTimeout(300);
    if (await num(g, '#start') !== 490000 || Math.abs(await num(g, '#monthly') - 7000) > 3 || await g.inputValue('#growth2') !== '5.5') g.fail('the total, the monthly amount or the typed growth is wrong');
    // one owned together: the whole account unless they pick their own part, and that choice stays
    g = await open('investments, owned together', '?look=cream&skin=space', () => { Object.defineProperty(window, 'parent', { value: { mtCalcHost: { holdings: () => JSON.parse(localStorage.getItem('test-hs') || 'null') || [{ id: 'v', name: 'Fund VT', value: 400000, monthly: 9000, mine: { value: 3000, monthly: 200 } }, { id: 'b', name: 'S&P 500 fund', value: 100000, monthly: 1000 }] } } }); });
    await g.evaluate(() => localStorage.setItem('paying-in-stop-v4', JSON.stringify({ raw: { age: '40', retire: '60', start: '200,000', monthly: '7,000', spend: '20,000', place: 'world', growth: '8', growth2: '5.5', gv: 4 }, ui: { done: true } }))); await g.reload(); await g.waitForTimeout(700);
    await g.click('#apBtn'); await g.clean('the choice'); if (await g.inputValue(row(0, 'w')) !== 'all' || !/500,000/.test(await g.text('#apTot')) || await g.locator(row(1, 'w')).count()) g.fail('the whole account should count at first, with a choice only where it’s owned together');
    await g.selectOption(row(0, 'w'), 'mine'); if (!/103,000/.test(await g.text('#apTot')) || await num(g, row(0, 'm')) !== 200) g.fail('my part didn’t count: ' + await g.text('#apTot'));
    await g.fill(row(0, 'm'), '555'); await g.selectOption(row(0, 'w'), 'all'); if (await num(g, row(0, 'm')) !== 555) g.fail('a typed monthly amount was lost'); await g.selectOption(row(0, 'w'), 'mine');
    await g.click('#apGo'); await g.click('[data-use]'); await g.waitForTimeout(300); if (await num(g, '#start') !== 103000 || !/Change what/.test(await g.text('#apBtn'))) g.fail('my part wasn’t kept');
    await g.evaluate(() => localStorage.setItem('test-hs', JSON.stringify([{ id: 'v', name: 'Fund VT', value: 800000, monthly: 9000, mine: { value: 6000, monthly: 200 } }, { id: 'b', name: 'S&P 500 fund', value: 100000, monthly: 1000 }]))); await g.reload(); await g.waitForTimeout(700); if (await g.locator('#sheet').isVisible()) await g.click('#sheetX');
    if (!/now has 106,000, this plan has 103,000/.test(await g.text('#apBtn'))) g.fail('the update looks at the wrong amount: ' + await g.text('#apBtn')); await g.click('#apBtn'); if (await g.inputValue(row(0, 'w')) !== 'mine') g.fail('the choice was forgotten');
    await g.selectOption(row(0, 'w'), 'all'); await g.click('#apGo'); await g.click('[data-use]'); await g.waitForTimeout(300); if (await num(g, '#start') !== 900000 || (await mix(g))[0].mine) g.fail('going back to the whole account didn’t work');
    // the tour's example numbers never reach what's saved
    g = await open('the app’s tour', '?look=cream', () => { Object.defineProperty(window, 'parent', { value: { mtCalcHost: { holdings: () => [], demo: { start: '170,000', monthly: '8,000', age: '32', spend: '30,000', sSpend: '28,000', place: 'world' } } } }); });
    if (!/170,000/.test(await g.text('#tiles')) || await g.locator('#setup').isVisible()) g.fail('the tour’s numbers aren’t shown'); if (await g.evaluate(() => localStorage.getItem('paying-in-stop-v4') || localStorage.getItem('paying-in-journeys-v1'))) g.fail('the tour’s numbers were saved');
  },
};
// six at a time: more pages than that starve each other and time out
const queue = Object.entries(walks), total = queue.length;
await Promise.all(Array.from({ length: 6 }, async () => { while (queue.length) { const [n, f] = queue.shift(); await f().catch(e => { bad++; console.error(`✗ ${n}: ${String(e.message).split('\n').slice(0, 3).join(' ')}`); }); } }));
await browser.close(); server.close(); if (bad) process.exit(1); console.log(`✓ ${total} walks through the page passed`);
