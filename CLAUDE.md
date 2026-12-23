# Notes for Claude Code

> **Reopened (December 2026), English only.** The calculator is worked on here and copied into the Money Tracking app (its built-in `retire/` page) with that repository’s `scripts/sync_retire.py`. The Thai and Chinese versions were removed at the owner’s request; they’re in the git history before that change. Until the owner approves the redesign, Money Tracking keeps the older copy. **`sync_retire.py` still expects the language bar and the old market section, so update it at the next sync.**

## Next: the redesign (owner’s instructions)
- Four reviewers work together and agree one design: financial auditor, financial planner, UX designer, UI designer. Show the owner the design and wait for a yes before building it.
- **The gamification stays, all of it:** the 30 levels, the adventurers, quests and level lists. **The themes made in Money Tracking stay too** (its `public/retire/themes/`). Layout and look may change to make things easier to understand; features may not disappear.

## What this is
A static, no-build web app: "Will My Money Be Enough?", a gamified retirement and money-health planner in English. It's plain HTML, CSS and vanilla JavaScript; there are no frameworks and no bundler. Read `README.md` first.

## Commands
- `npm start`: serve locally.
- `npm run check`: every key the page uses must exist, and texts naming the live-to age need a “forever” version. Run it after any text change.
- `npm test`: the check above plus a headless browser smoke test across all three tabs, including the stress test. It fails on script errors, untranslated keys or unfilled placeholders.

## Where things are
- `index.html`: markup only. Static text uses `data-t="key"` (textContent), `data-l="key"` + `data-h="hintKey"` (labels with hints) and `data-ph="key"` (placeholders). `applyStatic()` in `app.js` fills them.
- `js/i18n/en.js`: all text, as `MMA.i18n.en = { key: 'text {placeholder}' }`. They load before `app.js`.
- `js/icons.js`: `MMA.icons`, 64×64 SVG strings for the 30 adventurer classes (Level 0 The Labourer to 29 God Emperor) plus `unknown`.
- `js/app.js`: one IIFE. The main parts, in order:
  - `parse()`: raw inputs to numbers.
  - `makeModel()` and `run()`: the month-by-month model in today's prices.
  - `compute()` and `computeMore()`: deterministic results.
  - `foreverOut()`: the long-run maths for "Keep going forever" (live-to value `FOREVER`, 121): after `FH` months past retirement the pot follows P → P(1+r) − w, so it either never runs out or runs out at a month worked out exactly.
  - `monteCarlo()`: 1,000 seeded random possible futures for the markets.
  - `makeStress()`: the stress test. Gives the same chances as `monteCarlo()` for any monthly amount or stop age, fast enough to follow a slider. If one changes, change the other; they must agree exactly. `amountFor()` finds the amount for each target, `sweetSpot()` and `stopCurve()` the two marks on the graphs. `setStress()` runs once per plan, `renderStress()` on every drag. `ui.tryX` is the amount being tried; only the “Use” button changes the plan. `R.m1` is the month stopping early costs under 5% (`STOP_COST`); “Keep investing?” and the Result tab use it.
  - `godTest()`: the God Emperor check, 5× spending, pot never shrinks after retirement.
  - `payFor()` and `payToLast()`: searches for the monthly amount needed.
  - `rankPath()`, `retPath()`, `waysDown()` and `healthPath()`: tap any adventurer in the grid to see how to become it, up or down: the retirement step (`waysTo()` up, `waysDown()` down: invest less, retire earlier or spend more, confirmed with all 1,000 futures) and the money-today step (`healthUp()`, also used by the Your money today levels list: what to fix going up, heaviest first; what it would look like going down). Worked out on tap and cached per input state (`rkCtx`, `rkCache`); the box is `privrow`.
  - `levelAtLeast()` and `waysTo()`: what it takes to reach any Your future level (invest more, retire later, or spend less, never below half). A quick 400-future search, then each answer is confirmed with all 1,000, so it always matches the level the page shows. `nextStep()` uses the same search. The levels list works these out only when it's opened (`startHow()`), one level at a time; the lines are `privrow`, so they never reach the shared image.
  - `render*()`: one function per section.
  - `renderSummary()` and `renderAdventurer()`: the Result tab (`pageSum`, `ui.tab = 'sum'`) and ranks.
  - `buildImage()`: the shareable PNG.
  - `render()`: the main loop. It runs everything quick straight away, then the market simulation and searches after a 180 ms pause.

