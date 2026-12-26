// Does a saved scorecard run keep everything when it is edited? One run of each kind of scorecard is entered, its hits tapped where they can be,
// and saved; then opened with Edit from History and saved again: as it is (nothing may change), with its last string's hits tapped again (the
// other strings' hits must stay), and with "How do you want to score?" changed (the hits must come along). The two found lost on 2026-12-26:
// the hits of a time-plus run scored at the end of the course, and the other strings' tapped hits.
// node tools/phone-checks/scorecards.js <web export, or the live copy's files> [name to look for; "tapped" and "typed" are the two halves,
// which can run side by side]
const { chromium, appData, serve, wait, savedRuns, openApp, openEntry, pageText, pick, typeNumber, tapHit } = require('./kit.js');

let PORT; // any free one
const WORKERS = 6; // mostly waiting
const { entries } = appData();
const SCORE = 'How do you want to score?';
const [BY_STRING, AT_END] = ['String by string', 'End of course'];

// tap: hits tapped on each string, or on the whole course at its end; type: two in the second box of each string (or of the whole course);
// choose: options picked on the first string, press: a switch turned on there, misses: two misses on a one-time form; times: a time for each
// string in place of the made-up ones, inside its par; waits: the page may not save an empty run, nor one at this time (over par) with no miss
const CQB = ['5.61', '8.42', '6.55', '5.72', '2.84', '4.86'];
const KINDS = [
  ['strings with their own hit factors, tapped', 'imported-gateway-standards', { tap: true }],
  ['head shots and body shots, tapped', 'imported-ap-standards', { tap: true }],
  ['tapped at the end of the course', 'imported-ap-standards', { tap: true, end: true }],
  ['a classifier, tapped', 'uspsa-classifier-18-08', { tap: true }],
  ['an assessment, tapped', 'imported-trex-scrambler', { tap: true }],
  ['one string, tapped', 'pst-bill-drill', { tap: true }],
  ['time plus penalties, tapped', 'imported-spectrain-billy', { tap: true }],
  ['time plus penalties, typed at the end of the course', 'imported-spectrain-billy', { end: true }],
  ['points down, typed', 'imported-wilson-5x5', {}],
  ['points down, typed at the end of the course', 'imported-wilson-5x5', { end: true }],
  ['points only, typed', 'imported-xa-cqb', { times: CQB }],
  ['points only, typed at the end of the course', 'imported-xa-cqb', { end: true, times: CQB }],
  ['points only in one string, tapped', 'imported-xa-bill-drill-run-down', { tap: true, times: ['13.42'], waits: '16.4' }],
  ['points only with overtime shots, tapped', 'imported-pstg-k-standards', { tap: true, times: ['5.84', '5.91', '5.76', '5.72', '5.94'] }],
  ['par times, typed', 'imported-raven-wing', {}],
  // the saved times are the adjusted ones: Edit gives the raw ones back
  ['par times that earn a belt, from a holster that adds time, typed', 'imported-msp-black-belt', { choose: { Holster: 'Open or competition, passive or no retention (+0.20 s)' } }],
  ['par times, with a holster and a reload that add time, typed', 'imported-j3-standard', { choose: { Holster: 'OWB, no retention (+0.20 s)', Reloads: 'Not from concealment (+0.20 s)' } }],
  ['par times, every stage run twice, with a holster and a reload that add time, typed', 'imported-p1t-elite', { choose: { Holster: 'OWB, ALS only (+0.10 s)', Reloads: 'Not from concealment (+0.20 s)' } }],
  ['par times at a tier that adds time to them, typed', 'imported-norstar-tier-one', { choose: { Tier: 'Tier 2 (+0.2 s)' } }],
  ['par times, with a second chance used, typed', 'imported-candle-challenge', { press: 'Second chance used' }],
  // the Log a result form: one time and its misses
  ['one time, each miss adding seconds, typed', 'imported-triple-ten', { misses: true }],
  ['one time, with a standard chosen, typed', 'imported-mongolian', { choose: { Standard: 'From OWB (5.50 s)' }, misses: true }],
  ['one time, with a distance chosen, typed', 'imported-baer-standard', { choose: { Distance: 'Rifle 7 m' }, misses: true }],
  // as they were saved until 2026-12-26: no word on how they were scored, nor which string a tapped hit is from
  ['points down, typed at the end of the course, from before its hits were kept', 'imported-wilson-5x5', { end: true, old: ['scoringMode', 'downHits'] }],
  ['time plus penalties, typed at the end of the course, from before its hits were kept', 'imported-spectrain-billy', { end: true, old: ['scoringMode', 'zoneHits', 'yards'] }],
  ['time plus penalties, tapped, from when its strings ran 7, 15 and 25 yards', 'imported-spectrain-billy', { tap: true, old: ['yards'], turned: true }],
  ['tapped, from before each string kept its count', 'imported-gateway-standards', { tap: true, old: ['taps'] }],
  // and points only without a time, which could be left out until then
  ['points only in one string, tapped, from before its time was asked for', 'imported-xa-bill-drill-run-down', { tap: true, times: ['13.42'], untimed: true }],
  ['points only, typed at the end of the course, from before its times were asked for', 'imported-xa-cqb', { end: true, times: CQB, untimed: true }],
].map(([kind, id, how]) => ({ kind, how, entry: entries.find((entry) => entry.id === id) ?? (() => { throw new Error(`no entry ${id}`); })() }))
  .filter(({ kind, entry }) => !process.argv[3] || new RegExp(process.argv[3], 'i').test(`${entry.name} ${kind}`));

