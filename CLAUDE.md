# Notes for Claude Code

> English and Thai. This is where the calculator is worked on. Money Tracking has a built-in copy in English: after a change here, run its `scripts/sync_retire.py` and release it there.

## What this is
A static, no-build web app: plain HTML, CSS and JavaScript. Read `README.md` first.

## Commands
- `npm run check`: every text key the page uses exists, and Thai has every English text with the same {placeholders}. `npm test`: that, the maths against slow month-by-month sums, and the walks through the page.

## The owner’s decisions
- **All 30 levels, adventurers, quests, themes and their names stay.** Layout may change; features may not disappear.
- **Goal is 100**, with checks at 70, 80, 90, 100 and never. No live-to setting. A check passes at 75%. The ages before 100 are steps that count, because most people don’t live to 100: never call a plan “not on track” for missing 100. `futState()` gives the step; the adventurer’s four rungs are before 70, 70, 80 and 100 (`rlOf()`), the same for everyone. Doing better (working longer, saving, earning, holding more cash) must not lower a level; a walk checks it.
- **People who don’t plan to stop** give the age they may not be able to work (`lastWork`); the plan is tested from there and they get a normal level. Level 0 is only for them having nothing saved and adding nothing.
- **Already stopped:** the money grows like the place it’s in now (`here`), and nobody is told to work, save more or stop later.
- **Saved plans:** `gv` marks which growth guesses a plan was saved with. Raise `GUESSES` when the guesses change; plans are updated once and typed numbers are never touched after that.
- **A partner whose money grows differently** is a second lot of money in the test; use `vary()` and `amountFor()` for any change, never the old blended rate.
- **The answer** on My plan (the owner's choice, 26 December 2026, for people who find percentages hard): one plain sentence first (`say()`), then how many futures out of ten and when the money usually runs out in the rest, buttons for 70, 80, 90 and 100, the graph, and the exact chance small at the end. No dots or little people for the futures; the owner found them worse. Say “your money lasts”, never “survive”. Fractions never sound better than the chance (`outOf()`), and “years to notice and adjust” shows only when the money lasts 10 years or more after work stops. The step list with “Never” is under “Chance at each age”. Under 50% keeps its own encouraging text.
- **The savings graph** (`graph()`, `S.curve()`): the middle line, ten steps of shade from the worst and best 1 in 100 in to the middle, and an orange strip under the line for the futures that have run out, so the shade meets the orange. In today’s prices, on a plain scale. It uses all 10,000 futures, 2,000 while trying a change. “How much is enough”, “What if I stop adding money?” and “What if I stop work at another age?” sit under it, and the last two always show, whatever the chance: the owner couldn’t find the first one when it only showed at 75% or more.
- **Growth rates** show as X.XX% (`pctG()`), chances as XX.X% (`pc()`).
- **Fees:** blank means each place’s typical fund fee (`feeAuto`), a typed one (0 too) replaces them all. Tax is only a reminder.
- **Speed:** a plan with stop rules is the slowest case. Get amounts from `required()` (every chance at once), never by searching with `run()`, and recalculate only after a pause in typing.
- **10,000 futures, one decimal, never 100%** (99.9% at most). If a real phone lags, drop `PATHS` in `js/sim.js` to 1,000.
- **It must be obvious where to type.** Numbers sit in boxes at the top of My plan. First visit is **one test**: theme, eight questions, then three pages about the month, life and insurance (`ui.flow`), then who they are, then the plan. Never split it into two tests again. It can’t be left halfway for an early answer (closing the page keeps the place). Only plans from before this have “Finish later” and the “Carry on” button at the top.
- **People who finished are never asked again.** Numbers saved by the old version count as finished.
- **A weak plan (under 50%) is encouraged, not graded:** years covered first, real chance still visible, never “save double” first.
- **Each level says three separate things:** a fun line per theme (`themes/lines.js`, never about money), one encouraging line per level (`mv.*`, never a claim about someone’s money), and their real numbers (`realLine()`). Names and pictures stay.
- **What comes first:** a month that doesn’t balance, then expensive debt (`firstThing()`), then earning more and saving the extra (`openEarn()`; it leads with 10 or more years of work ahead, otherwise working longer does), then adding more. Never ask for more than someone has spare, and never tell a retired person to work or save more.
- **Finance is the usual theme** (`financial`, called Classic until the owner renamed it); the original look was removed at the owner’s request.
- **The third page is “Who am I?” (ฉันคือใคร),** renamed from Quests by the owner. No “quest”, “mission” or ภารกิจ in any theme: every theme uses the same plain words from `en.js` and `th.js` for what to do next.
- **Commas** go in while an amount is typed, in every amount box (`COMMAS`, `commas()`), not only after leaving it. A new amount box outside `data-money` has to be added to `COMMAS`.
- **Large text:** `measure()` sets `html.big`; everything then stacks.
- **Wording:** plain British English, short and specific, no sayings, no praise that isn’t earned. Say savings, add and stop work (not pot, invest, retire).
- **Places:** the growth guess is the middle case and is never lowered to be safe (the futures add the bad years), never rank them, never suggest switching in a quest. Bitcoin starts at 6% a year, the owner's choice; growth is always before inflation, which is taken off once in the model.
- British, plain English. Every visible text goes through `t('key')`, in both `js/i18n/en.js` and `th.js`. No jargon (“pot”, “today’s prices” need a plain hint).

## Thai
- **Language:** `themes/loader.js` picks it (saved in `paying-in-lang-v1`; `?lang=th` in a link picks it once), loads `js/i18n/th.js` and `themes/th.js`, and makes `window.MMA.text`. People with numbers from before Thai existed stay in English; new people get their phone’s language. `langBtn()` and `pickLang()` reload the page and come back to the same place (`comeBack()`).
- **Written, not translated.** Follow the owner’s write-like-a-human-thai skill. Any change to an English text needs the Thai one too.
- **Words a panel of seven simulated Thai readers settled on:** title เงินเราพอไหม?; stop work หยุดทำงาน (not เกษียณ, which appears once in the second question); เงินเก็บ (not เงินออม or พอร์ต); เก็บเพิ่มเดือนละ, หยุดเก็บเพิ่ม always in full; พอใช้ถึงอายุ {a}, never อยู่ได้ถึง; น่าจะ only for the 75% test, อาจ elsewhere; ช่วงแย่, กลางๆ, ช่วงดี (never ดวง); ราคาวันนี้ and ยอดในอนาคต (never ตัวเลขจริง); ดีแล้ว, พอได้, ควรดู (not พอใช้, which clashes with “money lasts”); แผน, ตัวละคร, เลเวล; เท่าไหร่. No ครับ or ค่ะ, and “คุณ” only when someone else is in the sentence. “เรา” is the page, except in the title.
- **Slang (the owner’s rule):** lively slang is welcome, such as กินแซ่บ. In the Finance theme (การเงิน) and every text all themes share, everyone of any generation and background must understand it: no ภาษาลู and no slang from one group, fandom or game. The other five themes may use the slang of their own world, so Queen Bee is **ตัวแม่**, with มงลง, จึ้ง and เริ่ด. Cheeky is fine (กลิ้งขี้), and so are gendered jokes (หล่อเฉย). It goes in the fun lines, level names, a few encouraging lines and success messages. Never near results, chances, debt, insurance, illness, death, investments, form questions or people having a hard time (`mv.0`–`mv.3`, `mv.8`–`mv.10`).
- **Example numbers** in Thai are ten times the English ones, because 1,500 a month means nothing in baht (`example()`).
- **Thai facts:** money for parents is in the spending hint; public healthcare names บัตรทอง, ประกันสังคม and สิทธิข้าราชการ; พ.ร.บ. isn’t car insurance; income protection isn’t ประกันชดเชยรายได้; no scheme names or phone numbers nobody has checked.
- **Layout:** Thai needs taller lines and no letter spacing (`:lang(th)` in `css/app.css`). Sentences are joined with a wider space, because Thai has no full stops. The loader keeps a few words from being split at the end of a line.

## Where things are in `js/app.js`
- `parse()` → `settle()` (several places: totals from “saved” and “added a month”, shares from the split) → `makeModel()`/`run()` (steady growth, month by month) and `market()` (`js/sim.js`).
- `vary(p, {X, retire, spend})`: always use it to change a plan, never `Object.assign`, or a split keeps old growth.
- `render()`: everything for the saved plan. `later()`: slow parts, cancelled by the next render (`token`). `trial`, `runTrial()`, `levelOf()`, `useTrial()`: trying a change.
- `openSheet()`, `openPane()`, `closeSheet()`: one sheet at a time; panes live in `#stash` and move in and out, so ids always work.
- `STEPS`/`drawStep()`: first questions. `SETS`/`drawSet()`: the adventurer’s three sets, which borrow the fields from My details.
- Journeys: `paying-in-journeys-v1`. The open one is also in `paying-in-stop-v4`, as before. The example is never saved.
- `buildImage()` strips `details`, `button`, `.privrow` and quest amounts: the shared picture must never show what it takes to level up.

## Gotchas
- Never start a class or id with `adv`, `ad-`, `ads`, `banner` or `sponsor`: ad blockers hide them.
- Names the page gives by itself (“My plan”) are saved as text: `OWN` and `named()` show them in the language in use, so keep `OWN` the same as the text files.
- `js/sim.js` works a year at a time; `tests/sim.mjs` checks it. The first 1,000 futures and the seed match older versions.
- Inside Money Tracking the page gets `?look=` and `?skin=` (`IN_APP`): English only, no language, theme or look buttons, no service worker. It talks to the app through `window.parent.mtCalcHost` (`HOST`): `saveFile`, `shareFile`, `holdings()` and `demo` (the app’s tour: example numbers, nothing read from or saved over the person’s own).
- **Investments from the app** (`openApp()`): `holdings()` gives each one on its own as `{id, name, value, monthly, kind, by, mine}`. `mine` is this person’s own part of one owned together: the whole account counts unless they pick “only my part” (the owner’s choice, 26 December 2026), kept in the split as `mine: 1`. They become parts of the split with `src` (the id) and `n` (the name), so an update changes only the values and keeps the kind, growth, monthly amount and stop rule. The website and the app share storage on the same phone, so never write the language from inside the app.
- `settle()` joins parts in the same kind of place with the same growth and no stop rule, because they move together; `h.part` is the row it came from.
- `sw.js`: add new files to `CORE` and raise `VERSION`. Only touch caches starting `wmmbe-`; Money Tracking shares the site.
- `navigator.share` must run straight from the tap, so the picture is built ahead of time (`scheduleImage()`).
- Text needs 4.5:1 and controls 3:1 in all 14 looks; tap targets 44 px.

## Po's rules for every AI (updated 29 December 2026)

The full guide is `PO-WORKING-GUIDE.md` in the private repository `popo54321/central-working-memory-for-ai`. Read it first if you can open it. If you can't, these are the core rules. This project's own rules win where they differ.

- **Keep `PROJECT-REPORT.md` up to date** in the same pull request or push as the work: what was asked, added, changed, removed and kept, each decision with its reason, what was checked and what wasn't. Newest first. Never guess a reason.
- **Don't wait for permission on technical work.** Po gave it for every project on 29 December 2026: code, commit, pull, push, open and merge pull requests, build the Android APK, put the new version live and check it. "They should just do it right ahead instead of pause and wait for me." Fix failing tests before you merge. Talk to him about the design, the look, what gets built and how it works, and ask before anything that costs money, affects other people or can't be undone. If only he can do a step, finish the rest and put that step at the top of your last message. This replaces older notes here that say to wait for his word before merging or building.
- Po is he/him.
- Finish the whole job. Look things up before asking. Ask in one numbered list, each with your suggestion.
- Show a big design and wait for a yes. Do fixes and small changes straight away.
- Done means a new person can use it, live, on a phone and a computer. Say what you didn't check.
- Before designing or moving anything, read `DESIGN-PRINCIPLES.md` in the same repository. In short: what is used most stays whole and near the top; what people look for always shows; controls go by the thumb and beside what they change; the answer comes first; it looks like its subject, not like software; warm, soft light colours and no dark mode, unless people stare at it for a long time; a redesign loses no feature; a complex app is made shorter by arranging it, never by thinning it out.
- When one fault is found, look for every fault like it and add a test.
- Everyday words, no jargon on its own. British English, metric, no praise or filler.
- No secrets, emails, real money amounts, birth details or health details in the repository. No AI model names.
