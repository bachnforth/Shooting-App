// Helpers for checking the app at phone size with Playwright (a library that runs a browser by script). See README.md.
const fs = require('fs');
const http = require('http');
const path = require('path');
const { chromium, devices } = require('playwright');

const ROOT = path.join(__dirname, '..', '..');
const RUNS_KEY = '@shooting-progress/sessions-v1';

// the app's own data files, compiled on the fly, so a check never keeps its own copy of the entries
function appData() {
  const ts = require(path.join(ROOT, 'node_modules', 'typescript'));
  require.extensions['.ts'] = (module, file) => module._compile(ts.transpileModule(fs.readFileSync(file, 'utf8'),
    { compilerOptions: { module: 'commonjs', target: 'es2022', esModuleInterop: true } }).outputText, file);
  for (const kind of ['.png', '.jpg', '.jpeg', '.pdf', '.docx', '.xlsx']) require.extensions[kind] = (module) => { module.exports = 1; };
  const data = (name) => require(path.join(ROOT, 'src', 'data', `${name}.ts`));
  const skills = data('skillBuilderDrills');
  return {
    entries: [...data('classifiers').classifiers, ...data('importedDrills').importedDrills, ...data('practicalShootingStandards').practicalShootingStandards,
      ...skills.miniStageDrills, ...skills.skillBuilderDrills],
    ...data('skillSessions'), // skillSessionConfigs, tapTargetsFor, hitFactorPoints ...
    hitFactorStandards: data('parTimeStandards').hitFactorStandards,
  };
}

// serves a web export (or a copy of the live files) from this process, so nothing is left running afterwards; port 0 takes any free one
// (`port` in what it gives), so a check can run several times side by side
function serve(folder, port) {
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.ttf': 'font/ttf', '.pdf': 'application/pdf' };
  const missing = [];
  const server = http.createServer((request, response) => {
    const name = decodeURIComponent(request.url.split('?')[0]);
    const file = path.join(folder, name === '/' ? 'index.html' : name);
    if (!file.startsWith(path.resolve(folder)) || !fs.existsSync(file)) { missing.push(name); response.writeHead(404); response.end(); return; }
    response.writeHead(200, { 'Content-Type': types[path.extname(file)] ?? 'application/octet-stream' });
    fs.createReadStream(file).pipe(response);
  });
  return new Promise((resolve) => server.listen(port, () => resolve({ missing, port: server.address().port, close: () => { server.closeAllConnections(); server.close(); } })));
}

const wait = (page, ms = 300) => page.waitForTimeout(ms);
const pageText = async (page) => (await page.evaluate(() => document.body.innerText)).replace(/\n+/g, ' / ');
const savedRuns = (page) => page.evaluate((key) => JSON.parse(localStorage.getItem(key)) || [], RUNS_KEY);

// the app on a phone-sized page, with `runs` saved in it (newest first, as the app keeps them) and `store` for any other saved key; `size`
// for a page as tall as the whole screen (the home-screen app), `init` a function to run in the page before the app, and its argument
async function openApp(browser, port, { runs = [], store = {}, device = 'iPhone 13', timezone = 'UTC', scale, size, init } = {}) {
  const context = await browser.newContext({ ...devices[device], timezoneId: timezone, ...(scale ? { deviceScaleFactor: scale } : {}), ...(size ? { viewport: size } : {}) });
  if (init) await context.addInitScript(...init);
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  page.errors = [];
  page.on('pageerror', (error) => page.errors.push(error.message));
  await page.goto(`http://localhost:${port}/`);
  await page.evaluate(([key, value, more]) => {
    localStorage.setItem(key, JSON.stringify(value));
    Object.entries(more).forEach(([name, item]) => localStorage.setItem(name, JSON.stringify(item)));
  }, [RUNS_KEY, runs, store]);
  await page.reload();
  await wait(page, 2700); // the loading screen
  return page;
}

// opens an entry from Train's search, closing the entry page that is open first (Escape closes a page). Every entry page ends with the
// safety line; not every one has Your progress (Mock Stage Training saves nothing)
const LAST_LINE = 'Follow all range rules.';
async function openEntry(page, entry) {
  const box = page.locator('input[placeholder="Name, stage number or source"]');
  if (await page.evaluate((line) => [...document.querySelectorAll('div')].some((item) => !item.childElementCount && item.textContent.startsWith(line)), LAST_LINE)) {
    await page.keyboard.press('Escape');
    await wait(page, 350);
  }
  if (!(await box.count())) await page.getByText('Train', { exact: true }).first().tap();
  const name = entry.stageNumber ?? entry.name;
  await box.first().fill(name);
  const titles = page.getByText(name, { exact: true });
  for (let tries = 1; ; tries += 1) {
    await wait(page, 260);
    // a word like "Movement" is also a tag: the row's title is the largest text that matches
    const index = await titles.evaluateAll((items) => items.map((item) => parseFloat(getComputedStyle(item).fontSize)).reduce((best, size, at, all) => (size >= all[best] ? at : best), 0));
    // on a busy computer the list can still be changing here, and the row counted is gone: look again
    try { await titles.nth(index).tap(tries < 3 ? { timeout: 2000 } : undefined); break; } catch (error) { if (tries === 3) throw error; }
  }
  await page.getByText(LAST_LINE).last().waitFor({ state: 'attached' });
  await wait(page, 350);
}

const pick = async (page, label, option) => { // a drop-down: its button is named by its label
  await page.getByRole('button', { name: label, exact: true }).last().tap();
  await wait(page);
  await page.getByRole('button').filter({ has: page.getByText(option, { exact: true }) }).last().tap();
  await wait(page);
};
const typeNumber = async (page, text) => { // on the app's own keypad, once a number box is tapped
  for (const key of text) await page.getByRole('button', { name: key === '.' ? 'Point' : key, exact: true }).last().tap();
};
// taps a hit on the open target, in cm from the middle of the A zone (right and up are positive): the frame it stands in reaches 26 px past
// the scoring lines on every side (GUTTER, HitPatterns.tsx), and those are 45 cm apart; the A zone's middle is 22.5 cm across and 34 cm down
async function tapHit(page, right, up) {
  const box = await page.evaluate(() => {
    const frame = [...document.querySelectorAll('[aria-label="Target: tap where a shot hit"]')].filter((item) => item.getBoundingClientRect().height > 200).pop();
    if (!frame) return null;
    frame.scrollIntoView({ block: 'center' });
    const place = frame.getBoundingClientRect(); // the app measures a tap from the frame's outer corner
    return { x: place.x + 26, y: place.y + 26, width: place.width - 2 * 26 };
  });
  if (!box) throw new Error('no tap target on the page');
  await wait(page, 60);
  const perCm = box.width / 45;
  await page.touchscreen.tap(box.x + (22.5 + right) * perCm, box.y + (34 - up) * perCm);
  await wait(page, 130);
}

module.exports = { chromium, devices, ROOT, appData, serve, wait, pageText, savedRuns, openApp, openEntry, pick, typeNumber, tapHit };
