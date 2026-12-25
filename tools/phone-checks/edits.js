// Does a saved Skills session keep everything when it is edited? Each kind of session is opened with Edit from History and saved again
// without a change, once as it is and once after opening rep 1 and tapping Save rep: what is saved must be what was there.
// node tools/phone-checks/edits.js <web export, or the live copy's files> [name to look for]
const { chromium, appData, serve, wait, savedRuns, openApp } = require('./kit.js');

const PORT = 8796;
const WORKERS = 7; // mostly waiting
const { entries, skillSessionConfigs, tapTargetsFor, hitFactorPoints, repTapsOf } = appData();
// hits round the A zone's middle, the first `low` of them low left (cm on the target)
const taps = (count, low = 0) => Array.from({ length: count }, (_, index) => (index < low ? { x: 13.5, y: 47 + index }
  : { x: 22.5 + ((index % 4) - 1.5) * 1.6, y: 34 + ((index % 3) - 1) * 1.8 }));
// a target behind a no-shoot is hit on the head, its last round on the no-shoot; one with hard cover on its sides, its last round on that
const overNoShoot = (count) => Array.from({ length: count }, (_, index) => ({ x: 22.5, y: index < count - 1 ? 5 : 30 }));
const besideCover = (count) => Array.from({ length: count }, (_, index) => ({ x: index < count - 1 ? 23.5 : 11.5, y: 34 }));
const hitsOn = (id, variant, extra = 0) => tapTargetsFor(skillSessionConfigs[id], variant).map((target) => ({ ...(target.name ? { target: target.name } : {}), taps: (target.noShoot ? overNoShoot : target.hardCover ? besideCover : taps)(target.rounds + extra) }));
// a session whose reps were all tapped, every hit an A but the ones on a cover: the hits the app keeps with it (repTapsOf) and its count of A hits;
// a round only on a no-shoot is not kept but counts all the same, one on hard cover or past the target's edge (its cardboard ends at 45.5 cm) is
// kept as a miss
const tapped = (reps, more) => (id) => {
  const read = reps.map((rep) => repTapsOf(skillSessionConfigs[id], rep));
  const [kept, noShoots] = [read.flatMap((rep) => rep.taps), read.reduce((sum, rep) => sum + rep.noShoots.only, 0)];
  return { reps, hits: kept.filter((tap) => tap.zone !== 'm' && tap.x < 45.5).length, shots: kept.length + noShoots, tapHits: kept, ...more };
};
const scored = { faults: [], variant: 'Paper in its place', seconds: 7.4, hits: hitsOn('skill-unmounted-movement', 'Paper in its place') };
scored.points = hitFactorPoints(skillSessionConfigs['skill-unmounted-movement'], scored, 'Minor');
const withSteel = { faults: [], variant: 'Steel popper', seconds: 6.9, hits: hitsOn('skill-unmounted-movement', 'Steel popper'), steel: ['Down'] };
withSteel.points = hitFactorPoints(skillSessionConfigs['skill-unmounted-movement'], withSteel, 'Minor');
const onCourse = (id, variant, more) => {
  const rep = { faults: [], variant, seconds: 7.1, hits: hitsOn(id, variant), ...more };
  return { ...rep, points: hitFactorPoints(skillSessionConfigs[id], rep, 'Minor') };
};
const [behindSteel, behindPaper] = [onCourse('skill-mounted-movement', 'Steel popper', { steel: ['Missed'] }), onCourse('skill-mounted-movement', 'Paper in its place')];
const shotTwice = onCourse('skill-hitting-the-spot', 'Steel popper', { steel: ['Down'] }); // four rounds on position 1's target
const fourTimes = onCourse('skill-go-stop'); // eight rounds on position 1's target, a round on position 2's no-shoot
const pastCover = onCourse('skill-shooting-on-move'); // a miss on position 1's hard cover, a round on position 2's no-shoot
// a make-up shot on every target: the misses above are made up, the hit on the no-shoot stays
const madeUp = onCourse('skill-shooting-on-move', undefined, { hits: hitsOn('skill-shooting-on-move', undefined, 1), shotTimes: [1.4, 1.62, 1.85, 2.5, 2.74, 2.96, 3.5, 3.73, 3.94, 4.5, 4.71, 4.93, 6.6, 6.84, 7.1] });
// hits on a line, which score the higher zone the bullet touches (user, 2026-12-25): the A zone beside position 1's hard cover, and the top of
// position 2's no-shoot, a C and a no-shoot hit: 9 A's, that C and that hit are 45 + 3 - 10 = 38
const onLines = { faults: [], seconds: 7.1, points: 38, hits: hitsOn('skill-shooting-on-move').map((target, place) => ({ ...target, taps: place === 0 ? [{ x: 23.5, y: 34 }, { x: 30.4, y: 34 }] : place === 4 ? [{ x: 22.5, y: 5 }, { x: 25, y: 14.7 }] : taps(2) })) };
const lineHits = onLines.hits.flatMap((target) => target.taps);
const scoredByLine = { powerFactor: 'Minor', timeSeconds: 7.1, points: 38, hits: 9, shots: 10, reps: [onLines], tapHits: lineHits.map((tap) => (tap.y === 14.7 ? { ...tap, ns: true } : tap)) };
// the same rep as it was saved until then, by the middle of each hit: 8 A's, a miss on the black and a C, 40 - 10 + 3 = 33
const scoredByMiddle = { ...scoredByLine, points: 33, hits: 8, reps: [{ ...onLines, points: 33 }], tapHits: lineHits.map((tap) => (tap.x === 30.4 ? { ...tap, covered: true } : tap)) };
const scoredAgain = (saved) => ({ ...saved, ...scoredByLine });
// the popper starts the mover, so it is down on every rep and never asked; for two versions (v593 and v594, 2026-12-24 and 12-25) it was marked
// Down or Missed: missed with the mover's hits tapped, or with none to tap
const notStarted = onCourse('skill-moving-targets', 'Popper, mover, paper', { steel: ['Missed'], hits: [{ target: 'Paper target', taps: taps(2) }] });
const stoodStill = onCourse('skill-moving-targets', 'Popper, mover, paper', { steel: ['Missed'], hits: [{ target: 'Paper target', taps: taps(2) }, { target: 'Mover', taps: [{ x: 48.5, y: 34 }, { x: 48.5, y: 41 }] }] });
const moverOut = onCourse('skill-moving-targets', 'Popper, mover, paper', { steel: ['Down'] });
// a rep saved again counts its popper as down, as every rep does now; one with no hits on the mover waits for them
const popperDown = (saved) => {
  const rep = { ...saved.reps[0], steel: ['Down'] };
  rep.points = hitFactorPoints(skillSessionConfigs['skill-moving-targets'], rep, 'Minor');
  return { ...saved, reps: [rep, ...saved.reps.slice(1)], points: saved.points - saved.reps[0].points + rep.points };
};
const WAITS = () => 'waits';
const tableStart = { faults: [], seconds: 3.1, shotTimes: [1.5, 1.75, 2.1, 2.3, 2.8, 3.1], hits: hitsOn('skill-special-table-loaded') };
tableStart.points = hitFactorPoints(skillSessionConfigs['skill-special-table-loaded'], tableStart, 'Minor');

