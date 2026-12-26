// The demo video's footage, scene by scene: what is tapped and scrolled, and on which frame. The music runs at 120 beats a minute and the
// video at 60 frames a second, so a beat is 30 frames: taps and page changes sit on beats or on halves and quarters of one.
const { RUN_TIME, RUN_HITS, HOLD_HITS, HOLD_FROM, HOLD_TO, STRING_TIMES, REPS, sessionInProgress } = require('./sample-data.js');

const BEAT = 30;
const TAP_TARGET = '[aria-label="Target: tap where a shot hit"]';

// where a hit is on the open target, in points on the screen (as tapHit in tools/phone-checks/kit.js, without moving the page)
async function hitPoint(r, [right, up]) {
  const box = await r.page.evaluate((name) => {
    const frame = [...document.querySelectorAll(name)].filter((item) => item.getBoundingClientRect().height > 200).pop();
    const place = frame.getBoundingClientRect();
    return { x: place.x + 26, y: place.y + 26, width: place.width - 52, height: place.height - 52 };
  }, TAP_TARGET);
  const perCm = box.width / 45;
  return [box.x + (22.5 + right) * perCm, box.y + (34 - up) * perCm];
}
const target = (r) => r.page.locator(TAP_TARGET).last();
const zoneShown = (r) => target(r).evaluate((frame) => frame.innerText.trim().slice(-1)); // in the magnifier
const key = (r, name) => r.page.getByRole('button', { name: name === '.' ? 'Point' : name, exact: true }).last();
const openEntry = async (r, name) => {
  await r.tap(r.text('Train')); await r.settle();
  await r.page.locator('input').first().fill(name); await r.settle();
  await r.tap(r.text(name)); await r.settle(60);
};
const type = async (r, box, digits) => { await r.tap(box); await r.settle(); for (const digit of digits) await r.tap(key(r, digit)); }; // off camera
const timeBox = (r) => r.page.locator('input[placeholder="0.00"]').last();

// El Presidente's scorecard, in three steps: the time, the hits, the class
const openScorecard = async (r) => { await openEntry(r, 'El Presidente'); await r.tap(r.text('Score a run')); await r.settle(); };
async function typeTime(r) {
  await r.until(1 * BEAT); await r.tap(timeBox(r)); await r.settle();
  let at = 2 * BEAT;
  for (const digit of RUN_TIME) { await r.until(at); await r.tap(key(r, digit), 'key'); at += BEAT / 2; }
  await r.until(4.5 * BEAT); await r.tap(key(r, 'Done')); await r.settle();
  await r.until(5.5 * BEAT); await r.tap(r.text('Tap hits on the target'));
  await r.scrollUnder(target(r), 150, 1.25 * BEAT, 'inOut');
}
async function tapHits(r, hits) {
  const beats = [8, 8.5, 9, 9.5, 10, 10.25, 10.5, 10.75, 11, 11.25, 11.5, 11.75];
  for (const [index, hit] of hits.entries()) { await r.until(Math.round(beats[index] * BEAT)); await r.tapAt(...await hitPoint(r, hit), 'hit'); }
}
const showClass = (r) => r.scrollUnder(r.text('Classification'), 110, 1.5 * BEAT, 'inOut');

const saving = (hits) => ({ length: 12 * BEAT, async before(r) {
  await openScorecard(r); await type(r, timeBox(r), RUN_TIME);
  await r.tap(key(r, 'Done')); await r.settle(); await r.tap(r.text('Tap hits on the target')); await r.settle();
  await r.scrollUnder(target(r), 150, 2);
  for (const hit of hits) { await r.tapAt(...await hitPoint(r, hit)); await r.roll(3); }
  await r.scrollUnder(r.text('Classification'), 110, 2);
}, async record(r) {
  await r.until(1 * BEAT);
  await r.scrollTo(99999, 1.25 * BEAT, 'inOut');
  await r.until(3 * BEAT); await r.tap(r.text('Save result')); await r.settle(45);
  await r.until(4.5 * BEAT);
  await r.scrollUnder(r.text('Your progress'), 110, 1.5 * BEAT, 'inOut');
  await r.until(12 * BEAT);
} });

