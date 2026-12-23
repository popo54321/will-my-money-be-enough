// Opens the page in a headless browser, switches through all three tabs, with the live-to
// slider at 100 and at "Keep going forever", checks the answer-everything rule, the God Emperor and an urgent problem,
// and fails on script errors or untranslated keys. Run with: npm test
import { chromium } from 'playwright';
import { fileURLToPath } from 'node:url';

const url = new URL('../index.html', import.meta.url).href;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
const errors = [];
page.on('pageerror', e => errors.push(String(e)));
// fonts and libraries come from the internet; a blocked download isn't a fault in the page
page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push(m.text()); });

await page.goto(url);
await page.waitForTimeout(1500);
// fill in enough for every section to have something to show
for (const [id, v] of Object.entries({ spend: '1,500', sIncome: '3,000', sSpend: '1,800', sCash: '6,000' })) await page.fill('#' + id, v);
await page.selectOption('#sHouse', 'rent');
await page.waitForTimeout(4000);

let problems = 0;
const fail = msg => { problems++; console.error('✗ ' + msg); };

// defaults and the three-tab journey
if (await page.evaluate(() => document.getElementById('live').value) !== '100') fail('the live-to slider should start at 100');
{
  const [stop, max, coast] = await page.evaluate(() => [+document.getElementById('stop').value, +document.getElementById('stop').max, document.getElementById('fC').textContent]);
  const never = coast === await page.evaluate(() => MMA.i18n.en.notReached);
  if (never ? stop !== max : stop > max) fail(`the stop slider should start at the safe age, or at retirement when there isn't one (got ${stop} of ${max}, Enough: ${coast})`);
}
await page.click('#goDet');
if (!(await page.evaluate(() => !document.getElementById('pageDet').hidden))) fail('“See the details” did not open the Details tab');
await page.click('#goSum2');
if (!(await page.evaluate(() => !document.getElementById('pageSum').hidden))) fail('the button at the end of the Details tab did not open the Result tab');
await page.click('#tabCalc');
const rpgName = () => page.evaluate(() => document.getElementById('rpgName').textContent);
const setLive = v => page.evaluate(v => { const l = document.getElementById('live'); l.value = v; l.dispatchEvent(new Event('input', {bubbles: true})); }, v);
const checkText = async label => {
  const text = await page.evaluate(() => document.querySelector('main').innerText);
  const raw = [...new Set(text.match(/\b(?:[a-z]+\.){1,2}[a-zA-Z0-9]+\b/g) || [])].filter(k => !k.startsWith('e.g'));
  if (raw.length) fail(`${label}: untranslated keys ${raw.join(', ')}`);
  if (/\{\w+\}/.test(text)) fail(`${label}: unfilled {placeholder} in the text`);
  if (/Infinity|NaN|undefined/.test(text)) fail(`${label}: Infinity, NaN or undefined in the text`);
};

// no adventurer until every question is answered, and follow-ups wait for their question
if (await rpgName() !== await page.evaluate(() => MMA.i18n.en['adv.unknown'])) fail('an adventurer was given before every question was answered');
if (!(await page.evaluate(() => document.getElementById('fdBigPay').classList.contains('locked')))) fail('the follow-up to big spending is not greyed out');
const answers = {sJob: 'steady', sCar: 'none', sCarNeed: 'no', sDeps: 'no', sKids: 'no', sBig: 'no', sWill: 'yes', sHealth: 'yes', sHomeIns: 'contents', sIncomeIns: 'yes', sCritical: 'yes', sAccident: 'yes'};
for (const [id, v] of Object.entries(answers)) await page.selectOption('#' + id, v);
await page.waitForTimeout(3000);
if (await rpgName() === await page.evaluate(() => MMA.i18n.en['adv.unknown'])) fail('no adventurer after every question was answered');

for (const live of [100, 121]) {
  await setLive(live);
  await page.waitForTimeout(2500);
  for (const tab of ['tabCalc', 'tabDet', 'tabSum']) {
    await page.click('#' + tab);
    await page.waitForTimeout(600);
    await checkText(`${tab}/live ${live === 121 ? 'forever' : live}`);
  }
}