## Rules to keep
1. **Every visible string goes through `t('key', {vars})`.** Add the key to `js/i18n/en.js`.
2. **English is British English and plain English.** No jargon unless there's no everyday word for it ("growth 2% lower", never "2 points"). The market test's runs are "possible futures", never "histories".
3. **Three tabs: Calculator (`pageCalc`), Details (`pageDet`) and Result (`pageSum`).** The Calculator holds every question; the Details tab holds the maths after retirement (stress test, retirement, when it is enough, retirement ages, how much to invest, keep investing?, compare plans, method), with only what-if controls such as the sliders and market settings; the Result tab shows results only. Summary rows have `rw<Key>`, `pt<Key>`, `av<Key>` and `at<Key>` ids. Their inputs live on the Calculator with `fd<Key>` field ids.
4. **The shared image must never show level-up amounts.** `buildImage()` strips `.quest .qa` (when the quest has a target) and `.privrow`. Keep that when you change the Summary.
5. **Blank boxes that show "None" count as 0.** Take-home pay and spending now show "–" because they're needed.
6. **Colours come from CSS variables** in `css/styles.css`: `--keep`, `--keep-soft`, `--s1/s2/s3`, `--coast` and their `-ink` versions. Cream is the default look; Night is opt-in via `html[data-look="night"]`. Don't follow `prefers-color-scheme`; the owner wants cream by default.
7. **Defaults:** live-to age 100 (`ui.live`; saves still on the old 90 move to 100 unless `ui.liveSet`), the stop slider at the earliest age you can stop adding money and still be on track (`R.coast`), or at retirement if never, inflation 3% (about the world average; World Bank world consumer prices rose about 3.5% a year on average since 2000, most countries a little less) and growth after retirement 5%, which leans cautious. Optional extras default to blank (none).
8. **Keep the "not financial advice" note** (`heads` key) under the title and in the shared image.
9. **Forever mode text:** `t()` swaps any key for its `key.f` version while `inForever` is on. Any text with `{L}` (the live-to age) must have a `.f` version; `npm run check` enforces it.
10. **Ranks:** no adventurer until every Summary question is answered (`missing` in `renderSummary()`). Follow-up questions are greyed out until the question they follow is answered. Level 29 (God Emperor) is never reached through the ladders alone. **Money today has 7 steps (`healthStep()`, owner-approved):** 1 In crisis (spending plus debt repayments above take-home pay, before investing), 2 At risk (any urgent problem), 3 Struggling (2+ important), 4 Stretched (1 important), 5 Nearly there (minor only), 6 Steady (more Okay than Healthy), 7 Thriving. Every Needs attention row has a weight (`SEV`, or set by the row in `renderSummary()`): urgent = under 1 month of cash, repayments over 50% of pay, debt at 15%+, no health cover; minor = investing under 10%, Fit, no car insurance, a car loan you don't need; everything else important. Short only because of investing is important, not a crisis. A too-big home or car loan counts once with the repayments row (`weights()`). The Your money today card uses the same 7 steps. **Level order (owner-approved):** Your future sets the band and money today the place in it (`RANKS` in `app.js`): 1–7 Runs out (h1–h7), 8–12 Fragile h1–h5, 13–15 Secure h1–h3, 16–17 Fragile h6–h7, 18–19 Secure h4–h5, 20–22 Unshakeable h1–h3, 23–24 Secure h6–h7, 25–28 Unshakeable h4–h7. Moving up either ladder always raises the level. Icon backgrounds follow the level number in groups of seven (`TIER_BG`). Ticking “I’ll retire when I die” (`noRetire`) models retirement in the year before the live-to age and always gives Level 0, The Labourer (`LABOUR`), with a kind note.
11. **Emotional flow (the owner audited this; keep it):** the Calculator asks every question (Your numbers, Your money today, Life checklist, Insurance), then offers “See my result” and “See the details after you retire”; the Details tab ends with “See my result”. The Summary shows the result before Save/Share. Each result opens with the verdict sentence. Don't pile on: amounts above take-home pay get `over.pay` (or `over.payUp` once on track); the “never shrinks” amount, the slower-growth option and the rainy-years fix only show once the plan works; “Keep investing?” shrinks to one line when it doesn't apply; next-step suggestions never cut retirement spending by more than half. Kind words match the level (`cheer.t` for Not on track, `cheer.ok` for Close, but fragile), appear once per screen, and come with a “what's going well” line; several “Needs attention” items get a “Start here” top three.

