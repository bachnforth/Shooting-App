// Does every page that judges a time wait until the time is typed? (user, 2026-12-26: "make the scorecards wait until the time is typed": the 4
// of 4.21 passed a par of 4.00.) A time is typed once it has its hundredths, or once its box is left.
// node tools/phone-checks/typing.js <web export, or the live copy's files> [wait | save, the two halves, which can run side by side; or a name
// to look for]
const { chromium, appData, serve, wait, openApp, openEntry, savedRuns, typeNumber } = require('./kit.js');

let PORT; // any free one
const WORKERS = 8; // mostly waiting
const { entries, skillSessionConfigs } = appData();
const [, , folder, part = ''] = process.argv;
const wanted = (entry) => ['', 'wait', 'save'].includes(part) || new RegExp(part, 'i').test(entry.name);
const START = ['Score string 1', 'Score stage 1', 'Score a run'];
const TIME = 'input[placeholder="0.00"]:visible';
const PHONE = { runs: [], scale: 1, size: { width: 402, height: 874 } };

// wait: every scored entry's first page with a time on it
const WAIT = part === 'save' ? [] : entries.filter((entry) => !skillSessionConfigs[entry.id] && wanted(entry));
// save: one of each kind of scorecard, run once with every time left half typed and once with Done after each: the same must be saved
const named = (id) => entries.find((entry) => entry.id === id) ?? (() => { throw new Error(`no entry ${id}`); })();
const SAVE = part === 'wait' ? [] : ['uspsa-classifier-99-11', 'uspsa-classifier-18-08', 'pst-bill-drill', 'imported-ibx-standard', 'imported-gateway-standards', 'imported-j3-standard', 'imported-p1t-elite',
  'imported-msp-black-belt', 'imported-ap-standards', 'imported-spectrain-billy', 'imported-xa-cqb', 'imported-xa-bill-drill-run-down', 'imported-triple-ten', 'imported-three-sevens'].map(named).filter(wanted);
// and with a miss entered before the time: by hit factor, on points only (where a result is there already, and stays), and as a one-time form
const MISS = part === 'wait' ? [] : ['uspsa-classifier-99-11', 'imported-xa-bill-drill-run-down', 'imported-triple-ten'].map(named).filter(wanted);

