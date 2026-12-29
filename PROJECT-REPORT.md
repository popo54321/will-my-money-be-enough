# Project report: Will My Money Be Enough?

What was asked, decided, added, changed, removed and kept in this project, from the first day. **Update it in every pull request or push** (the rule is in `CLAUDE.md`). To catch up, read as far as "Complete log"; the log is for looking things up.

## What this project is

"Will My Money Be Enough?" is a friendly, game-like money planner for a phone. One short test, 11 pages long, estimates how long someone's money could last after they stop work. It gives them one of 30 "adventurer" levels and suggests what to do next. It runs in the browser in English and Thai, and nothing typed is sent anywhere. It is for exploring, not financial advice.

- **Live at:** https://popo54321.github.io/will-my-money-be-enough/
- **Built with** plain HTML, CSS and JavaScript, with no build step. Start with `README.md`, then `CLAUDE.md` for the owner's decisions.
- **Related project:** Money Tracking contains an English copy. Changes are made here first, then copied there.

*How to read this report: it was put together afterwards from commits, pull requests and project files. Most instructions were given in chats that aren't stored here, so a decision is marked "owner" only where the project says so.*

## Where it stands now

As of 26 December 2026:

- **Live:** the redesigned planner, last changed on 26 December. There are no version numbers or releases.
- **Unmerged work:** none. All earlier pull requests were merged. Three old branches remain, but their work is in `main`.
- **Money Tracking** has this version from its release 1.35.2.
- **Known limits:**
  - Not tried on real iPhones or Android phones when the redesign and the Thai version were made (PRs #2, #15).
  - Older iPhones may clear a website's data after about a week without use, unless it's on the Home Screen (README).
  - Figures for Thai shares come from a newspaper report, not an official source (README).
  - Charts and saved pictures need two files from the internet (README).

## Latest changes

Newest first. Every pull request or push adds an entry here, with what was asked, added, changed, removed and kept, the decisions and their reasons, and what was and wasn't checked.

### 2026-12-29: Technical work never waits for Po

- **Asked for (Po):** AIs should do the coding, merging, building and other production work "right ahead instead of pause and wait for me". He asked for this rule in every project.
- **Changed:** the block "Po's rules for every AI" in `CLAUDE.md` is now the newest shared version. It adds this standing permission and a short summary of his design rules.
- **Kept:** the app and this project's own rules. Money, other people and anything that can't be undone still need his yes.
- **Checked:** only `CLAUDE.md` and this report changed.

### 2026-12-26: Commas while typing

- **Asked for:** amounts were hard to read while typing, because the commas only came after leaving the box.
- **Added:** commas as you type, in every amount box: the first test, the month page, trying a change, several places, investments from Money Tracking, and My details.
- **Changed:** deleting next to a comma takes the digit before it. The cursor stays where it was.
- **Removed:** nothing.
- **Kept:** ages and percentages, which don't need commas.
- **Decisions:** done in every amount box, not only the two in the owner's pictures, because they all had the same fault.
- **Checked:** all tests, with a new walk that types in the boxes. **Not checked:** real phone keyboards.

### 2026-12-26: "What if I stop" is always easy to find

- **Asked for:** the owner thought "what if I stop at age X" had disappeared and couldn't find it on their plan. Its row under the graph showed only when stopping early still left a 75% chance, and theirs was lower.
- **Added:** "What if I stop work at another age?" under the graph, which opens the slider behind "I stop work at". A walk checks both questions on a strong, a middling and a weak plan.
- **Changed:** "When can I stop adding money?" is now "What if I stop adding money?" and always shows while money is being added. Its slider moved to the top of the page and gives the chance of lasting to 100 for the age picked, from the same test as the plan; before, it only gave amounts on steady growth.
- **Removed:** nothing. The note about the mark on the chart hides when there's no mark.
- **Kept:** the 75% rule for suggesting an age to stop, and its mark on the graph.
- **Decisions:** always showing both questions was suggested to the owner, who then sent a picture showing they couldn't find them; built as a fix.
- **Checked:** all tests, English and Thai, light and dark, in a browser at phone size. **Not checked:** real phones.

### 2026-12-26: A plain answer and a shaded savings graph

- **Asked for:** a graph that shows where the 10,000 futures gather and spread out, for people who don't understand percentages: "20% of not lasting" felt much scarier than it should.
- **Added:** a sentence at the top of My plan ("Your money will probably last to 100"), how many futures out of ten that is, and the age the money usually runs out in the rest. Buttons for 70, 80, 90 and 100 change it. The graph has ten steps of shade and an orange strip for futures that have run out. New checks compare the words, the chance and the graph with each other.
- **Changed:** the exact chance is small, at the end. The shade now covers 98 of every 100 futures; before, 80. The graph uses all 10,000 futures, before 4,000, because the outer edge rests on few of them. Tapping the graph gives the middle and the range half the futures fall in.
- **Removed:** the big percentage, the line about bad years (it gave a second run-out age that clashed with the sentence) and the "bad to good run" key.
- **Kept:** every chance and the test behind it, the list of steps with "Never" (now under "Chance at each age"), and the encouraging text for plans under 50%.
- **Decisions:** the stepped shade, the orange, no dots, and seeing a prototype first (owner). The shade was widened after the owner asked why there was a gap above the orange: the worst 1 in 10 weren't drawn. Fractions say "almost" or "more than" when they aren't close, so they never flatter.
- **Checked:** all tests, all six themes in light and dark, Thai, very large text, and a weak plan, in a browser at phone size. **Not checked:** real phones. On a processor slowed to a quarter, drawing the graph took about 0.36 seconds, before 0.13.

### 2026-12-26: Whole account or only my part

- **Asked for:** a choice, for each shared investment brought in from Money Tracking, between the whole account and only one's own part.
- **Added:** "How much to count" on each investment owned together, with both amounts shown. A walk through the page checks it.
- **Changed:** the whole account counts at first. The suggested monthly amount follows the choice unless someone typed their own.
- **Removed:** nothing.
- **Kept:** the choice is saved with the plan, so later updates compare the right amount. Investments that aren't owned together look the same as before.
- **Decisions:** a choice for each account (owner). The whole account comes first because the owner had just asked for the whole sum.
- **Checked:** all tests, with made-up amounts. **Not checked:** real phones. The Thai wording is written but never shows, because Money Tracking uses the English version.

### 2026-12-24: This report

- **Asked for:** a report of all the movement of the project, kept from now on by every AI, and written backwards for everything done so far.
- **Added:** `PROJECT-REPORT.md`; Po's rules for every AI in `CLAUDE.md`; `AGENTS.md`, which points other AI tools to it.
- **Changed:** nothing in the app.
- **Removed:** nothing.
- **Decisions:** the past is written only from what the repository holds. Where no reason was written down, it says "reason not recorded".
- **Checked:** every pull request, release and commit is in the log at the end. **Not checked:** the chats where most instructions were given, because GitHub doesn't hold them.

## The story so far

**1. First planner (20 October).** It began in English, Thai and Chinese, with a retirement calculator, a life checklist and 21 adventurers. Many changes that day were about wording: clearer market terms, Thai names chosen by the owner (2393a07), and an honest note when a very long life made a plan look worse than it was (320de0e, 856ecd4).

**2. Kinder and clearer results (24 to 30 October).** The order of results was reworked so questions come first, the verdict comes next, and bad news doesn't pile up (aebe80b). The page was split into three tabs (c76b6a8). It became installable (69cbbf6), got a proper laptop layout (871c88b), and grew to 30 levels (8f716cd).

**3. Closed (26 November).** The planner had been built into Money Tracking, so visitors were sent there and the old page was kept unlinked (72230b8).

**4. Reopened and redesigned (23 December).** It reopened in English only, with a stress test for any monthly amount (PR #1). A new design, approved by the owner, followed the same day (PR #3): theme first, a few questions, then one plan page.

**5. Testing with invented people (23 December, PRs #4 to #14).** A hundred made-up people were put through the live page, and five auditors checked the sums. This led to fixes for retired people, expensive debt, partners and pensions. About 350 texts were rewritten in plainer English (PR #7), and a savings graph was added (PR #13).

**6. Thai again, one single test, and Money Tracking (23 December, PRs #15 to #20).** Thai came back, written for Thai readers. The two-part test became one. Investments can be brought in one by one from Money Tracking.

## Decisions

| Date | Decision | Who made it | Why | Source | Still in force? |
|---|---|---|---|---|---|
| 24 Oct | Questions first, verdict first, no piling on | Owner (audited it) | So a weak result doesn't overwhelm people | aebe80b | In spirit; the layout has since been replaced |
| 26 Nov | Close and point to Money Tracking | Not recorded | It had moved into that app | 72230b8 | No, reopened 23 Dec |
| 23 Dec | Remove Thai and Chinese | Owner | Reason not recorded | `CLAUDE.md` at 7ed1aec | Partly: Thai is back (PR #15) |
| 23 Dec | Four specialists agree one design, and the owner approves before building | Owner | Reason not recorded | `CLAUDE.md` at 7ed1aec | Done |
| 23 Dec | All levels, adventurers and themes stay; features may not disappear | Owner | Reason not recorded | `CLAUDE.md` | Yes |
| 23 Dec | Aim for age 100, with steps at 70, 80 and 90 that count | Owner | Most people don't live to 100, so missing it isn't failure | `CLAUDE.md`, PR #8 | Yes |
| 23 Dec | Never show 100% | Owner | Reason not recorded | `CLAUDE.md` | Yes |
| 23 Dec | Growth guesses are the middle case | Owner | The 10,000 futures already add the bad years | PR #9, `CLAUDE.md` | Yes; replaced lower guesses |
| 23 Dec | Bitcoin starts at 6% a year | Owner | Its history is too short to support any figure, and the page says so | PR #12, `js/places.js` | Yes; was no growth, then 8%, then 7% |
| 23 Dec | One test that runs to the end | Owner | People had to press a button to find the second part | PRs #17, #18 | Yes |
| 23 Dec | The third page is "Who am I?" and no theme says "quest" | Owner | "Quests" didn't describe the page | PRs #16, #17 | Yes |

## Added

- A stress test, "how much is enough" and "when can I stop adding money" (PR #1).
- Several named plans, up to 10 places for money, and six themes (PR #3).
- Help for debt and for earning more (PR #7), a savings graph (PR #13), Thai (PR #15), and investments from Money Tracking (PR #19).

## Changed

- Test futures went from 1,000 to 10,000 (PR #3).
- Levels climb by age reached, instead of "not on track" (PR #8).
- Financial became Classic (PR #4), then Finance (PR #15).
- Growth rates show two decimals (PR #12).

## Removed or reverted

| When | What | Why |
|---|---|---|
| 20 Oct | The Warlock rank | Replaced by the Faithful Steward (fc62503); reason not recorded |
| 20 Oct | LINE and Weibo buttons | Reason not recorded (a0091d5) |
| 23 Dec | The moving notice and the old page | The planner reopened (PR #1) |
| 23 Dec | Chinese | Owner's request; reason not recorded (PR #1) |
| 23 Dec | Scenarios 1 to 3 | The stress test replaced them (PR #1) |
| 23 Dec | The original look | Owner's request (PR #4) |
| 23 Dec | "Finish later" in the first test | Everyone goes straight to the answer (PR #18) |

## What stayed the same

- Free to use, private, and no build step.
- The 30 adventurers and their names.
- A shared picture never shows the amounts needed to move up a level.
- Plain British English, with Thai written rather than translated.

## Problems found and how they were fixed

| Problem | Fix |
|---|---|
| Ad blockers hid the level, because its code name began with "adv" | Renamed, with a rule against such names (bb790d4) |
| Pull request #2 merged without any file changes | The work went in through #3, 43 seconds later (690a7e7, 2b77302) |
| Five errors in plans split over several places | Fixed, each with a test (PR #3) |
| Debt advice could come after saving advice | Expensive debt always comes first (PR #5) |
| Suggested amounts were wrong when partners' savings grew differently | Two lots of money in the test (PR #10) |
| The test browser lost saved data on about half of reloads | Tests now use a small local server (PR #20) |

## Open questions and next steps

- Try it on real phones, especially in Thai.
- Replace the Thai share figures with an official source when there is one (README).
- Chinese is only in the history before PR #1. Whether it should return isn't recorded.
- After any change here, copy it to Money Tracking and release it there.

## Complete log

Newest first, up to 24 December 2026, made by script from GitHub and the git history. Later work goes under "Latest changes" above.

### Every pull request

| # | Opened | Outcome | Title | Branch |
|---|---|---|---|---|
| [20](https://github.com/popo54321/will-my-money-be-enough/pull/20) | 2026-12-23 | merged 2026-12-23 | Settings heading in the app names only what's there | `claude/gifted-hopper-i64st4` |
| [19](https://github.com/popo54321/will-my-money-be-enough/pull/19) | 2026-12-23 | merged 2026-12-23 | Bring in each investment from Money Tracking on its own | `claude/gifted-hopper-i64st4` |
| [18](https://github.com/popo54321/will-my-money-be-enough/pull/18) | 2026-12-23 | merged 2026-12-23 | The first test runs all the way to the answer | `claude/clever-ramanujan-sebbrr` |
| [17](https://github.com/popo54321/will-my-money-be-enough/pull/17) | 2026-12-23 | merged 2026-12-23 | One test from start to answer, and a page called Who am I? | `claude/clever-ramanujan-sebbrr` |
| [16](https://github.com/popo54321/will-my-money-be-enough/pull/16) | 2026-12-23 | merged 2026-12-23 | Rename the Quests page to My level | `claude/clever-ramanujan-sebbrr` |
| [15](https://github.com/popo54321/will-my-money-be-enough/pull/15) | 2026-12-23 | merged 2026-12-23 | Thai version, with a language button | `claude/clever-ramanujan-sebbrr` |
| [14](https://github.com/popo54321/will-my-money-be-enough/pull/14) | 2026-12-23 | merged 2026-12-23 | How sure is this: say what each number is, and what it's worth today | `claude/dreamy-davinci-2mp4ek` |
| [13](https://github.com/popo54321/will-my-money-be-enough/pull/13) | 2026-12-23 | merged 2026-12-23 | A savings graph on My plan, and earning more shows real chances | `claude/dreamy-davinci-2mp4ek` |
| [12](https://github.com/popo54321/will-my-money-be-enough/pull/12) | 2026-12-23 | merged 2026-12-23 | Bitcoin starts at 6%, and growth rates show two decimals | `claude/dreamy-davinci-2mp4ek` |
| [11](https://github.com/popo54321/will-my-money-be-enough/pull/11) | 2026-12-23 | merged 2026-12-23 | Bitcoin starts at 7%, and each place has a typical fund fee | `claude/dreamy-davinci-2mp4ek` |
| [10](https://github.com/popo54321/will-my-money-be-enough/pull/10) | 2026-12-23 | merged 2026-12-23 | Fixes from five auditors: partner growth, retired people, pensions, levels and saved plans | `claude/dreamy-davinci-2mp4ek` |
| [9](https://github.com/popo54321/will-my-money-be-enough/pull/9) | 2026-12-23 | merged 2026-12-23 | Middle growth guesses, and a real level for people who plan to keep working | `claude/dreamy-davinci-2mp4ek` |
| [8](https://github.com/popo54321/will-my-money-be-enough/pull/8) | 2026-12-23 | merged 2026-12-23 | Levels climb by age, faster with several places, and growth for each place | `claude/dreamy-davinci-2mp4ek` |
| [7](https://github.com/popo54321/will-my-money-be-enough/pull/7) | 2026-12-23 | merged 2026-12-23 | Earning more first, help with debt, and plainer wording | `claude/dreamy-davinci-2mp4ek` |
| [6](https://github.com/popo54321/will-my-money-be-enough/pull/6) | 2026-12-23 | merged 2026-12-23 | Show both sides of Bitcoin: why it's tempting and what it usually does | `claude/dreamy-davinci-2mp4ek` |
| [5](https://github.com/popo54321/will-my-money-be-enough/pull/5) | 2026-12-23 | merged 2026-12-23 | Dear debt always comes first, and long amounts fit while trying | `claude/dreamy-davinci-2mp4ek` |
| [4](https://github.com/popo54321/will-my-money-be-enough/pull/4) | 2026-12-23 | merged 2026-12-23 | Fixes from 100 test people: true texts, debt first, retired people, large text | `claude/dreamy-davinci-2mp4ek` |
| [3](https://github.com/popo54321/will-my-money-be-enough/pull/3) | 2026-12-23 | merged 2026-12-23 | Redesign: first questions, one plan page, places, splits and journeys | `claude/dreamy-davinci-2mp4ek` |
| [2](https://github.com/popo54321/will-my-money-be-enough/pull/2) | 2026-12-23 | merged 2026-12-23 | Redesign: first questions, one plan page, places, splits and journeys | `claude/dreamy-davinci-2mp4ek` |
| [1](https://github.com/popo54321/will-my-money-be-enough/pull/1) | 2026-12-23 | merged 2026-12-23 | Reopen the calculator, English only, with a new stress test | `claude/dreamy-davinci-2mp4ek` |

### Every commit on the main branch (60)

| Date | Commit | What | Files | Lines added | Lines removed |
|---|---|---|---|---|---|
| 2026-12-23 | `81c5776` | Settings heading in the app names only what's there (#20) | 5 | 21 | 5 |
| 2026-12-23 | `6359d11` | Bring in each investment from Money Tracking on its own (#19) | 10 | 205 | 25 |
| 2026-12-23 | `bd193b2` | The first test runs all the way to the answer (#18) | 4 | 17 | 10 |
| 2026-12-23 | `cb09cb4` | One test from start to answer, and a page called Who am I? (#17) | 15 | 125 | 116 |
| 2026-12-23 | `24aeb7f` | Rename the Quests page to My level (#16) | 6 | 21 | 20 |
| 2026-12-23 | `3baeefa` | Thai version, with a language button (#15) | 14 | 2145 | 59 |
| 2026-12-23 | `fc5b6ba` | How sure is this: say what each number is, and what it's worth today (#14) | 8 | 18 | 11 |
| 2026-12-23 | `4cad157` | A savings graph on My plan, and earning more shows real chances (#13) | 8 | 99 | 25 |
| 2026-12-23 | `f268a13` | Bitcoin starts at 6%, and growth rates show two decimals (#12) | 8 | 39 | 35 |
| 2026-12-23 | `a015c34` | Bitcoin starts at 7%, and each place has a typical fund fee (#11) | 9 | 97 | 58 |
| 2026-12-23 | `83306f1` | Fixes from five auditors: partner growth, retired people, pensions, levels and saved plans (#10) | 9 | 221 | 109 |
| 2026-12-23 | `9985e7f` | Middle growth guesses, and a real level for people who plan to keep working (#9) | 10 | 107 | 69 |
| 2026-12-23 | `ef8aab4` | Levels climb by age, faster with several places, and growth for each place (#8) | 11 | 259 | 173 |
| 2026-12-23 | `d6d0989` | Earning more first, help with debt, and plainer wording (#7) | 10 | 464 | 446 |
| 2026-12-23 | `d882258` | Show both sides of Bitcoin: why it's tempting and what it usually does (#6) | 5 | 16 | 5 |
| 2026-12-23 | `633e4c8` | Dear debt always comes first, and long amounts fit while trying (#5) | 5 | 13 | 4 |
| 2026-12-23 | `3de6e15` | Fixes from 100 test people: true texts, debt first, retired people, large text (#4) | 10 | 245 | 73 |
| 2026-12-23 | `2b77302` | Redesign: first questions, one plan page, places, splits and journeys (#3) | 22 | 3412 | 1146 |
| 2026-12-23 | `690a7e7` | Redesign: first questions, one plan page, places, splits and journeys (#2) | 0 | 0 | 0 |
| 2026-12-23 | `7ed1aec` | Reopen the calculator, English only, with a new stress test (#1) | 15 | 940 | 2091 |
| 2026-11-26 | `72230b8` | Point visitors to Money Tracking: moving notice replaces the old app | 8 | 634 | 492 |
| 2026-10-30 | `8f716cd` | Money today in 7 steps with weighted problems; 30 levels and 8 new classes | 10 | 334 | 159 |
| 2026-10-30 | `dc5838a` | New level order: your future sets the band, money today the place in it | 3 | 10 | 7 |
| 2026-10-30 | `7ed4bbe` | Thai: plain words for people with no money knowledge | 2 | 104 | 104 |
| 2026-10-30 | `d7a2474` | Thai: เงินลงทุนตอนนี้ and เงินลงทุนเพิ่มต่อเดือน | 2 | 5 | 5 |
| 2026-10-30 | `ea2b18e` | Full saved image is landscape | 5 | 23 | 10 |
| 2026-10-30 | `985713d` | Tap any adventurer to see how to become it, up or down | 6 | 163 | 6 |
| 2026-10-30 | `871c88b` | Laptop layout: use the width instead of one long phone column | 3 | 39 | 1 |
| 2026-10-30 | `82189d0` | Show what it takes to reach every level, not just the next one | 7 | 157 | 32 |
| 2026-10-24 | `7734b3a` | Your money today: add 'of which car loan' | 5 | 25 | 6 |
| 2026-10-24 | `f4f9ce6` | Home and car loan checks, 'do you really need a car?', plainer pay wording | 9 | 145 | 38 |
| 2026-10-24 | `69cbbf6` | Installable app, partner ups and downs, remaining wording and loose ends | 14 | 149 | 62 |
| 2026-10-24 | `c76b6a8` | Three tabs (Calculator, Details, Result); live to 100; stop slider at the safe age | 9 | 69 | 40 |
| 2026-10-24 | `aebe80b` | Rework the emotional flow of results | 7 | 247 | 88 |
| 2026-10-24 | `d20df55` | Default inflation 3% (about the world average); note cites world and local figures | 5 | 10 | 8 |
| 2026-10-24 | `6f18115` | Scenarios: say ไม่มีวันถึง / Never reached | 3 | 6 | 6 |
| 2026-10-24 | `ff63cf8` | Show After you retire before the stop-adding-money scenarios | 5 | 60 | 49 |
| 2026-10-20 | `6eaf438` | Life checklist: ask whether there's a steady income from work | 6 | 29 | 5 |
| 2026-10-20 | `0ad84c9` | Level 4 becomes เด็กรับงานอิสระ / Young Freelancer, with a new icon | 4 | 4 | 4 |
| 2026-10-20 | `d33bb45` | Partner growth: "Same growth as yours" tick box shows the boxes when unticked | 4 | 14 | 9 |
| 2026-10-20 | `87f69e4` | Partner's own growth rates; Thai proportions say ใน instead of จาก | 5 | 65 | 22 |
| 2026-10-20 | `31564c0` | Note under the growth rates: use your bank interest rate if you don't invest | 4 | 7 | 3 |
| 2026-10-20 | `b567de2` | Add a short image without the Your future table; sharing uses it | 6 | 34 | 24 |
| 2026-10-20 | `d939101` | Tidy CLAUDE.md rule 2 | 1 | 1 | 1 |
| 2026-10-20 | `2b70c9f` | Thai: say มูลค่าวันนี้ instead of ราคาวันนี้ | 2 | 17 | 17 |
| 2026-10-20 | `5c7ca1a` | Add Level 0, The Labourer, for people who never retire | 7 | 39 | 27 |
| 2026-10-20 | `7bf4cd6` | Add "I'll retire when I die"; clearer "stop adding money" wording | 7 | 70 | 39 |
| 2026-10-20 | `6f5d89e` | Plainer market wording, ranks matched to Thai, dynamic live-to suggestion | 7 | 157 | 149 |
| 2026-10-20 | `bb790d4` | Rename the rank block so ad blockers don't hide it | 5 | 39 | 38 |
| 2026-10-20 | `856ecd4` | Honest age-90 note, next-step suggestions, Thai spacing pass | 7 | 267 | 185 |
| 2026-10-20 | `320de0e` | Explain low levels caused by a very long live-to age | 6 | 21 | 4 |
| 2026-10-20 | `d87949d` | Add a kind word under the Rock solid level | 5 | 10 | 4 |
| 2026-10-20 | `a9c1ed6` | Clearer Thai market wording; new Faithful Steward description | 3 | 5 | 5 |
| 2026-10-20 | `fc62503` | Replace the Warlock rank with the Faithful Steward | 5 | 5 | 5 |
| 2026-10-20 | `5ba0de9` | Explain the five future levels in the method notes | 4 | 7 | 3 |
| 2026-10-20 | `a0091d5` | Clearer future figures, top wealth level, image sharing | 7 | 129 | 66 |
| 2026-10-20 | `296d0ec` | Show all levels on At a glance; clear stale follow-up answers | 7 | 93 | 12 |
| 2026-10-20 | `e7537ac` | Add and remove income and one-off rows; show future amounts first | 8 | 104 | 33 |
| 2026-10-20 | `2393a07` | Rename six Thai adventurer ranks | 1 | 6 | 6 |
| 2026-10-20 | `cca71b2` | Add "Keep going forever", the God Emperor and sharing options | 13 | 3620 | 0 |

Commits below sit only on side branches. Many are the original steps of a pull request that was squashed into one commit on the main branch, so they aren't necessarily lost work.

### Commits only on side branches (4)

| Date | Commit | What | Files | Lines added | Lines removed |
|---|---|---|---|---|---|
| 2026-12-23 | `aa5f0bd` | Tests: serve the page over http, as the real site is | 1 | 12 | 3 |
| 2026-12-23 | `3d785dd` | Settings heading in the app names only what's there | 5 | 9 | 2 |
| 2026-12-23 | `7d68525` | The first test runs all the way to the answer | 4 | 17 | 10 |
| 2026-12-23 | `2dc2588` | How sure is this: say what each number is, and what it's worth today | 8 | 18 | 11 |
