// Checks the text files: every text the page uses exists, and Thai has everything English has. Run with: npm run check
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const root = new URL('..', import.meta.url);
const read = p => readFileSync(new URL(p, root), 'utf8');
const ctx = { window: {} };
ctx.window.MMA = { i18n: {} };
ctx.MMA = ctx.window.MMA;
vm.createContext(ctx);
for (const f of ['js/i18n/en.js', 'js/i18n/th.js', 'themes/th.js', 'themes/lines.js']) vm.runInContext(read(f), ctx);
const dicts = ctx.MMA.i18n;
let problems = 0;
const fail = msg => { problems++; console.error('✗ ' + msg); };

// keys used by the page
const code = read('js/app.js') + read('index.html') + read('js/places.js') + read('themes/loader.js');
const used = new Set();
for (const m of code.matchAll(/data-(?:t|l|h|ph)="([\w.]+)"/g)) used.add(m[1]);
for (const m of code.matchAll(/\bt\('([\w.]+)'/g)) used.add(m[1]);
for (const m of code.matchAll(/fld\('[^']+', '([\w.]+)', '([\w.]*)'/g)) { used.add(m[1]); if (m[2]) used.add(m[2]); }
for (const m of code.matchAll(/sel\('[^']+', '([\w.]+)'/g)) used.add(m[1]);
for (const m of code.matchAll(/\['\w+', '(x\.[\w.]+)'\]/g)) used.add(m[1]);
for (const m of code.matchAll(/ph: '([\w.]+)'/g)) used.add(m[1]);
for (const key of used) if (!key.endsWith('.') && !(key in dicts.en)) fail(`page uses "${key}" but it is not in en.js`);

// Thai: the same texts with the same {placeholders}. Names and descriptions of adventurers come from the theme, so en.js's own aren't needed
const { en, th } = dicts, marks = s => [...new Set(s.match(/\{\w+\}/g) || [])].sort().join(' ');
const KEYS = read('themes/loader.js').match(/var KEYS = \[([^\]]+)\]/)[1].match(/\w+/g), ranks = new Set(KEYS.flatMap(k => ['rk.' + k, 'rk.' + k + '.d']));
for (const k in en) {
  if (ranks.has(k)) continue;
  if (!(k in th)) fail(`"${k}" has no Thai text`);
  else if (marks(en[k]) !== marks(th[k])) fail(`"${k}" in Thai has ${marks(th[k]) || 'no placeholders'}, English has ${marks(en[k]) || 'none'}`);
}
for (const k in th) if (!(k in en)) fail(`th.js has "${k}", which en.js doesn't`);
// the page recognises its own default names in both languages by these
for (const m of read('js/app.js').matchAll(/'(jr\.first|q\.other\.name)': \['([^']+)', '([^']+)'\]/g)) if (en[m[1]] !== m[2] || th[m[1]] !== m[3]) fail(`OWN in app.js doesn't match "${m[1]}"`);
// Thai themes: 30 different names and lines each, and the same texts as the English theme
for (const skin of Object.keys(ctx.MMA.lines)) {
  const x = ctx.MMA.themesTh[skin]; let e = null;
  if (!x) { fail(`themes/th.js has no ${skin}`); continue; }
  ctx.MMA.applyTheme = v => { e = v; }; vm.runInContext(read(`themes/${skin}.js`), ctx);
  for (const k of ['names', 'lines']) if (x[k].length !== 30 || new Set(x[k]).size !== 30) fail(`${skin} needs 30 different Thai ${k}`);
  for (const k of Object.keys(e.words.text)) if (k in en && !(k in x.text)) fail(`${skin}: "${k}" has no Thai text`); else if (k in x.text && marks(e.words.text[k]) !== marks(x.text[k])) fail(`${skin}: "${k}" has different placeholders in Thai`);
  x.lines.filter(l => /(?<!น้ำ)เงิน|หนี้|จ่าย|รวย|จน(?=ๆ|$|\s)|ลงทุน|เกษียณ/.test(l)).forEach(l => fail(`${skin}: a Thai fun line about money: ${l}`));
}

if (problems) { console.error(`\n${problems} problem(s) found.`); process.exit(1); }
console.log(`✓ ${Object.keys(dicts.en).length} texts in English and Thai; all ${used.size} keys used by the page exist.`);
