# Phone checks

Scripts that open the app at phone size in a browser, tap through it and read what it shows. They need nothing installed: a cloud
session has Playwright (a library that drives a browser by script) and Chromium (the browser). They do not replace a look on a real
iPhone: say so when reporting.

## Did a change touch only the pages it should? (`compare.js`)

    npx expo export --platform web --output-dir <scratchpad>/old     (before the change)
    npx expo export --platform web --output-dir <scratchpad>/new     (after it)
    node tools/phone-checks/compare.js <scratchpad>/old <scratchpad>/new

It opens every entry's page in both builds with the same made-up runs (and each Skill's Results page, from a session in progress, with
every row of What to work on and What to watch for opened; a Skill with parts: its first part's) and prints each line of text found in
only one of them. All 140 entries take about a minute. An entry it is not sure to have read whole is named "could not be read". A third argument limits it to names that
match: `compare.js old new "J3|El Presidente"`. It reads text only: look at pictures and charts yourself. Pass/fail standards get
saved strings, on par times or (Gateway) with each string's hit factor, Skills get reps with tapped hits, from two distances or on two
kinds of mover in turn; a new kind of saved field has to be
added to `runsOf` or `session`. A new drop-down on the New session page goes into `choices` in `sessions.js` and `rep-pages.js`.

## Did a change to the shared session touch only the Skills it should? (`sessions.js`)

    node tools/phone-checks/sessions.js <scratchpad>/old <scratchpad>/new

It opens every Skill's session in both builds, part by part: the New session page, rep 1 with times on, and rep 2 after Next rep. It
prints the pages whose text differs. All 31 Skills take under a minute; a third argument limits it to names that match.

## Did a change move anything on the pages where hits are entered? (`rep-pages.js`)

    node tools/phone-checks/rep-pages.js <scratchpad>/old <scratchpad>/new <scratchpad>/pictures Skill

It takes a picture of the whole page, before any tap and after one, in both builds, and compares them pixel by pixel: `sessions.js` compares
words only, and with nothing tapped. The pictures that differ are saved in the third folder. The fourth argument is one of the three
parts it can be run in, `Skill` (the rep page of the 28 Skills whose hits are tapped, about a minute), `Classifier` (the scorecard of the 63
classifiers, about 70 seconds) or `Scorecard` (the first scoring page of the 46 other scored entries, 40 seconds), or a name to look for.
Each picture is taken once the page has stopped changing, so a button fading in does not count as a difference, nor
does one brightness step in 255, which a busy computer can put between two pictures of the same page and no eye can see.

## Is a time judged only once it is typed? (`typing.js`)

    node tools/phone-checks/typing.js <scratchpad>/new wait
    node tools/phone-checks/typing.js <scratchpad>/new save

The first half types a time key by key on the first scoring page of every scored entry and compares the page's words with before: nothing
may change before the time has its hundredths; then the page judges it, and says the same after Done. A time typed over it waits again
until its box is left. The second half enters a run on 14 kinds of scorecard twice, with every time left half typed and with Done after each:
the same must be saved. It also fills a time in from the first shot and the splits, and types a time after a miss. A minute and half a
minute; they can run side by side, and anything else in place of `wait` is a name to look for. Run it after any change to a scorecard or
to the number boxes. A page that judges a time needs `useTyping` (`src/components/NumberPad.tsx`).

## Does the keypad open on every number box? (`boxes.js`)

    node tools/phone-checks/boxes.js <scratchpad>/new

It taps the number boxes on one page of each kind (Score a run, a Skills rep, Edit from History, the range plan pages) and checks that
the app's keypad comes up. Half a minute. Run it after any change to how pages open: two pages that open together can leave the one
behind holding the cursor, and then nothing can be typed on the one on top. A new kind of page with number boxes goes into `KINDS`.

## Does a box for words stay above the phone's keyboard? (`keyboard.js`)

    node tools/phone-checks/keyboard.js <scratchpad>/new

A browser on a computer has no keyboard on its screen, so the script plays an iPhone's: it covers the lower part of the page a moment
after a box gets the cursor. It taps every box for words on one page of each kind, low on the screen and right after the app's keypad was
used, on two sizes of phone, and checks that the box is in view above it, that a number box tapped next is too, and that the page is as
before when the keyboard goes. Under a minute; a second argument limits it to pages whose name matches. A new kind of page with such a
box goes into `PAGES`. The real keyboard only shows on an iPhone: ask the user to try one box.