## Gotchas
- **Ad blockers:** never start a class or id with `adv`, `ad-`, `ads`, `banner` or `sponsor`. Ad-block lists (EasyList, built into Edge and others) hide them; `.advtop` once made the rank vanish on phones. The rank block uses `rpg…` names.
- **Rows you can add:** other income (`in<N>…`) and one-off amounts (`on<N>…`) are built by `buildRows()`; their counts sit in the hidden inputs `nInc` and `nOne`, so saves and plans remember them. `rowCount()` reads older saves that always had 3 rows.
- **Amounts shown:** actual future amounts are the default (`ui.unit = 'cash'`); a saved "today's prices" choice is kept only when `ui.unitSet` says the person picked it.
- **Saved data:** `localStorage` keys are `paying-in-stop-v4` (inputs and UI state) and `paying-in-plans-v1` (saved plans). Bump the version if the saved shape changes.
- **Inside claude.ai:** `window.claude.use('downloads')` provides saving, and `navigator.share` is blocked. Standalone, `saveBlob()` uses a normal download link and Share uses `navigator.share`. `IN_CLAUDE` switches between the two.
- **Sharing needs a fresh tap:** `navigator.share` must be called directly from the tap, before any `await`. That's why `scheduleImage()` pre-builds the PNG. Shared images are always the short, money-free one (`buildImage(true, true)`); the short image is tall (720px) and leaves out the Your future table; the full image is landscape (1600px, three columns: adventurer, At a glance, Your future).
- **Market test growth:** `monteCarlo()` reads the growth rate as the typical compound yearly growth (draws centred v²/2 higher), so average years end close to steady growth. Don't undo that without changing `m.p8`.
- **Installable app:** `manifest.webmanifest`, `sw.js` and `icons/` make the hosted page installable and offline-capable. `sw.js` is network first; add any new file the page loads to `CORE` there and bump `VERSION` when that list changes. It registers only over http(s) and never inside claude.ai.
- **Two people:** `blendGrowth()` in `parse()` folds the partner's growth and ups and downs (only when “Same growth as yours”, `pSame`, is unticked) into one growth rate and one volatility per phase, so the rest of the model stays single-pot.
- **Laptop layout (1000px and wider):** each tab has a two-part wrapper in `index.html`: `calcgrid` (`calcside` Your numbers, `calcmain` the other questions), `detgrid` (sticky `#tocDet` menu, `detmain`) and `sumgrid` (`sumside` adventurer, At a glance and sharing; `summain` the checks). Below 1000px they stack in the same order, so phones are unchanged. Grid columns use `minmax(0,1fr)` so long Thai options can't push the page wider than the screen.
- **Market test speed:** the market test and the `payFor()` searches are the slow parts. Keep them in the delayed job in `render()`, never in the instant part.