// the stress test: every target really reaches its chance on the page, trying one leaves the plan alone, and “Use” changes it
await setLive(100);
await page.waitForTimeout(2500);
await page.click('#tabSum');
await page.click('#goStress');
if (!(await page.evaluate(() => !document.getElementById('pageDet').hidden))) fail('“Improve my chance” did not open the stress test');
{
  const val = id => page.evaluate(id => document.getElementById(id).value, id), text = id => page.evaluate(id => document.getElementById(id).textContent, id);
  const plan = await val('monthly');
  const rows = await page.evaluate(() => [...document.querySelectorAll('#stTargets button')].map(b => [b.children[0].textContent, +b.dataset.x]));
  if (rows.map(r => r[0]).join() !== '50%,60%,70%,80%,90%,95%,99%') fail(`the targets should run from 50% to 99% (got ${rows.map(r => r[0])})`);
  if (rows.some((r, i) => i && r[1] < rows[i - 1][1])) fail('a higher chance should never cost less');
  for (const [c, x] of rows) {
    await page.click(`#stTargets button[data-x="${x}"]`);
    const got = parseFloat(await text('stChance'));
    if (got < parseFloat(c) || got > parseFloat(c) + 1.5) fail(`investing ${x} should give about ${c}, got ${got}%`);
  }
  if (await val('monthly') !== plan) fail('trying an amount changed the plan');
  await page.click('#stBack');
  if ((await val('stNum')) !== plan) fail('“Back to my plan” did not go back');
  await page.fill('#stNum', '2,500');
  if (await val('stNum') !== '2,500') fail('typing an amount was interrupted');
  const tried = await text('stChance');
  await page.click('#stUse');
  await page.waitForTimeout(3000);
  if (await val('monthly') !== '2,500') fail('“Use” did not change the plan');
  // the market test on the Result tab must agree with the stress test
  const sum = await page.evaluate(() => [...document.querySelectorAll('#smFuture .rrow')].map(r => r.textContent).find(x => x.startsWith(MMA.i18n.en['fl.chance'])));
  if (!sum.endsWith(tried)) fail(`the Result tab (${sum}) disagrees with the stress test (${tried})`);
  await page.click('#tabCalc');
  await page.fill('#spend', '');
  await page.waitForTimeout(1500);
  if (!(await page.evaluate(() => document.getElementById('stBody').hidden))) fail('without spending after retirement there is nothing to stress test');
  await page.fill('#spend', '1,500');
  await page.waitForTimeout(2500);
}

// the God Emperor: everything healthy and a pot that never shrinks, even at 5 times the spending
await page.click('#tabCalc');
for (const [id, v] of Object.entries({start: '20,000,000', monthly: '5,000', sIncome: '30,000', sCash: '60,000'})) await page.fill('#' + id, v);
await page.selectOption('#sHouse', 'own'); await page.selectOption('#sHomeIns', 'yes');
await page.waitForTimeout(5000);
if (await rpgName() !== 'God Emperor') fail(`expected the God Emperor, got ${await rpgName()}`);
await page.selectOption('#sWill', 'no');
await page.waitForTimeout(4000);
if (await rpgName() !== 'The Emperor') fail(`one Okay answer should drop to The Emperor, got ${await rpgName()}`);

// problems carry a weight: no health cover at all is urgent, so the same rock-solid future drops to At risk
await page.selectOption('#sWill', 'yes'); await page.selectOption('#sHealth', 'no');
await page.waitForTimeout(4000);
{
  const [name, step, tag] = await page.evaluate(() => [document.getElementById('rpgName').textContent, document.getElementById('rpgHealthName').textContent, (document.querySelector('#ptHealth .sevtag') || {}).textContent]);
  if (name !== 'Cursed Sorcerer' || step !== 'At risk' || tag !== 'Urgent') fail(`no health cover should be urgent and give the Cursed Sorcerer (got ${name}, ${step}, ${tag})`);
}
if (await page.evaluate(() => document.querySelectorAll('#rankGrid .rk').length) !== 30) fail('the adventurer grid should show 30 classes');
await page.selectOption('#sHealth', 'yes');
await page.waitForTimeout(3000);

const rank = await page.evaluate(() => document.getElementById('rpgName').textContent);
console.log('Adventurer shown:', rank);
if (errors.length) fail('script errors:\n  ' + errors.join('\n  '));
await browser.close();
if (problems) process.exit(1);
console.log('✓ smoke test passed');
