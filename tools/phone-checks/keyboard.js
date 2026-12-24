// Does a box for words stay in view above the phone's keyboard? A browser on a computer has no such keyboard, so this plays an iPhone's: it
// comes up over the page a moment after the box gets the cursor, tells the page only that its visible part got shorter, and slides the
// whole screen up when the box was behind it at the moment it was tapped (on the second phone a moment later still). Each box is tapped as low on the screen as it can stand, and
// right after the app's own keypad was used on the page (user, 2026-12-24: the note box was behind the keyboard).
// node tools/phone-checks/keyboard.js <web export, or the live copy's files> [name to look for]
const { chromium, appData, serve, wait, openApp, openEntry } = require('./kit.js');

const PORT = 8797;
const WORKERS = 7; // mostly waiting
const [folder, only] = process.argv.slice(2);
// the whole screen of a phone, its keyboard and the bar (arrows, a check mark) that floats over the page above it, from an iPhone's
// screenshot; the smallest iPhone's are Apple's own measures for it
const PHONES = [
  { name: '402 x 874', size: { width: 402, height: 874 }, keyboard: 328, bar: 58, late: 0 },
  { name: '375 x 667', size: { width: 375, height: 667 }, keyboard: 260, bar: 44, late: 150 },
];
const { entries } = appData();
const named = (name) => entries.find((entry) => entry.name === name || entry.stageNumber === name);

function playKeyboard({ keyboard, late }) {
  let up = 0; let slid = 0; let before;
  const view = new EventTarget();
  Object.defineProperties(view, { height: { get: () => innerHeight - up }, width: { get: () => innerWidth }, scale: { get: () => 1 }, offsetTop: { get: () => slid }, offsetLeft: { get: () => 0 } });
  Object.defineProperty(window, 'visualViewport', { get: () => view });
  const forWords = (item) => item instanceof HTMLElement && /^(TEXTAREA|INPUT)$/.test(item.tagName) && item.inputMode !== 'none';
  const change = () => {
    const open = forWords(document.activeElement);
    const slide = () => { slid = open ? Math.max(0, Math.min(keyboard, before + 8 - (innerHeight - keyboard))) : 0; };
    up = open ? keyboard : 0;
    if (late) setTimeout(slide, late); else slide();
    view.dispatchEvent(new Event('resize'));
  };
  document.addEventListener('focusin', (event) => { if (forWords(event.target)) { before = event.target.getBoundingClientRect().bottom; setTimeout(change, 250); } }, true);
  document.addEventListener('focusout', () => setTimeout(change, 250), true);
  // where the box with the cursor is on the screen, and the lowest the keyboard leaves in view
  window.boxNow = () => {
    let page = document.activeElement.parentElement;
    while (page && !/(auto|scroll)/.test(getComputedStyle(page).overflowY)) page = page.parentElement;
    const box = document.activeElement.getBoundingClientRect();
    return { top: Math.round(box.top - slid), bottom: Math.round(box.bottom - slid), pageTop: Math.max(0, Math.round((page?.getBoundingClientRect().top ?? 0) - slid)), end: innerHeight - up, up: up > 0 };
  };
}

const run = (entry, saved) => ({ id: 'saved', drillId: entry.id, completedAt: new Date(Date.UTC(2026, 11, 20, 17)).toISOString(), penalties: 0, firearm: '', notes: '', ...saved });
const taps = Array.from({ length: 6 }, (_, index) => ({ x: 21.5 + index * 0.6, y: 34 }));
const tap = async (page, text, ms = 700) => { await page.getByText(text, { exact: true }).last().tap(); await wait(page, ms); };
const edited = (name, saved) => ({ runs: [run(named(name), saved)], open: async (page) => { await tap(page, 'History'); await page.getByLabel(`${name} details`).first().tap(); await wait(page); await tap(page, 'Edit', 900); } });
const scored = (name, button = 'Score a run') => ({ open: async (page) => { await openEntry(page, named(name)); await tap(page, button); } });
const plan = async (page) => { await tap(page, 'Train'); await tap(page, 'Range plans'); await tap(page, 'Build a custom plan', 900); await tap(page, 'Next: choose entries', 900); };

