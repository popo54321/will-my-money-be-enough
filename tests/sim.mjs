// Checks the market test (js/sim.js) against slow month-by-month sums written separately here, for made-up plans.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const ctx = { window: { MMA: {} } }; vm.createContext(ctx);
for (const f of ['js/places.js', 'js/sim.js']) vm.runInContext(readFileSync(new URL('../' + f, import.meta.url), 'utf8'), ctx);
const { sim, places } = ctx.window.MMA;
let bad = 0; const check = (ok, m) => { if (!ok) { bad++; console.error('✗ ' + m); } };
const plan = o => {
  const p = Object.assign({ age: 40, years: 20, growth: 0.06, vol1: 0.17, growthR: 0.05, vol2: 0.11, fees: 0, infl: 0.03, raise: 0, two: false, pX: 0 }, o.p), H = p.years * 12, len = H + 1200;
  const one = new Float64Array(len); (o.ones || []).forEach(([y, a]) => { one[y * 12] = a; });
  return { p, H2: (o.h2 || 0) * 12, start: 50000, legacy: o.legacy || 0, rB: Math.pow((1 + p.growthR) * (1 - p.fees) / (1 + p.infl), 1 / 12) - 1, one, wd: Float64Array.from({ length: len }, (_, m) => m >= H ? 1500 - (m >= H + 60 ? 400 * Math.pow(1 + p.infl, -(m - H - 60) / 12) : 0) : 0) };
};
// the page's random draws, made again here
let s = 20261019; const N = 400, Z = [];
const rnd = () => { s = (s + 0x6D2B79F5) | 0; let x = Math.imul(s ^ (s >>> 15), 1 | s); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
for (let k = 0; k < 10000 * 200; k += 2) { const r = Math.sqrt(-2 * Math.log(Math.max(rnd(), 1e-12))), a = 2 * Math.PI * rnd(); Z.push(r * Math.cos(a), r * Math.sin(a)); }
const slow = (q, X) => {
  let n = 0; const { p } = q, H = p.years * 12, end = (100 - p.age) * 12;
  for (let k = 0; k < 10000; k++) {
    let P = q.start, ok = true;
    for (let m = 0; m < end && ok; m++) {
      const y = Math.floor(m / 12), pre = m < H, g = (1 + (pre ? p.growth : p.growthR)) * Math.exp((pre ? p.vol1 : p.vol2) * Math.fround(Z[k * 200 + y])) * (1 - p.fees) / (1 + p.infl);
      P += q.one[m]; if (P < 0) { ok = false; break; }
      const u = Math.pow(1 + p.raise, y) / Math.pow(1 + p.infl, (m + 1) / 12);
      P = P * Math.pow(g, 1 / 12) + (pre ? X * u : 0) + (m < q.H2 ? p.pX * u : 0) - q.wd[m]; if (P < 0) ok = false;
    }
    if (ok && P >= q.legacy) n++;
  }
  return n;
};
for (const [name, o, X] of [['plain', {}, 3000], ['fees, raise, leave some', { p: { fees: 0.01, raise: 0.02 }, legacy: 80000 }, 3500], ['partner works longer', { p: { two: true, pX: 700 }, h2: 25 }, 2000], ['a cost the money can’t cover', { ones: [[5, -400000], [12, 20000]] }, 5000]]) {
  const q = plan(o), S = sim.open(q), a = S.run(X).n[100], b = slow(q, X);
  check(Math.abs(a - b) <= 2, `${name}: ${a} futures last, month by month says ${b}`);
  const x = S.amount(0.75); if (x !== null) check(S.run(x).chance >= 0.75 && (x < 20 || S.chanceAt(x - 20) < 0.75), `${name}: ${x} is not the least for 75%`);
  const st = S.stops(X); check(Math.abs(st[st.length - 1] - a / 10000) < 0.0003 && st.every((c, i) => !i || c >= st[i - 1] - 1e-9), `${name}: stopping later should never hurt`);
}
const part = (id, a, w, more) => { const x = places.by(id); return Object.assign({ id, a, s: w, g: x.g / 100, v: x.v / 100 }, more); };
const run = hold => sim.open(plan({ p: { hold } })).run(3000).n[100], W = places.by('world'), single = sim.open(plan({ p: { growth: W.g / 100, vol1: W.v / 100 } })).run(3000).n[100];
check(run([part('world', 20000, 0.5), part('world', 30000, 0.5)]) === single, 'a split into two of the same should equal one');
const now = { rule: { k: 'age', v: 0 }, to: 0 };
check(run([part('world', 25000, 0.6), part('btc', 25000, 0.4, now)]) === run([part('world', 25000, 1), part('btc', 25000, 0)]), 'money moved on from today should equal putting it there');
const w = [part('world', 25000, 0.6), part('gold', 25000, 0.4)], parts = r => sim.open(plan({ p: { hold: [w[0], Object.assign({}, w[1], { rule: r, to: -1 })] } })).parts(3000);
check(parts({ k: 'age', v: 5 })[1].stop === 45, 'stop at an age'); check(parts({ k: 'amt', v: 60000 })[1].stop < 50, 'stop at an amount');
check(parts({ k: 'unit', v: 10, price: 4000 })[1].stop !== null && parts({ k: 'unit', v: 1e6, price: 4000 })[1].hit < 0.01, 'stop at a number of units');
// found by an audit: each of these once gave a wrong answer
check(run([part('world', 50000, 1, { rule: { k: 'age', v: 3 }, to: -1 })]) === run([part('world', 50000, 1, { rule: { k: 'age', v: 3 }, to: -1 }), part('bank', 0, 0)]) && run([part('world', 50000, 1, { rule: { k: 'age', v: 3 }, to: -1 })]) < single, 'a stop rule has to work with only one place');
{ const S = sim.open(plan({ p: { hold: [part('world', 20000, 0.3), part('btc', 30000, 0.7, { rule: { k: 'amt', v: 90000 }, to: -1 })] } })); for (const c of [0.5, 0.75]) { const x = S.amount(c); check(x === null || S.run(x).chance >= c, `with stop rules, ${x} should really give ${c}`); } }
{ const ids = ['bank', 'world', 'gold', 'btc', 'bond', 'mix', 'set', 'thbond'], S = sim.open(plan({ p: { hold: ids.map(i => part(i, 6250, 0)) } })), v = S.parts(0);
  ids.forEach((id, i) => { const x = places.by(id), a = sim.open(plan({ p: { hold: [part(id, 6250, 0), part('bank', 0, 0)] } })).parts(0)[0], r = Math.log(v[i].good / v[i].bad) / Math.log(a.good / a.bad); check(Math.abs(r - 1) < 0.06, `${id} should swing as much among eight places as alone (${r.toFixed(2)} times)`); }); }
check(places.all.every(x => x.g > 0 && x.g < 10 && x.v > 0 && x.g2 <= 7), 'no guess should be above the best long-run record (US shares, 10%)'); check(places.by('btc').g === 6, 'Bitcoin starts at 6% a year');
{ const S = sim.open(plan({ p: { growth: 0.06, vol1: 0 } })); check(Math.abs(S.fan(0).f50[20] / (50000 * Math.pow(1.06 / 1.03, 20)) - 1) < 0.001, 'rising prices should be taken off growth once, not twice'); }
// each place's own fee: the same as the plan's fee when they match, and it can differ after someone stops work
{ const h = f => [part('world', 25000, 0.6, { f }), part('gold', 25000, 0.4, { f })], go = o => sim.open(plan({ p: o })).run(3000).n[100], none = go({ hold: h(0) });
  check(go({ hold: h(0.01), feesR: 0 }) === go({ hold: h(undefined), fees: 0.01, feesR: 0 }) && go({ hold: h(0.01), feesR: 0 }) < none, 'a fee on each place should equal the same fee on the plan'); check(go({ hold: h(0), feesR: 0.01 }) < none, 'a fee after stopping should count'); }
check(places.all.every(x => x.f >= 0 && x.f <= 0.6 && x.f2 >= 0) && ['gold', 'btc', 'bank', 'deposit'].every(k => places.by(k).f === 0) && places.by('world').f === 0.06, 'typical fund fees');
// the savings graph and the sentence above it have to agree with the test itself
for (const o of [{}, { legacy: 80000 }, { ones: [[5, -400000], [12, 20000]] }]) { const S = sim.open(plan(o)), r = S.run(3000), c = S.curve(3000), M = c.q.length >> 1, f = S.fan(3000);
  check(c.q.length === sim.LEVELS.length && sim.LEVELS[M] === 0.5 && c.q[M].every((v, y) => v === f.f50[y]), 'the middle line should be the middle future'); check(c.q.every((a, i) => !i || a.every((v, y) => v >= c.q[i - 1][y])), 'the shades should not cross');
  check(c.gone.every((z, y) => !y || z >= c.gone[y - 1] - 1e-12), 'a future that has run out stays run out');
  for (const a of [70, 80, 90]) check(Math.abs(c.gone[a - 40] - (1 - r.n[a] / 10000)) < 1e-6 && (r.early[a] === null) === (r.n[a] === 10000) && (r.early[a] === null || r.early[a] < a), `run out before ${a}: ${c.gone[a - 40]} against ${1 - r.n[a] / 10000}`);
  check(c.q[0].every((v, y) => (v > 0) || c.gone[y] > 0.005), 'where the shade reaches zero, some futures have run out'); }
if (bad) process.exit(1); console.log('✓ the market test matches month-by-month sums; splits and stop rules hold');
