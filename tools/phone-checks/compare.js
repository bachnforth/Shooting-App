// Every entry's page in two builds side by side, with the same saved runs: prints each line of text that is only in the old or the new
// one, so a change can be shown to touch only the pages it should. Skills are also opened on their Results page.
// node tools/phone-checks/compare.js <old web export> <new web export> [name to look for]
const fs = require('fs');
const path = require('path');
const { chromium, ROOT, appData, serve, wait, pageText, openApp, openEntry } = require('./kit.js');

const [oldFolder, newFolder, only] = process.argv.slice(2);
const PORTS = [8791, 8792];
const WORKERS = 4;
const { entries, skillSessionConfigs, hitFactorStandards, tapTargetsFor, hitFactorPoints, repTapsOf } = appData();
const list = entries.filter((entry) => !only || new RegExp(only, 'i').test(`${entry.stageNumber ?? ''} ${entry.name}`));

// how many strings each pass/fail standard has, from its `shots` list
const strings = Object.fromEntries([...fs.readFileSync(path.join(ROOT, 'src/data/parTimeStandards.ts'), 'utf8')
  .matchAll(/'(imported-[^']+)': \{\n\s+shots: \[([^\]]*)\]/g)].map((match) => [match[1], match[2].split(',').length]));

const random = (seed) => { let state = seed; const next = () => (state = (state * 16807) % 2147483647) / 2147483647; return { next, bell: () => Math.sqrt(-2 * Math.log(1 - next())) * Math.cos(2 * Math.PI * next()) }; };
const cm = (value) => +value.toFixed(1);

// five runs of each entry: three on one day, two on another; a third of a Skill's hits go low left in the newest ones
function runsOf(entry, place) {
  const config = skillSessionConfigs[entry.id];
  return [[12, 0], [12, 9], [12, 19], [16, 0], [16, 8]].map(([day, minute], index) => {
    const base = { id: `${entry.id}-${index}`, drillId: entry.id, completedAt: new Date(Date.UTC(2026, 11, day, 17, minute, place % 50)).toISOString(), penalties: 0, firearm: '', notes: '' };
    // shot from two distances, or with two kinds of mover, in turn
    const setup = { ...(entry.distanceChoices ? { distance: entry.distanceChoices[index % 2] } : {}), ...(entry.moverChoices ? { mover: entry.moverChoices[index % 2] } : {}) };
    if (config) return { ...base, ...setup, ...session(entry, config, 100 * place + index + 1, index > 2) };
    const count = strings[entry.id];
    if (count) {
      const passed = Array.from({ length: count }, (_, at) => (at + index) % 4 !== 0);
      const hits = passed.filter(Boolean).length;
      return { ...base, hits, shots: count, points: hits, timeSeconds: 2 * count, stageResults: passed.map((pass, at) => ({ stage: at + 1, timeSeconds: 2, a: 0, c: 0, d: 0, m: pass ? 0 : 1, points: pass ? 1 : 0, hitFactor: 0 })) };
    }
    // a standard whose strings each pass at their own hit factor: 9 or more As a string, and one string in four too slow
    if (hitFactorStandards[entry.id]) {
      const stageResults = hitFactorStandards[entry.id].stages.map((own, at) => {
        const c = (at + index) % 3; const points = own.points - 2 * c;
        const timeSeconds = +((points / own.classes[0].hitFactor) * ((at + index) % 4 ? 0.97 : 1.12)).toFixed(2);
        return { stage: at + 1, timeSeconds, a: own.points / 5 - c, c, d: 0, m: 0, points, hitFactor: points / timeSeconds };
      });
      const total = (field) => stageResults.reduce((sum, row) => sum + row[field], 0);
      return { ...base, hits: entry.rounds, shots: entry.rounds, points: total('points'), timeSeconds: total('timeSeconds'), zoneHits: { a: total('a'), c: total('c'), d: 0, m: 0 }, stageResults };
    }
    return { ...base, hits: index % 2 ? 10 : 9, shots: 10, powerFactor: 'Minor', timeSeconds: +(8 - index * 0.4).toFixed(2), points: 40 + index * 3 + (place % 5),
      ...(entry.collection === 'Classifier' ? { division: 'Carry Optics' } : {}), ...setup };
  });
}

function session(entry, config, seed, pushed) {
  const chance = random(seed * 7919 + 7);
  const variant = config.variants?.[0]?.name ?? config.targetChoices?.[0]?.name;
  let shot = 0;
  // a target behind a no-shoot is aimed at on the head; now and then a round lands on the no-shoot
  const overNoShoot = () => ({ x: cm(22.5 + 2 * chance.bell()), y: chance.next() < 0.2 ? 30 : cm(6 + 2 * chance.bell()) });
  const hit = () => (pushed && shot++ % 3 === 1 ? { x: cm(13.5 + 1.5 * chance.bell()), y: cm(43 + 1.5 * chance.bell()) } : { x: cm(22.5 + 3 * chance.bell()), y: cm(34 + 3.5 * chance.bell()) });
  const reps = Array.from({ length: 4 }, () => {
    const rep = { ...(variant ? { variant } : {}), faults: [], ...(config.note ? { note: 'Saw the dot lift' } : {}), seconds: cm(2 + chance.next()),
      hits: tapTargetsFor(config, variant).map((target) => ({ ...(target.name ? { target: target.name } : {}), taps: Array.from({ length: target.rounds }, target.noShoot ? overNoShoot : hit) })) };
    if (config.steel?.length) rep.steel = config.steel.map(() => 'Down');
    if (config.hitFactor) rep.points = hitFactorPoints(config, rep, 'Minor');
    return rep;
  });
  const taps = reps.flatMap((rep) => repTapsOf(config, rep).taps); // as the app saves them: without the rounds on a no-shoot
  const all = reps.flatMap((rep) => rep.hits.flatMap((target) => target.taps)).length;
  return { reps, hits: all || 4, shots: all || 4, timeSeconds: cm(reps.reduce((sum, rep) => sum + rep.seconds, 0)), ...(taps.length ? { tapHits: taps } : {}),
    ...(config.hitFactor ? { powerFactor: 'Minor', points: reps.reduce((sum, rep) => sum + rep.points, 0) } : {}) };
}

const runs = list.flatMap((entry) => runsOf(entry, entries.indexOf(entry))).sort((a, b) => b.completedAt.localeCompare(a.completedAt));
// each Skill's newest session is also kept as one in progress, so "Continue session" opens its Results page (a Skill with parts: its first part's)
const drafts = Object.fromEntries(list.filter((entry) => skillSessionConfigs[entry.id]).map((entry) => {
  const { reps, distance, mover } = runs.find((run) => run.drillId === entry.id);
  return [`${entry.id}|${skillSessionConfigs[entry.id].variants ? reps[0].variant : ''}`, { day: new Date().toDateString(), reps, distance, mover, variant: reps[0].variant, tapMode: 'After each rep', times: 'On', powerFactor: 'Minor' }];
}));

const TAB_BAR = ' / Resources / '; // its last tab
const linesOf = (text) => text.split(' / ').map((line) => line.trim()).filter(Boolean);
const without = (lines, other) => { const left = [...other]; return lines.filter((line) => { const at = left.indexOf(line); if (at < 0) return true; left.splice(at, 1); return false; }); };

// every closed row of the two advice cards, so their lines are compared too
const openRows = () => ['What to work on', 'What to watch for'].forEach((name) => {
  const title = [...document.querySelectorAll('div')].filter((item) => !item.childElementCount && item.textContent === name).pop();
  [...(title?.parentElement.children ?? [])].filter((row) => row.childElementCount === 1 && row.firstElementChild.getAttribute('role') === 'button').forEach((row) => row.firstElementChild.click());
});

async function read(page, entry) {
  await openEntry(page, entry);
  let text = await pageText(page);
  // the open page is everything after the tab bar, its title first. Not from the last place the name appears: a file button repeats it
  // near the end, and on nine entries most of the page went unread (2026-12-25)
  const found = { page: linesOf(text.slice(text.lastIndexOf(TAB_BAR) + TAB_BAR.length)), results: [] };
  const title = found.page.find((line) => /\w/.test(line)); // after the back button's icon
  if (!title?.startsWith(entry.stageNumber ? 'CLASSIFIER ' : entry.name.split(' / ')[0])) throw new Error(`its page does not start with its title but with "${title}"`);
  const go = page.getByText(/^Continue session/).last();
  if (skillSessionConfigs[entry.id] && await go.count()) {
    await go.tap();
    await wait(page, 500);
    const see = page.getByText('See reps', { exact: true }).last();
    if (await see.count()) { await see.tap(); await wait(page, 500); }
    await page.evaluate(openRows);
    await wait(page, 100);
    text = await pageText(page);
    const lines = linesOf(text); // the Results page is on top, its title a line of its own under the entry's name
    const starts = lines.flatMap((line, at) => (line === 'Results' ? [at] : []));
    if (starts.length !== 1) throw new Error(starts.length ? `"Results" stands on it ${starts.length} times` : 'its Results page did not open');
    found.results = lines.slice(starts[0]);
    await page.keyboard.press('Escape');
    await wait(page, 350);
  }
  return found;
}

(async () => {
  const servers = await Promise.all([oldFolder, newFolder].map((folder, index) => serve(path.resolve(folder), PORTS[index])));
  const browser = await chromium.launch();
  const queue = [...list];
  const tally = { same: 0, differ: 0, failed: 0 };
  await Promise.all(Array.from({ length: Math.min(WORKERS, queue.length) }, async () => {
    const pages = await Promise.all(PORTS.map((port) => openApp(browser, port, { runs, store: { '@shooting-progress/skill-drafts-v1': drafts }, scale: 1 })));
    for (let entry = queue.shift(); entry; entry = queue.shift()) {
      const name = `${entry.stageNumber ? `${entry.stageNumber} ` : ''}${entry.name}`;
      try {
        const [before, after] = await Promise.all(pages.map((page) => read(page, entry)));
        const parts = ['page', 'results'].flatMap((part) => [...without(before[part], after[part]).map((line) => `  ${part}, only old: ${line}`), ...without(after[part], before[part]).map((line) => `  ${part}, only new: ${line}`)]);
        tally[parts.length ? 'differ' : 'same'] += 1;
        if (parts.length) console.log(`${name}\n${parts.join('\n')}`);
        if (before.page.length < 5 || after.page.length < 5) console.log(`${name}: almost no text read, look at it by hand`);
      } catch (error) {
        tally.failed += 1;
        console.log(`${name}: could not be read (${error.message.split('\n')[0]})`);
        await Promise.all(pages.map(async (page) => { await page.reload(); await wait(page, 2700); }));
      }
    }
    pages.forEach((page, index) => page.errors.forEach((error) => console.log(`PAGE ERROR in the ${index ? 'new' : 'old'} build: ${error}`)));
  }));
  await browser.close();
  servers.forEach((server) => server.close());
  console.log(`${list.length} entries: ${tally.same} the same, ${tally.differ} differ, ${tally.failed} could not be read`);
})();