const KINDS = [
  ['tapped after each rep, times and splits', 'skill-practical-accuracy', { distance: '7 yd', hits: 10, shots: 12, tapHits: [...taps(6, 2), ...taps(6)], timeSeconds: 3.3, reps: [{ faults: [], seconds: 3.2, shotTimes: [1.6, 1.9, 2.2, 2.5, 2.8, 3.2], hits: [{ taps: taps(6, 2) }] }, { faults: [], seconds: 3.4, hits: [{ taps: taps(6) }] }] }],
  ['tapped once at the end, times', 'skill-practical-accuracy', { distance: '7 yd', hits: 10, shots: 12, tapHits: taps(12, 2), timeSeconds: 3.3, reps: [{ faults: [], seconds: 3.2 }, { faults: [], seconds: 3.4 }] }],
  ['tapped once at the end, no times', 'skill-group-shooting', { distance: '10 yd', hits: 10, shots: 10, tapHits: taps(10), reps: [{ faults: [] }, { faults: [] }] }],
  ['three targets tapped once at the end, times', 'skill-distance-changeup', { hits: 6, shots: 6, tapHits: taps(6), timeSeconds: 4.1, reps: [{ faults: [], seconds: 4.1 }] }],
  ['not tapped, times', 'skill-practical-accuracy', { distance: '7 yd', hits: 2, shots: 2, timeSeconds: 3.3, reps: [{ faults: [], seconds: 3.2 }, { faults: [], seconds: 3.4 }] }],
  ['hits on every rep, times', 'skill-target-transitions', tapped([{ faults: [], variant: '3 targets', seconds: 3.6, hits: hitsOn('skill-target-transitions', '3 targets') }], { timeSeconds: 3.6 })],
  ['scored by hit factor', 'skill-unmounted-movement', tapped([scored, scored], { powerFactor: 'Minor', points: scored.points * 2, timeSeconds: 14.8 })],
  ['scored by hit factor, with steel', 'skill-unmounted-movement', tapped([withSteel], { powerFactor: 'Minor', points: withSteel.points, timeSeconds: 6.9 })],
  ['scored by hit factor, with a no-shoot and steel', 'skill-mounted-movement', tapped([behindSteel, behindSteel], { powerFactor: 'Minor', points: behindSteel.points * 2, timeSeconds: 14.2 })],
  ['scored by hit factor, with a no-shoot and a paper popper', 'skill-mounted-movement', tapped([behindPaper], { powerFactor: 'Minor', points: behindPaper.points, timeSeconds: 7.1 })],
  ['scored by hit factor, with one target shot twice', 'skill-hitting-the-spot', tapped([shotTwice, shotTwice], { powerFactor: 'Minor', points: shotTwice.points * 2, timeSeconds: 14.2 })],
  ['scored by hit factor, with one target shot four times and a no-shoot', 'skill-go-stop', tapped([fourTimes, fourTimes], { powerFactor: 'Minor', points: fourTimes.points * 2, timeSeconds: 14.2 })],
  ['scored by hit factor, with hard cover and a no-shoot', 'skill-shooting-on-move', tapped([pastCover, pastCover], { powerFactor: 'Minor', points: pastCover.points * 2, timeSeconds: 14.2 })],
  ['scored by hit factor, with make-up shots and splits', 'skill-shooting-on-move', tapped([madeUp, pastCover], { powerFactor: 'Minor', points: madeUp.points + pastCover.points, timeSeconds: 14.2 })],
  ['from before it was scored by hit factor, with a mistake no longer listed', 'skill-hitting-the-spot', { hits: 1, shots: 2, timeSeconds: 8.8, reps: [{ faults: ['over-confirmed'], clean: false, seconds: 8.9 }, { faults: [], clean: true, seconds: 8.7 }] }],
  ['from before it was scored by hit factor, times', 'skill-mounted-movement', { hits: 2, shots: 2, timeSeconds: 3.5, reps: [{ faults: [], seconds: 3.6 }, { faults: [], seconds: 3.4 }] }],
  ['from before it was scored by hit factor, with the old clean call', 'skill-mounted-movement', { hits: 1, shots: 2, reps: [{ faults: ['rushed'], clean: false }, { faults: [], clean: true }] }],
  ['three targets tapped once at the end, one round on the no-shoot', 'skill-distance-changeup', { hits: 5, shots: 6, tapHits: taps(5), timeSeconds: 4.1, reps: [{ faults: [], seconds: 4.1 }] }],
  ['three targets tapped after each rep, one round on the no-shoot', 'skill-distance-changeup', tapped([{ faults: [], seconds: 4.1, hits: hitsOn('skill-distance-changeup') }], { timeSeconds: 4.1 })],
  ['scored by hit factor, with hits on a line', 'skill-shooting-on-move', scoredByLine],
  ['from before a hit on a line scored the higher zone', 'skill-shooting-on-move', scoredByMiddle, undefined, scoredAgain],
  ['from before a hit on a line scored the higher zone, tapped once at the end', 'skill-practical-accuracy', { distance: '7 yd', hits: 5, shots: 6, tapHits: [...taps(5), { x: 30.4, y: 34 }], timeSeconds: 3.2, reps: [{ faults: [], seconds: 3.2 }] }, undefined, (saved) => ({ ...saved, hits: 6 })],
  ['three targets tapped once at the end, one hit on the head and the no-shoot', 'skill-distance-changeup', { hits: 5, shots: 6, tapHits: [...taps(5), { x: 25, y: 14.7, ns: true }], timeSeconds: 4.1, reps: [{ faults: [], seconds: 4.1 }] }],
  ['scored by hit factor, with a target order and splits', 'skill-special-table-loaded', tapped([tableStart], { powerFactor: 'Minor', points: tableStart.points, timeSeconds: 3.1, targetOrder: 'Left to right' })],
  ['scored by hit factor, with a kind of mover and a chosen order', 'skill-moving-targets', tapped([moverOut, moverOut], { powerFactor: 'Minor', points: 2 * moverOut.points, timeSeconds: 14.2, mover: 'Drop turner' })],
  ['from before the kind of mover was asked', 'skill-moving-targets', tapped([moverOut], { powerFactor: 'Minor', points: moverOut.points, timeSeconds: 7.1 })],
  ['from when its popper could be missed, the mover tapped', 'skill-moving-targets', tapped([stoodStill, moverOut], { powerFactor: 'Minor', points: moverOut.points + stoodStill.points, timeSeconds: 14.2 }), popperDown],
  ['from when its popper could be missed, the mover not tapped', 'skill-moving-targets', tapped([notStarted, moverOut], { powerFactor: 'Minor', points: notStarted.points + moverOut.points, timeSeconds: 14.2 }), WAITS],
  ['from before its order was asked, times', 'skill-moving-targets', { hits: 1, shots: 2, timeSeconds: 4.5, reps: [{ faults: ['spot'], clean: false, seconds: 4.6 }, { faults: [], clean: true, seconds: 4.4 }] }],
  ['one level, times', 'skill-confirmation', tapped([{ faults: [], variant: 'Confirmation 2', seconds: 1.4, hits: hitsOn('skill-confirmation', 'Confirmation 2') }], { timeSeconds: 1.4 })],
  ['a rhythm on every rep', 'skill-rhythm-drill', tapped([{ faults: [], seconds: 0.4, hits: hitsOn('skill-rhythm-drill') }], { timeSeconds: 0.4 })],
  ['notes only', 'skill-sight-tracking', { hits: 2, shots: 2, reps: [{ faults: [], note: 'Dot lifted straight up.' }, { faults: [], note: 'Lost it on shot 3.' }] }],
  ['from before every rep was tapped', 'skill-target-transitions', { hits: 2, shots: 2, timeSeconds: 3.5, reps: [{ faults: [], variant: '3 targets', seconds: 3.6 }, { faults: [], variant: '3 targets', seconds: 3.4 }] }],
  ['with the old clean call', 'skill-practical-accuracy', { distance: '7 yd', hits: 1, shots: 2, timeSeconds: 3.3, reps: [{ faults: ['Rushed the shots'], clean: false, seconds: 3.2 }, { faults: [], clean: true, seconds: 3.4 }] }],
].map(([kind, id, saved, again, opened]) => ({ kind, again, opened, entry: entries.find((entry) => entry.id === id), saved: typeof saved === 'function' ? saved(id) : saved }))
  .filter(({ kind, entry }) => !process.argv[3] || new RegExp(process.argv[3], 'i').test(`${entry.name} ${kind}`));

