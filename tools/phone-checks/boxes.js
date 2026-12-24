// Does the app's keypad open on the number boxes of every kind of page that has them? Two pages that open together can leave the one
// behind holding the cursor, so nothing can be typed on the one on top (found on a new range plan, 2026-12-24).
// node tools/phone-checks/boxes.js <web export, or the live copy's files>
const { chromium, appData, serve, wait, openApp, openEntry, pick } = require('./kit.js');

const PORT = 8798;
const WORKERS = 4;
const { entries, skillSessionConfigs, tapTargetsFor } = appData();
const named = (name) => entries.find((entry) => entry.name === name || entry.stageNumber === name);
const taps = Array.from({ length: 6 }, (_, index) => ({ x: 21.5 + index * 0.6, y: 34 })); // cm on the target: the A zone's middle is about 22.5, 34
const goStop = tapTargetsFor(skillSessionConfigs['skill-go-stop']).map(({ name, rounds, noShoot }) => ({ target: name, taps: Array.from({ length: rounds }, (_, index) => ({ x: 21.5 + index * 0.3, y: noShoot ? 5 : 34 })) }));
const strings = (count) => Array.from({ length: count }, (_, index) => ({ stage: index + 1, timeSeconds: 2, a: 0, c: 0, d: 0, m: 0, points: 1, hitFactor: 0 }));

// one entry for each kind of score page: the button that opens it, and what a saved result of it holds
const KINDS = [
  ['El Presidente', 'Score a run', { division: 'Carry Optics', powerFactor: 'Minor', timeSeconds: 7.2, points: 55, hits: 12, shots: 12 }],
  ['Accelerator', 'Score a run', { powerFactor: 'Minor', timeSeconds: 6.1, points: 55, hits: 12, shots: 12 }],
  ['Triple Ten Drill', 'Score a run', { timeSeconds: 9.1, hits: 10, shots: 10 }],
  ['J3 Tactical Pistol Standards', 'Score string 1', { timeSeconds: 12, hits: 6, shots: 6, points: 6, stageResults: strings(6) }],
  ['Practical Accuracy', 'Start a session', { distance: '7 yd', tapHits: taps, hits: 6, shots: 6, reps: [{ faults: [], seconds: 3.2, hits: [{ taps }] }] }],
  ['Go / Stop', 'Start a session', { powerFactor: 'Minor', timeSeconds: 18.4, points: 70, tapHits: goStop.flatMap((target) => target.taps), hits: 14, shots: 14, reps: [{ faults: [], seconds: 18.4, points: 70, hits: goStop }] }],
  ['Movement', 'Start a session', { hits: 1, shots: 1, reps: [{ faults: [], seconds: 4.2 }] }], // a time and no hits
];

(async () => {
  const server = await serve(process.argv[2], PORT);
  const browser = await chromium.launch();
  let bad = 0;
  const tap = async (page, text, ms = 700) => { await page.getByText(text, { exact: true }).last().tap(); await wait(page, ms); };
  const keypad = (page) => page.evaluate(() => [...document.querySelectorAll('[role=button]')]
    .some((key) => key.getAttribute('aria-label') === 'Delete' && key.getBoundingClientRect().height > 40));

  // taps up to four number boxes of the page on top (a number box asks for no phone keyboard: inputmode "none")
  async function check(page, place) {
    const count = await page.evaluate(() => {
      const top = [...document.body.children].filter((part) => part.tagName === 'DIV' && part.innerText.trim()).pop();
      return [...top.querySelectorAll('input[inputmode=none]')].slice(0, 4).map((box, index) => box.setAttribute('data-check', `box${index}`)).length;
    });
    const shut = [];
    for (let index = 0; index < count; index++) {
      await page.locator(`[data-check=box${index}]`).last().tap();
      await wait(page, 300);
      if (await keypad(page)) await tap(page, 'Done', 200); else shut.push(index + 1);
    }
    await page.evaluate(() => document.querySelectorAll('[data-check]').forEach((box) => box.removeAttribute('data-check')));
    if (!count || shut.length) bad++;
    console.log(`${!count ? 'NONE' : shut.length ? 'BAD ' : 'OK  '} ${place}: ${!count ? 'no number box found' : shut.length ? `the keypad does not open on box ${shut.join(', ')}` : `${count} ${count === 1 ? 'box' : 'boxes'}`}`);
  }

  const jobs = KINDS.map(([name, button, saved]) => async () => {
    const entry = named(name);
    const run = { id: 'saved', drillId: entry.id, completedAt: new Date(Date.UTC(2026, 11, 20, 17)).toISOString(), penalties: 0, firearm: '', notes: '', ...saved };
    const page = await openApp(browser, PORT, { runs: [run], scale: 1 });
    await tap(page, 'History');
    await page.getByLabel(`${name} details`).first().tap();
    await wait(page, 350);
    await tap(page, 'Edit', 900);
    // a session and a standard are edited from their Results page: on to a page with boxes
    if (saved.reps) { await page.getByLabel('Change rep 1').tap(); await wait(page, 700); }
    if (saved.stageResults) await tap(page, 'Back');
    await check(page, `History, Edit: ${name}`);
    await page.reload();
    await wait(page, 2700);
    await openEntry(page, entry);
    await tap(page, button);
    if (button === 'Start a session') { // a Skill scored by hit factor asks the time without being told to
      if (await page.getByText('Times', { exact: true }).count()) await pick(page, 'Times', 'On');
      await tap(page, 'Start rep 1');
    }
    await check(page, `${button}: ${name}`);
    if (page.errors.length) { bad++; console.log(`BAD  ${name}: errors on the page`, page.errors); }
    await page.context().close();
  });
  jobs.push(async () => {
    const page = await openApp(browser, PORT, { scale: 1 });
    await tap(page, 'Train');
    await tap(page, 'Range plans');
    await check(page, 'Range plans');
    await tap(page, 'Build a custom plan', 900);
    await check(page, 'A new plan: Your range');
    await tap(page, 'Next: choose entries', 900);
    await tap(page, 'Done');
    await tap(page, 'Change', 900);
    await check(page, 'A plan: Your range, Change');
    await page.context().close();
  });

  const work = async () => { for (let job = jobs.shift(); job; job = jobs.shift()) await job().catch((error) => { bad++; console.log('BAD  could not be read:', error.message.split('\n').slice(0, 3).join(' ')); }); };
  await Promise.all(Array.from({ length: WORKERS }, work));
  console.log(bad ? `${bad} to look at` : 'every number box opens the keypad');
  await browser.close();
  server.close();
})();
