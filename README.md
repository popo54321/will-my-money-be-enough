# Will My Money Be Enough?

A friendly, gamified money planner for a phone. Eight quick questions give a first answer: how long your money could last after you stop work. A few more reveal which of 30 adventurers you are, and what to do next.

- **My plan:** your numbers in boxes you tap to change, the chance your money lasts to 100, checks at 70, 80, 90, 100 and “never runs out”, and three ways to a better chance. Trying a change never touches the plan until you keep it.
- **My details:** everything else, such as a pension, big costs, a partner, debts, home, insurance, growth, fees and settings.
- **My level:** your adventurer, both ladders, what to do next and why you’re at this level.
- **Where the money is:** 14 ready choices from bank savings to Bitcoin, your own percentage, or as many places as you like, each with its own amount, monthly top-up and rule for when to stop adding.
- **A weak plan** gets a different first page: how many years are covered so far, the next step, and small things that help.
- **Journeys:** several named plans, kept on the phone, with a copy you can save and load. Six themes; Finance is the usual look.

- **Thai and English:** chosen on the first page, and changed with the button at the top of every page after that. The answers and the page you’re on stay as they were.

It’s for fun and exploring, not financial advice. The maths is real, but it runs on guesses about the future that the user chooses.

> The Money Tracking app (https://popo54321.github.io/Money-Tracking/) has a built-in copy of this calculator. New work happens here first and is copied over once it’s ready.

## Run it

No build step. Serve the folder with `npm start`, or host it anywhere static (GitHub Pages serves `main`). Over HTTPS it can be added to a phone’s home screen and works offline (`manifest.webmanifest`, `sw.js`).

```bash
npm install                      # first time only
npx playwright install chromium  # first time only, for the browser test
npm run check                    # every text the page uses exists, in both languages
npm test                         # the check, the maths, and the walks through the page
```

## Files

| File | What it holds |
|---|---|
| `index.html` | The three pages, plus the parts that open in a sheet (`#stash`) |
| `js/app.js` | Inputs, the steady-growth model, levels and quests, the page itself |
| `js/sim.js` | The market test: 10,000 futures, splits and stop rules |
| `js/places.js` | Growth and bumpiness for each place, with sources |
| `js/i18n/en.js`, `th.js` | Every piece of text, in English and Thai |
| `themes/th.js` | The adventurers’ names and fun lines in Thai |
| `themes/loader.js` | Picks the language and the theme before the page starts |
| `themes/lines.js` | One fun line per level and theme, never about money |
| `js/icons.js`, `themes/` | The adventurers, and the six themes that change words, colours and pictures |
| `css/app.css`, `css/styles.css` | The page’s layout; the shared pieces and colour looks |
| `fonts/` | Nunito, and Noto Sans Thai Looped for Thai letters (both under the SIL Open Font License) |
| `tests/` | The text check, the maths check and the browser walks |

Chart.js 4.4.1 (jsDelivr) and html2canvas 1.4.1 (cdnjs, only when saving an image) load from the internet.

## How the maths works (short version)

- **Market test:** 10,000 made-up futures, always the same ones. Each year’s growth is (1 + typical growth) × e^(ups and downs × a random draw), so typical growth stays exact and no year can lose more than everything. The chance is the share of futures where the money lasts to 100, with anything to leave. Shown rounded down to one decimal, never above 99.9%.
- **Passing a check** takes at least 75% of futures. Your future climbs by age: 70, 80, 90, 100, never runs out, then savings that never shrink at 5 times the spending. The adventurer uses four rungs of it: before 70, 70, 80 and 100.
- **Several places:** each has its own good and bad years; related ones mostly move together. How closely is our own rounded estimate (`C` in `js/places.js`). No rebalancing. After you stop work the page uses one calmer mix.
- **Stop rules** (an age, an amount in today’s prices, or a number of units) are checked once a year; that money then goes to another place or to spending.
- **A cost before you stop work that the money can’t cover** counts as running out that year.
- **“How much is enough”** marks where 1% more starts to cost over twice what it did over the first 10%. **“When can I stop”** is the first birthday where carrying on adds under 5% and stopping still leaves 75%.
- **Fund fees:** each place has a typical yearly fee (`f` in `js/places.js`, `f2` after stopping), used until someone types their own. Gold, Bitcoin and the bank have none. Tax isn’t counted unless typed; the page reminds people.
- **Growth guesses** are the typical case, before inflation: between the long-run record and today’s forecasts. They aren’t lowered to be safe, because the 10,000 futures already add the bad years. Bitcoin starts at 6% a year with swings of 70%; its history is too short to support any figure, and the page says so.

## Privacy

Everything stays in the user's browser (`localStorage`). Nothing is sent anywhere. The shareable image deliberately leaves out the amounts needed to level up, and a tick box leaves out every money amount.

## Known issues and next steps

- **Not in Money Tracking yet.** `scripts/sync_retire.py` there needs updating for this layout first. The app’s “Use Investments & wealth” button copies every holding; it should let people pick which ones are for retirement.
- **Older iPhones** may clear a website’s data after about a week unused; adding it to the home screen avoids that.
- **Share inside claude.ai** is blocked by the viewer, so only the save buttons show there.
- The figures for Thai shares come from a newspaper report of the stock exchange’s research; replace them with an official source when there is one.
