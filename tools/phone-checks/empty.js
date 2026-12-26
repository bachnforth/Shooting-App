// May a run be saved that should wait? Every scored entry, and a made-up drill of your own of each kind, is opened and saved twice: with
// nothing entered, and with hits but no time. Neither may be kept, but for your own drill on points: it has no time limit, so its time is
// optional. (User, 2026-12-26, on Bill Drill Run Down: "Why is time listed as optional? I feel like that should be a requirement.")
// node tools/phone-checks/empty.js <web export, or the live copy's files> [name to look for, or one of its two halves, which can run side by
// side: Classifier or Scorecard (every other scored entry)]
const { chromium, appData, serve, wait, savedRuns, openApp, openEntry, typeNumber } = require('./kit.js');

const [folder, only] = process.argv.slice(2);
const WORKERS = 6; // mostly waiting
const SCORE = /^((Score|Edit) (string|stage) 1|Score a run)$/;
const { entries, skillSessionConfigs } = appData();
const own = (scoring, more) => ({
  id: `custom-${scoring}`, name: `My ${scoring.toLowerCase()} drill`, category: 'Accuracy', description: 'Six shots.', courseOfFire: 'Draw and fire 6 rounds.', distanceYards: 7, rounds: 6,
  scoring, builtIn: false, collection: 'Drill', targetFormat: 'USPSA/IPSC', ...more,
});
const OWN = [own('Time'), own('Points'), own('Hit Factor'), own('Pass/Fail', { timeStandards: [{ label: 'Standard', seconds: 3 }] })];
const list = [...OWN, ...entries.filter((entry) => !skillSessionConfigs[entry.id])]
  .filter((entry) => !only || new RegExp(only, 'i').test(`${entry.name}, ${entry.collection === 'Classifier' ? 'Classifier' : 'Scorecard'}`));

(async () => {
  const server = await serve(folder, 0);
  const browser = await chromium.launch();
  const waiting = [...list]; let bad = 0; let played = 0;

  // one open app goes through its share of the entries, as opening it takes longer than the rest
  await Promise.all(Array.from({ length: Math.min(WORKERS, list.length) }, async () => {
    let page;
    const button = (words) => page.getByText(words, { exact: typeof words === 'string' }).last();
    const tap = async (words, ms = 400) => { await button(words).tap(); await wait(page, ms); };
    // the entry's scoring opened, two typed in the second box of its first page (on a card of misses, one in the first), or nothing, and saved
    const keeps = async (entry, typed) => {
      const before = (await savedRuns(page)).length;
      if (!typed || !(await button(SCORE).count())) await openEntry(page, entry); // (the one-time form closes to the list)
      await tap(SCORE, 550);
      if (typed) {
        const boxes = page.locator('input[placeholder="0"]:visible');
        const zones = await boxes.count() > 2;
        await boxes.nth(zones ? 1 : 0).tap(); await wait(page, 160);
        await typeNumber(page, zones ? '2' : '1'); await tap('Done', 160);
      }
      const next = page.getByText(/^(Next (string|stage) →|See results)$/);
      while (await next.count()) { await next.last().tap(); await wait(page, 400); }
      await tap('Save result', 450);
      const kept = (await savedRuns(page)).length > before;
      if (!kept) { await page.keyboard.press('Escape'); await wait(page, 300); } // a saved run closes the page by itself
      return kept;
    };
    for (let entry = waiting.shift(); entry; entry = waiting.shift()) {
      try {
        page ??= await openApp(browser, server.port, { store: { '@shooting-progress/custom-drills-v1': OWN }, size: { width: 402, height: 874 }, scale: 1 });
        const [untouched, untimed] = [await keeps(entry, false), await keeps(entry, true)];
        const wrong = [untouched && 'a run with nothing entered was saved', untimed !== (entry.id === 'custom-Points') && (untimed ? 'a run without its time was saved' : 'its hits alone were not saved'),
          page.errors.length && page.errors.splice(0).join('; ')].filter(Boolean);
        played += 1;
        if (wrong.length) { bad += 1; console.log(`${entry.name}: ${wrong.join('; ')}`); }
      } catch (error) {
        bad += 1; console.log(`${entry.name}: could not be read, ${error.message.split('\n')[0].slice(0, 200)}`);
        await page?.context().close(); page = undefined; // the next one starts afresh
      }
    }
  }));
  console.log(`${played} of ${list.length} entries played: ${bad ? `${bad} to look at` : 'no run was kept that should wait'}`);
  await browser.close();
  server.close();
})();