const clips = {
  // the app's own loading screen, from its first frame, then Home (recorded extra sharp: the camera starts right on the target)
  intro: { fresh: true, scale: 4, length: 8 * BEAT, async record(r) { await r.roll(200); await r.until(8 * BEAT); } },

  // Home, Train, the 63 classifiers, El Presidente
  browse: { length: 12 * BEAT, async record(r) {
    await r.until(1 * BEAT); await r.tap(r.text('Train')); await r.settle();
    await r.until(3 * BEAT); await r.tap(r.text('Classifiers')); await r.settle();
    await r.until(4 * BEAT);
    const row = r.text('El Presidente');
    await r.scrollUnder(row, 400, 6 * BEAT, 'inOut');
    await r.until(11 * BEAT); await r.tap(row); await r.settle(); await r.until(12 * BEAT);
  } },

  // the stage's page: the setup drawing, then the start position, the course of fire and the magazines
  stage: { length: 12 * BEAT, async before(r) { await openEntry(r, 'El Presidente'); }, async record(r) {
    await r.until(5 * BEAT);
    await r.scrollUnder(r.text('Stage procedure & loadout'), 96, 2 * BEAT, 'inOut');
    await r.until(11 * BEAT); await r.tap(r.text('Score a run')); await r.settle(); await r.until(12 * BEAT);
  } },

  // scoring it: the time on the app's keypad, then the twelve hits
  score: { length: 20 * BEAT, before: openScorecard, async record(r) {
    await typeTime(r);
    await tapHits(r, RUN_HITS);
    await r.until(16 * BEAT);
    await showClass(r);
    await r.until(20 * BEAT);
  } },

  // the same in the longer film, with the last hit placed by press and hold: next to the A zone's line it is a C, on the line an A
  // (recorded extra sharp: the camera comes that close)
  scoreHold: { length: 26 * BEAT, scale: 4, before: openScorecard, async record(r) {
    await typeTime(r);
    await tapHits(r, HOLD_HITS);
    await r.until(12 * BEAT); await r.press(...await hitPoint(r, HOLD_FROM)); await r.roll(BEAT); // the magnifier opens after 0.3 s
    await r.until(14 * BEAT);
    await r.slide(...await hitPoint(r, HOLD_TO), 1.25 * BEAT, async () => { if (!r.marks.line && await zoneShown(r) === 'A') r.mark('line'); });
    await r.until(18 * BEAT); await r.lift();
    await r.until(22 * BEAT);
    await showClass(r);
    await r.until(26 * BEAT);
  } },

  // the class, the save, and the chart with the new run on it (and its hits further down: each film shows its own twelve)
  progress: saving(RUN_HITS),
  progressHold: saving([...HOLD_HITS, HOLD_TO]),

  // a pass/fail standard: the end of string 5 (a pass), string 6 (over its par time), the results. Only in the longer film
  standard: { length: 10 * BEAT, async before(r) {
    await openEntry(r, 'J3 Tactical Pistol Standards'); await r.tap(r.text('Score string 1')); await r.settle(60);
    for (const time of STRING_TIMES.slice(0, 4)) { await type(r, timeBox(r), time); await r.tap(key(r, 'Done')); await r.settle(); await r.tap(r.text('Next string →')); await r.settle(60); }
    await type(r, timeBox(r), STRING_TIMES[4].slice(0, -1));
  }, async record(r) {
    await r.until(0.5 * BEAT); await r.tap(key(r, STRING_TIMES[4].slice(-1)), 'key');
    await r.until(1 * BEAT); r.mark('pass'); await r.tap(key(r, 'Done')); await r.settle();
    await r.until(2.5 * BEAT); await r.tap(r.text('Next string →')); await r.settle();
    await r.until(3.25 * BEAT); await r.tap(timeBox(r)); await r.settle(12);
    for (const [index, digit] of [...STRING_TIMES[5]].entries()) { await r.until(Math.round((3.75 + index / 4) * BEAT)); if (!index) r.mark('over'); await r.tap(key(r, digit), 'key'); }
    await r.until(5 * BEAT); await r.tap(key(r, 'Done')); await r.settle();
    await r.until(6 * BEAT); await r.tap(r.text('See results')); await r.settle();
    await r.until(10 * BEAT);
  } },

  // a Skills session: the last rep's six hits, then what they show
  coach: { length: 20 * BEAT, logged: 1, store: sessionInProgress, async before(r) { await openEntry(r, 'Practical Accuracy'); await r.tap(r.page.getByText(/^Continue session/).last()); await r.settle(60); }, async record(r) {
    for (const [index, hit] of REPS[3].entries()) { await r.until((1.5 + index / 2) * BEAT); await r.tapAt(...await hitPoint(r, hit), 'hit'); }
    await r.until(5.5 * BEAT); await r.tap(r.text('Finish')); await r.settle();
    await r.until(10 * BEAT);
    await r.scrollUnder(r.text('What to work on'), 84, 1.5 * BEAT, 'inOut');
    await r.until(20 * BEAT);
  } },

  // what you have at the range, and how many entries that leaves. Only in the longer film
  range: { length: 10 * BEAT, async before(r) {
    await r.tap(r.text('Train')); await r.settle(); await r.tap(r.text('Range plans')); await r.settle(); await r.tap(r.text('Build a custom plan')); await r.settle(60);
    await r.scrollTo(22, 2); // where the app's keypad moves it anyway, to keep the last box in sight
  }, async record(r) {
    const box = (label) => r.page.getByText(label, { exact: true }).last().locator('xpath=..').locator('input');
    let at = 0.5;
    for (const [label, digits] of [['Paper', '3'], ['Steel', '0'], ['Farthest distance (yd)', '15']]) {
      await r.until(at * BEAT); await r.tap(box(label)); at += 0.5;
      for (const digit of digits) { await r.until(at * BEAT); await r.tap(key(r, digit), 'key'); at += 0.5; }
    }
    await r.until(at * BEAT); await r.tap(key(r, 'Done')); await r.settle();
    await r.until(4.5 * BEAT); await r.scrollTo(99999, 1.5 * BEAT, 'inOut'); r.mark('fit');
    await r.until(10 * BEAT);
  } },

  // range plans: a focus, the plan, the day
  plan: { length: 8 * BEAT, async before(r) { await r.tap(r.text('Train')); await r.settle(); await r.tap(r.text('Range plans')); await r.settle(); }, async record(r) {
    await r.until(1 * BEAT); await r.tap(r.page.getByRole('button', { name: 'Training focus', exact: true })); await r.settle();
    await r.until(2 * BEAT); await r.tap(r.text('Accuracy')); await r.settle();
    await r.until(3 * BEAT);
    await r.scrollUnder(r.text('Your plans'), 90, 2.5 * BEAT, 'inOut');
    await r.until(7 * BEAT); await r.tap(r.text('Start at the range')); await r.settle(); await r.until(8 * BEAT);
  } },

  // the coaching after the day
  advice: { length: 9 * BEAT, logged: 6, day: 'open', async before(r) { await r.tap(r.text('Train')); await r.settle(); await r.tap(r.text('Range day in progress')); await r.settle(); }, async record(r) {
    await r.until(0.5 * BEAT); await r.scrollTo(99999, BEAT, 'inOut');
    await r.until(2 * BEAT); await r.tap(r.text('Finish and get coaching')); await r.settle();
    await r.until(3 * BEAT);
    await r.scrollUnder(r.text('What the results show'), 84, 1.25 * BEAT, 'inOut');
    await r.until(6 * BEAT);
    await r.scrollUnder(r.text('Recommended training'), 84, 1.25 * BEAT, 'inOut');
    await r.until(9 * BEAT);
  } },

  // everything saved, and the files to print
  history: { length: 6 * BEAT, logged: 6, day: 'finished', async before(r) { await r.tap(r.text('History')); await r.settle(); }, async record(r) {
    await r.until(1 * BEAT); await r.scrollTo(620, 2.5 * BEAT, 'inOut'); await r.until(6 * BEAT);
  } },
  library: { length: 6 * BEAT, async before(r) { await r.tap(r.text('Resources')); await r.settle(); await r.tap(r.text('Drills')); await r.settle(); await r.skip(500); }, async record(r) {
    await r.until(1 * BEAT); await r.scrollTo(760, 2.5 * BEAT, 'inOut'); await r.until(6 * BEAT);
  } },
};

// the range day filling up: one picture with none logged up to all six
for (let logged = 0; logged <= 6; logged += 1) {
  clips[`day${logged}`] = { length: 1, logged, day: 'open', async before(r) {
    await r.tap(r.text('Train')); await r.settle(); await r.tap(r.text('Range day in progress')); await r.settle();
  }, async record(r) { await r.until(1); } };
}

module.exports = { clips, BEAT };