// a page of each kind that has a box for words
const PAGES = Object.entries({
  'Train, Search': { open: (page) => tap(page, 'Train') },
  'Classifiers, Search': { open: async (page) => { await tap(page, 'Train'); await tap(page, 'Classifiers'); } },
  'Skills, Search': { open: async (page) => { await tap(page, 'Train'); await tap(page, 'Skills'); } },
  'Resources, Search': { open: (page) => tap(page, 'Resources') },
  'Create a drill': { open: async (page) => { // the round button beside the Drills title
    await tap(page, 'Train'); await tap(page, 'Drills');
    const at = await page.evaluate(() => [...document.querySelectorAll('div[tabindex="0"]')].map((item) => item.getBoundingClientRect()).filter((item) => item.right > innerWidth - 40 && item.top < 140 && item.width < 60).map((item) => [item.x + item.width / 2, item.y + item.height / 2])[0]);
    await page.touchscreen.tap(...at); await wait(page, 900);
  } },
  'A plan, Add entries': { open: plan },
  'A plan, its name': { open: async (page) => { await plan(page); await tap(page, 'Done', 900); } },
  'Score a run: El Presidente': scored('El Presidente'),
  'Score a run: Triple Ten Drill': scored('Triple Ten Drill'),
  'Score a run: IBX Pistol Standard': scored('IBX Pistol Standard'),
  'Results: J3 Tactical Pistol Standards': edited('J3 Tactical Pistol Standards', { timeSeconds: 12, hits: 6, shots: 6, points: 6, stageResults: Array.from({ length: 6 }, (_, index) => ({ stage: index + 1, timeSeconds: 2, a: 0, c: 0, d: 0, m: 0, points: 1, hitFactor: 0 })) }),
  'Results: Practical Accuracy': edited('Practical Accuracy', { distance: '7 yd', tapHits: taps, hits: 6, shots: 6, reps: [{ faults: [], seconds: 3.2, hits: [{ taps }] }] }),
  'A rep: Sight Tracking': scored('Sight Tracking', 'Start a session'),
  'A session\'s notes: Measurement Drill': scored('Measurement Drill', 'Start a session'), // its last part, Return
}).filter(([place]) => !only || new RegExp(only, 'i').test(place));