(async () => {
  const server = await serve(folder, 0);
  PORT = server.port;
  const browser = await chromium.launch();
  let bad = 0; let judged = 0;
  const shown = async (page, label) => { const item = page.getByText(label, { exact: true }); return (await item.count()) > 0 && item.last().isVisible(); };
  const tap = async (page, label, ms = 400) => { await page.getByText(label, { exact: true }).last().tap(); await wait(page, ms); };
  const open = async (page, entry) => {
    await openEntry(page, entry);
    for (const label of START) if (await shown(page, label)) { await tap(page, label, 500); return page.locator(TIME).count(); }
    return 0;
  };
  // what the page with the box says, but for the time itself added up and the lines that ask for one
  const says = async (page) => (await page.locator(TIME).first().evaluate((box) => { let sheet = box; while (sheet.parentElement !== document.body) sheet = sheet.parentElement; return sheet.innerText; }))
    .split('\n').map((line) => line.replace(/\u00A0/g, ' ').trim()).filter((line, index, all) => line && !/^Enter (a|the) /.test(line) && all[index - 1] !== 'Total time');
  const news = (before, after) => after.filter((line, index) => line !== before[index]).slice(0, 4).join(' | ');

  async function waits(page, entry, miss = false) {
    const count = await open(page, entry);
    if (miss) { const box = page.locator('input[placeholder="0"]:visible'); await box.nth(await box.count() > 1 ? 3 : 0).tap(); await wait(page, 150); await typeNumber(page, '1'); await tap(page, 'Done', 150); } // A, C, D, M
    // (the first shot's box, in its drop-down, is not on the page yet: each of these is a time of its own)
    for (let index = 0; index < count; index += 1) await waitsAt(page, `${entry.name}${miss ? ', with a miss' : ''}${index ? `, time ${index + 1}` : ''}`, page.locator(TIME).nth(index));
  }
  async function waitsAt(page, name, box) {
    const early = [];
    const empty = await says(page);
    const type = async (key) => { await typeNumber(page, key); await wait(page, 60); return says(page); };
    await box.tap(); await wait(page, 150);
    let typed = '';
    for (const key of '4.2') { typed += key; const now = await type(key); if (now.join() !== empty.join()) early.push(`"${typed}" says ${news(empty, now)}`); }
    const whole = await type('1');
    await tap(page, 'Done', 150);
    if ((await says(page)).join() !== whole.join()) early.push(`"4.21" changes after Done: ${news(whole, await says(page))}`);
    // typed over with a time over every par: not judged either, until its box is left
    await box.tap(); await wait(page, 150);
    const over = await type('99');
    if (over.join() !== empty.join()) early.push(`a 99 typed over it says ${news(empty, over)}`);
    await tap(page, 'Done', 150);
    const left = await says(page);
    if ([whole, left].some((now) => now.join() !== empty.join())) { judged += 1; if (left.join() === empty.join()) early.push('a 99 on its own says nothing after Done'); }
    if (early.length) { bad += 1; console.log(`${name}\n     ${early.join('\n     ')}`); }
  }

  // a time that the first shot and the splits fill in waits for the last split (J3's string 1: 5 shots, par 1.99); a typed one does not
  async function fills(_, entry) {
    const page = await openApp(browser, PORT, PHONE); // one of its own: this run stays unsaved
    await open(page, entry);
    const verdict = async () => (await says(page)).find((line) => /^(PENDING|PASS|OVER PAR)/.test(line));
    await tap(page, 'First shot and splits');
    const [time, first] = [0, 1].map((index) => page.locator(TIME).nth(index));
    await first.tap(); await wait(page, 150); await typeNumber(page, '1.01'); await tap(page, 'Done', 150);
    const splits = page.locator('input[placeholder=".21 .30 .19"]:visible');
    await splits.tap(); await wait(page, 150); await splits.pressSequentially('.21 .22 .23 .3'); await wait(page, 100);
    const heard = [`${await time.inputValue()} with half of the last split: ${await verdict()}`];
    await typeNumber(page, '9'); await wait(page, 100);
    heard.push(`${await time.inputValue()} with all of it: ${await verdict()}`);
    await tap(page, 'Done', 150); await time.tap(); await wait(page, 150); await typeNumber(page, '1.95'); await splits.tap(); await wait(page, 150); await splits.press('End'); await splits.press('Backspace'); await wait(page, 100);
    heard.push(`1.95 typed, then a split changed: ${await verdict()}`);
    const right = ['1.97 with half of the last split: PENDING', '2.06 with all of it: OVER PAR', '1.95 typed, then a split changed: PASS'];
    if (heard.join() !== right.join()) bad += 1;
    console.log(`${entry.name}, the time filled in from the splits: ${heard.join() === right.join() ? '' : 'WRONG, '}${heard.join('; ')}`);
    await page.context().close();
  }

  async function saves(page, entry) {
    const runs = [];
    for (const done of [false, true]) {
      if (!(await open(page, entry))) throw new Error('no time box');
      for (let string = 0; ; string += 1) {
        const times = page.locator(TIME);
        for (let box = 0; box < await times.count(); box += 1) if (!(await times.nth(box).inputValue())) { await times.nth(box).tap(); await wait(page, 150); await typeNumber(page, `${(string + box) % 4 + 2}.5`); if (done) await tap(page, 'Done', 150); }
        const next = []; for (const label of ['Next string →', 'Next stage →', 'See results']) if (await shown(page, label)) next.push(label);
        if (!next.length) break;
        if (!done) { await page.getByText(/^Score (string|stage) \d+$/).last().tap(); await wait(page, 150); } // the keypad covers the button: a tap on the title closes it
        await tap(page, next[0], 450);
      }
      await tap(page, 'Save result', 600);
      const { id, completedAt, ...run } = (await savedRuns(page))[0] ?? {};
      runs.push(JSON.stringify(run));
    }
    const count = (await savedRuns(page)).filter((run) => run.drillId === entry.id).length;
    const wrong = count !== 2 ? `${count} runs were saved, not 2` : runs[0] !== runs[1] ? `half typed ${runs[0].slice(0, 300)}\n     with Done  ${runs[1].slice(0, 300)}` : '';
    if (wrong) bad += 1;
    console.log(`${entry.name}, saved from half-typed times: ${wrong || `the same as with Done (${JSON.parse(runs[0]).timeSeconds} s${JSON.parse(runs[0]).notes ? `, ${JSON.parse(runs[0]).notes}` : ''})`}`);
  }

  const jobs = [...SAVE.filter((entry) => entry.id === 'imported-j3-standard').map((entry) => [fills, entry]), ...MISS.map((entry) => [(page, item) => waits(page, item, true), entry]), ...SAVE.map((entry) => [saves, entry]), ...WAIT.map((entry) => [waits, entry])];
  const work = async () => {
    const page = await openApp(browser, PORT, PHONE);
    for (let job = jobs.shift(); job; job = jobs.shift()) {
      const [check, entry] = job;
      await check(page, entry).catch((error) => { bad += 1; console.log(`${entry.name}\n     could not be read: ${error.message.split('\n').slice(0, 3).join(' ')}`); });
      await page.keyboard.press('Escape'); await wait(page, 300); // the score page
    }
    if (page.errors.length) { bad += 1; console.log(`errors on the page: ${page.errors.join('; ')}`); }
    await page.context().close();
  };
  await Promise.all(Array.from({ length: Math.min(WORKERS, jobs.length) }, work));
  console.log(bad ? `${bad} to look at` : [WAIT.length && `${judged} pages judge a time, each only once it is typed`, SAVE.length && `${SAVE.length} kinds save the same from half-typed times`, MISS.length && `${MISS.length} wait with a miss entered first`].filter(Boolean).join('; '));
  await browser.close();
  server.close();
})();