// the same whatever order the fields were saved in
const plain = (value) => JSON.stringify(value, (_, item) => (item && typeof item === 'object' && !Array.isArray(item)
  ? Object.fromEntries(Object.entries(item).filter(([, part]) => part !== undefined).sort(([a], [b]) => (a < b ? -1 : 1))) : item));
const repText = (rep) => [rep.seconds ? `${rep.seconds} s` : 'no time', rep.shotTimes ? 'splits' : '', rep.hits ? `${rep.hits.reduce((sum, target) => sum + target.taps.length, 0)} hits` : '', rep.note ? 'note' : ''].filter(Boolean).join(', ');
const brief = (run) => `${run.hits} of ${run.shots}, ${run.tapHits?.length ?? 0} tapped, time ${run.timeSeconds ?? 'none'}, reps: ${run.reps.map(repText).join(' | ')}`;

(async () => {
  const server = await serve(process.argv[2], PORT);
  const browser = await chromium.launch();
  let bad = 0;

  // again: what Save rep changes in a session; opened: what the app changes in it as it opens
  async function edit({ entry, saved, again, opened = (session) => session }, change) {
    const before = JSON.parse(JSON.stringify({ id: 'saved', drillId: entry.id, completedAt: new Date(Date.UTC(2026, 11, 20, 17)).toISOString(), penalties: 0, firearm: '', notes: '', ...saved }));
    const page = await openApp(browser, PORT, { runs: [before], scale: 1 });
    const tap = async (text, ms = 500) => { await page.getByText(text, { exact: typeof text === 'string' }).last().tap(); await wait(page, ms); };
    const toEnd = () => page.evaluate(() => [...document.querySelectorAll('div')].filter((part) => part.scrollHeight > part.clientHeight + 40 && /auto|scroll/.test(getComputedStyle(part).overflowY))
      .forEach((part) => { part.scrollTop = part.scrollHeight; }));
    await tap('History');
    await page.getByLabel(`${entry.name} details`).first().tap();
    await wait(page, 300);
    await tap('Edit', 800);
    const wanted = change && again ? again(before) : opened(before);
    let result;
    if (change) {
      await page.getByLabel('Change rep 1').tap();
      await wait(page, 600);
      await toEnd();
      await tap('Save rep', 600);
      const waits = await page.getByText('Save rep', { exact: true }).count() > 0;
      if (waits !== (wanted === 'waits')) result = waits ? 'Save rep does nothing: the page waits for something this session was not asked' : 'Save rep saves a rep with hits missing';
      else if (waits) { await page.context().close(); return '     after Save rep: waits for the hits still to tap'; }
    }
    if (!result) {
      await toEnd();
      await tap(/^Save session/, 600);
      const after = (await savedRuns(page))[0];
      if (plain(after) !== plain(wanted)) result = `not kept\n       before: ${brief(before)}\n       after:  ${brief(after)}`;
    }
    if (page.errors.length) result = `${result ?? ''} errors on the page: ${page.errors.join('; ')}`;
    await page.context().close();
    if (result) bad++;
    return `     ${change ? 'after Save rep' : 'saved as it is'}: ${result ?? (wanted === before ? 'everything kept' : wanted === opened(before) || plain(wanted) === plain(opened(before)) ? 'scored again by the lines its hits touch, the rest kept' : 'its popper down, the rest kept')}`;
  }

  const jobs = [...KINDS];
  const work = async () => {
    for (let kind = jobs.shift(); kind; kind = jobs.shift()) {
      const lines = [];
      for (const change of [false, true]) lines.push(await edit(kind, change).catch((error) => { bad++; return `     could not be read: ${error.message.split('\n').slice(0, 3).join(' ')}`; }));
      console.log(`${kind.entry.name}, ${kind.kind}\n${lines.join('\n')}`);
    }
  };
  await Promise.all(Array.from({ length: WORKERS }, work));
  console.log(bad ? `${bad} of ${KINDS.length * 2} to look at` : `${KINDS.length} kinds of session: everything kept`);
  await browser.close();
  server.close();
})();