const SPOTS = [[-3, 4], [2, -6], [4, 3], [-1, -10], [10, 8], [-4, -2], [1, 1], [-2, 7], [5, -4], [-5, 6], [0, -8], [-10, 5]]; // cm from the A zone's middle: ten A's, two C's
const plain = (value) => JSON.stringify(value, (_, item) => (item && typeof item === 'object' && !Array.isArray(item)
  ? Object.fromEntries(Object.entries(item).filter(([, part]) => part !== undefined).sort(([a], [b]) => (a < b ? -1 : 1))) : item));
const changed = (before, after) => [...new Set([...Object.keys(before), ...Object.keys(after)])].filter((key) => plain(before[key]) !== plain(after[key]))
  .map((key) => `${key}: ${plain(before[key])?.slice(0, 160)} is now ${plain(after[key])?.slice(0, 160)}`).join('\n       ');

// each string's time, its hits by zone and the ones tapped on it
const stringsOf = ({ stageResults, tapHits = [] }) => { let from = 0; return stageResults.map(({ timeSeconds, a, c, d, m, taps = 0 }) => { from += taps; return { timeSeconds, a, c, d, m, hits: tapHits.slice(from - taps, from) }; }); };

(async () => {
  const server = await serve(process.argv[2], 0);
  PORT = server.port;
  const browser = await chromium.launch();
  let bad = 0;

  async function check({ entry, how }) {
    const lines = [];
    let page = await openApp(browser, PORT, { runs: [], size: { width: 402, height: 874 }, scale: 1 });
    const buttons = (label) => page.getByText(label, { exact: true });
    const shown = async (label) => (await buttons(label).count()) > 0 && buttons(label).last().isVisible();
    const tap = async (label, ms = 500) => { await buttons(label).last().tap(); await wait(page, ms); };
    const next = async () => { for (const label of ['Next string →', 'Next stage →', 'See results']) if (await shown(label)) { await tap(label); return true; } return false; };
    const type = async (box, value) => { await box.tap(); await wait(page, 160); await typeNumber(page, value); await tap('Done', 160); };
    // every round of the target that is open last, each set of hits a little to one side of the others'; gives how many it took
    const tapAll = async (side) => {
      const rounds = Number([...(await pageText(page)).replace(/\u00A0/g, ' ').matchAll(/\b0 of (\d+) marked/g)].pop()?.[1]);
      if (!rounds) throw new Error('no empty target to tap');
      for (let shot = 0; shot < rounds; shot += 1) { const [right, up] = SPOTS[shot % SPOTS.length]; await tapHit(page, right + side + Math.floor(shot / SPOTS.length) * 0.4, up); }
      return rounds;
    };
    const tapTargets = async (side) => {
      while (await shown('Tap hits on the target')) {
        await buttons('Tap hits on the target').first().tap(); await wait(page, 300);
        if (await shown('Got it')) await tap('Got it', 250);
        await tapAll(side); side += 0.3;
      }
    };
    // the second box of the open page's scores: before the third, the fourth and any penalty boxes
    const typeHits = async () => { const boxes = page.locator('input[placeholder="0"]:visible'); await type(boxes.nth(1), '2'); };
    const edit = async () => {
      await page.keyboard.press('Escape'); await wait(page, 400);
      await tap('History', 600);
      if (!(await page.getByRole('button', { name: `Edit ${entry.name} result` }).count())) { await page.getByRole('button', { name: `${entry.name} details` }).first().tap(); await wait(page, 350); }
      await page.getByRole('button', { name: `Edit ${entry.name} result` }).first().tap(); await wait(page, 700);
    };
    const save = async () => { while (await next()); await tap('Save result', 700); return (await savedRuns(page))[0]; };

    // the run, one page per string or one page for all of them
    await openEntry(page, entry);
    for (const label of ['Score string 1', 'Score stage 1', 'Score a run']) if (await shown(label)) { await tap(label, 600); break; }
    if (how.end) await pick(page, SCORE, AT_END);
    for (const [label, option] of Object.entries(how.choose ?? {})) await pick(page, label, option);
    if (how.press) await tap(how.press, 250);
    if (how.misses) await type(page.locator('input[placeholder="0"]:visible').first(), '2');
    const times = page.locator('input[placeholder="0.00"]:visible');
    if (how.waits) {
      for (const [what, time] of [['a run with nothing entered'], [`a run over par at ${how.waits} s with no miss`, how.waits]]) {
        if (time) await type(times.first(), time);
        await tap('Save result', 600);
        if ((await savedRuns(page)).length) { bad += 1; return [`     ${what}: it was saved`]; }
      }
      await type(times.first(), how.times[0]);
    }
    for (let string = 0; ; string += 1) {
      for (let box = 0; box < await times.count(); box += 1) if (!(await times.nth(box).inputValue())) await type(times.nth(box), how.times?.[string + box] ?? `${string + box + 2}.5`);
      const results = await shown('Save result') && !(await shown('See results'));
      if (how.tap) await tapTargets(string * 0.3);
      else if (how.end ? results : !results && await page.locator('input[placeholder="0"]:visible').count() > 2) await typeHits();
      if (!(await next())) break;
    }
    let saved = await save();
    if (!saved) return ['     nothing was saved'];
    if (how.old || how.untimed) { // opened again as an app that has just this run, saved the old way
      const without = (item) => ({ ...Object.fromEntries(Object.entries(item).filter(([key]) => !how.old?.includes(key))), ...(how.untimed ? { timeSeconds: 0, ...('hitFactor' in item ? { hitFactor: 0 } : {}) } : {}) });
      saved = { ...without(saved), stageResults: saved.stageResults.map(without) };
      const { errors } = page;
      await page.context().close();
      page = await openApp(browser, PORT, { runs: [saved], size: { width: 402, height: 874 }, scale: 1 });
      page.errors.push(...errors);
    }
    const tell = (what, wrong) => { if (wrong) bad += 1; lines.push(`     ${what}: ${wrong || 'everything kept'}`); };
    const told = [`${saved.tapHits?.length ?? 0} tapped hits`, `${saved.hits} of ${saved.shots}`, how.choose && saved.notes].filter(Boolean).join(', ');

    await edit();
    const again = await save();
    // an old run says from now on how it was scored and what it was scored from; its result must be the same
    tell(`saved as it is (${told})`, how.old ? changed(...[saved, again].map(({ timeSeconds, points, hits, shots, notes, tapHits }) => ({ timeSeconds, points, hits, shots, notes, ...(how.turned ? {} : { tapHits }) }))) : changed(saved, again));
    if (how.turned) tell('each string at the distance it was shot from', plain(stringsOf(saved).reverse()) === plain(stringsOf(again)) ? '' : 'its strings are not turned round');

    if (how.tap) {
      await edit();
      if (!(await shown('Clear all'))) await tap('Back');
      await tap('Clear all', 250);
      const rounds = await tapAll(-1.5);
      const now = await save();
      const others = again.tapHits.length - rounds;
      tell(`its last ${rounds} hits tapped again`, now.tapHits?.length !== again.tapHits.length ? `${now.tapHits?.length} of ${again.tapHits.length} tapped hits left`
        : plain(now.tapHits.slice(0, others)) !== plain(again.tapHits.slice(0, others)) ? 'the other strings\' hits changed'
          : plain(now.tapHits.slice(others)) === plain(again.tapHits.slice(others)) ? 'the new hits are not in it' : now.hits !== again.hits || now.timeSeconds !== again.timeSeconds ? changed(again, now) : '');
    }

    const before = (await savedRuns(page))[0];
    await edit();
    for (let back = 0; back < 8 && !(await page.getByRole('button', { name: SCORE, exact: true }).count()) && await shown('Back'); back += 1) await tap('Back', 400);
    if (await page.getByRole('button', { name: SCORE, exact: true }).count()) {
      if (before.scoringMode === AT_END) { await pick(page, SCORE, AT_END); await pick(page, SCORE, BY_STRING); }
      await pick(page, SCORE, AT_END);
      const now = await save();
      const total = ({ zoneHits, downHits, stageResults }) => zoneHits ?? downHits ?? ['a', 'c', 'd', 'm'].map((zone) => stageResults.reduce((sum, row) => sum + row[zone], 0));
      const score = (run) => ({ timeSeconds: run.timeSeconds, hits: run.hits, zones: Object.values(total(run)).join(' '), tapHits: run.tapHits });
      tell('the scoring choice changed', now.scoringMode !== AT_END ? 'it did not change' : changed(score(before), score(now)));
    }
    if (page.errors.length) tell('errors on the page', page.errors.join('; '));
    await page.context().close();
    return lines;
  }

  const jobs = [...KINDS];
  const work = async () => {
    for (let kind = jobs.shift(); kind; kind = jobs.shift()) {
      const lines = await check(kind).catch((error) => { bad += 1; return [`     could not be read: ${error.message.split('\n').slice(0, 3).join(' ')}`]; });
      console.log(`${kind.entry.name}, ${kind.kind}\n${lines.join('\n')}`);
    }
  };
  await Promise.all(Array.from({ length: Math.min(WORKERS, KINDS.length) }, work));
  console.log(bad ? `${bad} to look at` : `${KINDS.length} kinds of run: everything kept`);
  await browser.close();
  server.close();
})();