## Does an edited Skills session keep everything? (`edits.js`)

    node tools/phone-checks/edits.js <scratchpad>/new

It opens 34 kinds of saved Skills session with Edit and saves each twice: as it is, and after opening rep 1 and tapping Save rep. What
is saved must be what was there, or what the kind's fourth item says: `opened` for what the app changes as it opens (hits scored by an
older rule), `again` for what a rep opened and saved again changes. About a minute and a half. A new saved field, or a new choice on the New session page, goes into `KINDS`.

## Does an edited scorecard run keep everything? (`scorecards.js`)

    node tools/phone-checks/scorecards.js <scratchpad>/new tapped
    node tools/phone-checks/scorecards.js <scratchpad>/new typed

It enters and saves one run on each of 29 kinds of scorecard, then opens it with Edit and saves it again: as it is (nothing may change), with
its last string's hits tapped again (the other strings' hits must stay), and with "How do you want to score?" changed (the hits must come
along). The twelve kinds with tapped hits and the seventeen typed ones take a minute each and can run side by side; anything else in place of
`tapped` is a name or a kind to look for ("par times|one time"). Run it after any change to a scorecard. A new kind of scorecard goes into
`KINDS`, and so does a kind saved the old way (`old`: the fields it did not have yet; `untimed`: a points run from when its time could be left
out) when a saved field is new. `turned` is for a standard
whose strings are listed the other way round since (the Billy Drill, 25 yards first): each string must come back at the distance it was shot
from. `choose` picks options on the first string (a holster, a tier, a distance): use the ones that change the time, because the saved time
then holds more than was typed. `press` turns a switch on there, `misses` types two misses on a one-time form. A card scored on points with a
time limit does not save a run over it before its late shots are counted: give it `times` inside its pars. `waits` also checks that, and that a
run with nothing entered is not saved.

## Can a run be saved that should wait? (`empty.js`)

    node tools/phone-checks/empty.js <scratchpad>/new Classifier
    node tools/phone-checks/empty.js <scratchpad>/new Scorecard

It opens every scored entry, and a made-up drill of your own of each kind (time, points, hit factor, pass/fail), and tries to save it twice:
with nothing entered, and with hits but no time. Neither may be kept, but for your own points drill, which has no time limit. The 63
classifiers and the 50 others take a minute each and can run side by side; anything else in the last place is a name to look for. Run it after
any change to a scorecard, and before sending a scored entry for approval.

## Checking one page by taps (`kit.js`)

    const { chromium, appData, serve, openApp, openEntry, typeNumber, wait, pageText, savedRuns } = require('./kit.js');
    (async () => {
      const server = await serve(process.argv[2], 8795);            // the folder of a web export, or of the live copy's files; 0 takes any free port (server.port)
      const browser = await chromium.launch();
      const page = await openApp(browser, 8795, { runs: [] });      // runs: saved results to start with, newest first
      await openEntry(page, appData().entries.find((entry) => entry.name === 'Practical Accuracy'));
      await page.getByText('Start a session', { exact: true }).last().tap();
      await wait(page, 500);
      console.log((await pageText(page)).slice(-400), page.errors, server.missing);
      await browser.close();
      server.close();
    })();

- `tapHit(page, right, up)` taps the open target, in cm from the middle of the A zone (right to about 0.3 cm); `typeNumber(page, '2.40')` types on the app's
  keypad after a number box was tapped; `pick(page, 'Distance', '10 yd')` chooses from a drop-down; `savedRuns(page)` gives what was saved.
- `openApp` options: `device: 'iPhone SE'` (320 wide) as well as the usual iPhone 13 (390 wide), `timezone`, `store` for other saved
  keys, `scale: 1` for quick screenshots that only you look at, `size: { width: 402, height: 874 }` for a page as tall as the whole
  screen (the home-screen app), `init: [run, value]` for a function to run in the page before the app.
- Made-up saved hits (`tapHits`, a rep's `hits`) are in cm on the target: the middle of the A zone is about x 22.5, y 34.
- Pages stay open behind each other, so take the last match (`.last()`, `lastIndexOf`). Escape closes the page on top.
- `page.errors` lists errors in the page, `server.missing` files the app asked for and did not get. Both should be empty.