(async () => {
  const server = await serve(folder, PORT);
  const browser = await chromium.launch();
  let bad = 0; let checks = 0;

  // the boxes of the page on top, marked; each with the words over it
  const mark = (page) => page.evaluate(() => {
    const top = [...document.body.children].filter((part) => part.tagName === 'DIV' && part.innerText.trim()).pop();
    const seen = [...top.querySelectorAll('input, textarea')].filter((box) => box.getBoundingClientRect().height);
    const kinds = { words: seen.filter((box) => box.inputMode !== 'none'), number: seen.filter((box) => box.inputMode === 'none') };
    Object.entries(kinds).forEach(([kind, boxes]) => boxes.forEach((box, index) => box.setAttribute('data-check', `${kind}${index}`)));
    return { words: kinds.words.map((box) => box.parentElement.innerText.trim().split('\n')[0] || box.placeholder), numbers: kinds.number.length };
  });
  // slides the page: the box as low as it can stand, or the page to its end
  const slide = (page, name, low) => page.evaluate(([mark, lowest]) => {
    const box = document.querySelector(`[data-check=${mark}]`);
    let scroller = box.parentElement;
    while (scroller && !/(auto|scroll)/.test(getComputedStyle(scroller).overflowY)) scroller = scroller.parentElement;
    if (!scroller) return;
    if (lowest) scroller.scrollTop += box.getBoundingClientRect().bottom - Math.min(innerHeight, scroller.getBoundingClientRect().bottom) + 4;
    else scroller.scrollTop = scroller.scrollHeight;
  }, [name, low]);
  const rooms = (page) => page.evaluate(() => [...document.querySelectorAll('div')].filter((part) => part.style.paddingBottom).map((part) => part.style.paddingBottom).join(', '));
  const cursorIn = (page, name) => page.evaluate((mark) => document.activeElement?.getAttribute('data-check') === mark, name);
  const leave = async (page) => { await page.evaluate(() => document.activeElement?.blur()); await wait(page, 750); };

  async function check(page, place, phone) {
    const { words, numbers } = await mark(page);
    const say = (result, what) => { checks++; if (result) { bad++; console.log(`BAD  ${phone.name}, ${place}, ${what}: ${result}`); } };
    if (!words.length) { say('no box for words found', 'the page'); return; }
    const inView = async (name) => {
      await wait(page, 750);
      if (!await cursorIn(page, name)) return 'the cursor is not in the box';
      const box = await page.evaluate(() => window.boxNow());
      if (!box.up) return 'the keyboard did not come up';
      const end = box.end - phone.bar;
      return box.bottom > end ? `behind the keyboard: the box ends at ${box.bottom}, the keyboard starts at ${end}` : box.top < box.pageTop - 2 ? `off the top: the box starts at ${box.top}, the page at ${box.pageTop}` : '';
    };
    await leave(page); // Create a drill opens with the cursor in its first box
    const before = await rooms(page);
    const left = async () => { const now = await rooms(page); return now === before ? '' : `room left under the page: ${now}`; };
    for (const [index, label] of words.entries()) {
      const name = `words${index}`;
      const box = page.locator(`[data-check=${name}]`);
      await slide(page, name, true);
      await box.tap();
      say(await inView(name), `"${label}" tapped low on the screen`);
      await leave(page);
      say(await left(), `"${label}" done`);
      if (!numbers) continue;
      await page.locator('[data-check=number0]').tap();
      await wait(page, 250);
      await page.getByRole('button', { name: '1', exact: true }).last().tap();
      await slide(page, name, false);
      await wait(page, 100);
      await box.tap();
      say(await inView(name), `"${label}" tapped right after the keypad`);
      // and back to the keypad while the phone's keyboard is still up
      await page.locator('[data-check=number0]').tap();
      await wait(page, 750);
      say(await page.evaluate(() => {
        const keys = [...document.querySelectorAll('[role=button]')].filter((key) => key.getAttribute('aria-label') === 'Delete' && key.getBoundingClientRect().height > 40);
        const keypad = Math.min(...keys.map((key) => key.getBoundingClientRect().top));
        const box = document.activeElement.getBoundingClientRect();
        return !keys.length ? 'the keypad did not open' : box.bottom > keypad || box.top < 0 ? `the number box is at ${Math.round(box.top)} to ${Math.round(box.bottom)}, the keypad starts at ${Math.round(keypad)}` : '';
      }), `a number box tapped right after "${label}"`);
      await page.getByText('Done', { exact: true }).last().tap();
      await wait(page, 750);
      say(await left(), 'the keypad closed');
    }
  }

  const jobs = PHONES.flatMap((phone) => PAGES.map(([place, { runs = [], open }]) => async () => {
    const page = await openApp(browser, PORT, { runs, scale: 1, size: phone.size, init: [playKeyboard, phone] });
    try {
      await open(page);
      await check(page, place, phone);
      if (page.errors.length) { bad++; console.log(`BAD  ${phone.name}, ${place}: errors on the page`, page.errors); }
    } catch (error) { bad++; console.log(`BAD  ${phone.name}, ${place}: could not be read: ${error.message.split('\n').slice(0, 3).join(' ')}`); }
    await page.context().close();
  }));
  await Promise.all(Array.from({ length: WORKERS }, async () => { for (let job = jobs.shift(); job; job = jobs.shift()) await job(); }));
  console.log(bad ? `${bad} to look at, of ${checks} checks` : `${PAGES.length} pages on ${PHONES.length} phones, ${checks} checks: every box for words stays in view`);
  await browser.close();
  server.close();
})();
