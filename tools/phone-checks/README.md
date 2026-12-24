# Phone checks

Scripts that open the app at phone size in a browser, tap through it and read what it shows. They need nothing installed: a cloud
session has Playwright (a library that drives a browser by script) and Chromium (the browser). They do not replace a look on a real
iPhone: say so when reporting.

## Did a change touch only the pages it should? (`compare.js`)

    npx expo export --platform web --output-dir <scratchpad>/old     (before the change)
    npx expo export --platform web --output-dir <scratchpad>/new     (after it)
    node tools/phone-checks/compare.js <scratchpad>/old <scratchpad>/new

It opens every entry's page in both builds with the same made-up runs (and each Skill's Results page, from a session in progress) and
prints each line of text found in only one of them. All 141 entries take about a minute. A third argument limits it to names that
match: `compare.js old new "J3|El Presidente"`. It reads text only: look at pictures and charts yourself. Pass/fail standards get
saved strings, Skills get reps with tapped hits; a new kind of saved field has to be added to `runsOf` or `session`.

## Did a change to the shared session touch only the Skills it should? (`sessions.js`)

    node tools/phone-checks/sessions.js <scratchpad>/old <scratchpad>/new

It opens every Skill's session in both builds, part by part: the New session page, rep 1 with times on, and rep 2 after Next rep. It
prints the pages whose text differs. All 32 Skills take under a minute; a third argument limits it to names that match.

## Checking one page by taps (`kit.js`)

    const { chromium, appData, serve, openApp, openEntry, typeNumber, wait, pageText, savedRuns } = require('./kit.js');
    (async () => {
      const server = await serve(process.argv[2], 8795);            // the folder of a web export, or of the live copy's files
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
  keys, `scale: 1` for quick screenshots that only you look at.
- Pages stay open behind each other, so take the last match (`.last()`, `lastIndexOf`). Escape closes the page on top.
- `page.errors` lists errors in the page, `server.missing` files the app asked for and did not get. Both should be empty.
