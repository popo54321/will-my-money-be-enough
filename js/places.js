// Where the money is kept: growth and yearly ups and downs for each choice, so people can tap instead of typing a percentage.
// These are cautious guesses for planning, before inflation and fees, set below or near the long-run record; not forecasts.
// g/v: until you stop work. g2/v2: afterwards, when most choices assume a calmer mix. k: which kind, for how parts move together.
// Checked December 2026. Sources: Bank of Thailand deposit rates (Jul 2026); AIMC fund averages (May 2026); NYU Stern
// "Historical returns" 1928-2025 (S&P 500 10.0%, US 10-year 4.5%, gold 5.6%); MSCI ACWI factsheet Nov 2026 (7.2% since Dec 2000);
// J.P. Morgan 2026 long-term assumptions; UBS Yearbook 2026; Nareit REITWatch Jan 2026; 
// Stock Exchange of Thailand research (total return 12.08% a year since 2002, reported May 2023 by Thansettakij; we assume far less because that
// starts from a low point); BlackRock/iShares Bitcoin by year 2015-2024 (+36, +120, +1375, -74, +95, +305, +60, -64, +157, +120%).
// Bitcoin: 8% is the owner's choice, a little above shares. Its history is too short to support any figure, so the page says so.
(function(){
  'use strict';
  const P = [
    {id: 'bank', icon: '🏦', g: 1, v: 1, g2: 1, v2: 1, k: 'cash', top: 1},
    {id: 'mix', icon: '⚖️', g: 5, v: 11, g2: 5, v2: 11, k: 'mix', top: 1},
    {id: 'world', icon: '🌍', g: 6, v: 17, g2: 5, v2: 11, k: 'share', top: 1, usd: 1},
    {id: 'sp500', icon: '🇺🇸', g: 6, v: 19, g2: 5, v2: 11, k: 'share', top: 1, usd: 1},
    {id: 'gold', icon: '🪙', g: 4, v: 20, g2: 4, v2: 11, k: 'gold', top: 1, usd: 1},
    {id: 'btc', icon: '₿', g: 8, v: 70, g2: 5, v2: 11, k: 'btc', top: 1, usd: 1},
    {id: 'deposit', icon: '🔒', g: 1, v: 1, g2: 1, v2: 1, k: 'cash', grp: 'steady'},
    {id: 'mmf', icon: '💧', g: 1, v: 1, g2: 1, v2: 1, k: 'cash', grp: 'steady'},
    {id: 'thbond', icon: '📜', g: 2, v: 3, g2: 2, v2: 3, k: 'bond', grp: 'steady'},
    {id: 'bond', icon: '🗞️', g: 3, v: 8, g2: 3, v2: 8, k: 'bond', grp: 'steady', usd: 1},
    {id: 'reit', icon: '🏢', g: 5, v: 19, g2: 5, v2: 11, k: 'share', grp: 'prop'},
    {id: 'em', icon: '🌏', g: 6, v: 23, g2: 5, v2: 11, k: 'share', grp: 'share', usd: 1},
    {id: 'ndx', icon: '💻', g: 6, v: 24, g2: 5, v2: 11, k: 'share', grp: 'share', usd: 1},
    {id: 'set', icon: '🇹🇭', g: 4, v: 25, g2: 4, v2: 11, k: 'share', grp: 'share'}
  ];
  const by = id => P.find(x => x.id === id) || null;
  // how closely two kinds move together (1: always together). Our own rounded estimates; Bitcoin's are from its yearly results 2014-2025.
  const C = {share: {share: 0.85, mix: 0.9, bond: 0.2, gold: 0.1, btc: 0.6, cash: 0}, mix: {mix: 1, bond: 0.5, gold: 0.1, btc: 0.6, cash: 0},
    bond: {bond: 0.6, gold: 0.2, btc: 0.1, cash: 0}, gold: {gold: 1, btc: 0.25, cash: 0}, btc: {btc: 1, cash: 0}, cash: {cash: 1}};
  const together = (a, b) => a.id === b.id ? 1 : (C[a.k][b.k] !== undefined ? C[a.k][b.k] : C[b.k][a.k]);
  // the same for two parts of a split: a part with its own percentage (no id) is treated like shares
  const link = (a, b) => together(by(a) || {id: a, k: 'share'}, by(b) || {id: b, k: 'share'});
  window.MMA.places = {all: P, by, link};
})();
