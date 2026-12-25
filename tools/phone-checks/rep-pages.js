// Every Skill whose hits are tapped, its whole rep page as a picture before any tap and after one, in two builds, pixel by pixel:
// sessions.js compares words only, and with nothing tapped.
// node tools/phone-checks/rep-pages.js <old web export> <new web export> <folder for the pictures that differ> [name to look for]
const fs = require('fs');
const path = require('path');
const { chromium, appData, serve, wait, openApp, openEntry, pick, tapHit } = require('./kit.js');

const [oldFolder, newFolder, out, only] = process.argv.slice(2);
const PORTS = [8801, 8802];
const WORKERS = 4;
const { entries, skillSessionConfigs, tapTargetsFor } = appData();
const tapped = (config) => [config.targetChoices?.[0]?.name, ...(config.variants ?? []).map((variant) => variant.name), undefined].some((name) => tapTargetsFor(config, name).length);
const list = entries.filter((entry) => skillSessionConfigs[entry.id] && tapped(skillSessionConfigs[entry.id]) && (!only || new RegExp(only, 'i').test(entry.name)));

// the largest difference between two pictures at any point, in brightness steps of 255: a busy computer can draw the same page 1 step
// apart, which no eye can see, so only more than that counts. The PNG reader is Playwright's own.
const { PNG } = require(path.join(path.dirname(require.resolve('playwright-core/package.json', { paths: [path.dirname(require.resolve('playwright'))] })), 'lib', 'utilsBundle'));
const apart = (one, other) => {
  if (!Buffer.compare(one, other)) return 0;
  const [a, b] = [one, other].map((png) => PNG.sync.read(png));
  return a.width !== b.width || a.height !== b.height ? 255 : a.data.reduce((most, value, index) => Math.max(most, Math.abs(value - b.data[index])), 0);
};

// the page once it has stopped changing (a button fades in, a page slides up): two pictures in a row that are the same
const settled = async (page) => {
  let last = await page.screenshot();
  for (let tries = 0; tries < 8; tries += 1) {
    await wait(page, 200);
    const now = await page.screenshot();
    if (!Buffer.compare(last, now)) return now;
    last = now;
  }
  return last;
};

const pictures = async (browser, port, entry) => {
  const config = skillSessionConfigs[entry.id];
  const page = await openApp(browser, port, { runs: [], scale: 1, size: { width: 390, height: 1300 } });
  await openEntry(page, entry);
  await page.getByText('Start a session', { exact: true }).first().tap(); await wait(page, 450);
  // the New session page asks some of these, or is skipped
  const choices = [...(config.targetChoiceLabel === 'Target order' ? [] : ['Target order', 'Target order at position 2'].map((label) => [label, 'Left to right'])),
    ...(config.targetChoices ? [[config.targetChoiceLabel ?? 'Targets', config.targetChoices[0].name]] : []), ['Mover', 'Swinger'], ['Times', 'On'], ['Tap hits', 'After each rep']];
  for (const [label, value] of choices) if (await page.getByRole('button', { name: label, exact: true }).count()) await pick(page, label, value);
  const start = page.getByText('Start rep 1', { exact: true });
  if (await start.count()) await start.last().tap();
  await wait(page, 600);
  const before = await settled(page);
  await tapHit(page, -1.6, 2.2); await wait(page, 700);
  const after = await settled(page);
  const errors = page.errors.join(' ');
  await page.context().close();
  return { before, after, errors };
};

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const servers = await Promise.all([serve(oldFolder, PORTS[0]), serve(newFolder, PORTS[1])]);
  const browser = await chromium.launch();
  const waiting = [...list]; let same = 0; let differ = 0; let failed = 0;
  await Promise.all(Array.from({ length: WORKERS }, async () => {
    for (let entry = waiting.shift(); entry; entry = waiting.shift()) {
      try {
        const [was, is] = await Promise.all(PORTS.map((port) => pictures(browser, port, entry)));
        const parts = ['before', 'after'].filter((part) => apart(was[part], is[part]) > 1);
        if (is.errors) console.log(`${entry.name}: page error ${is.errors}`);
        if (!parts.length) { same += 1; continue; }
        differ += 1;
        parts.forEach((part) => { fs.writeFileSync(`${out}/${entry.id}-${part}-old.png`, was[part]); fs.writeFileSync(`${out}/${entry.id}-${part}-new.png`, is[part]); });
        console.log(`${entry.name}: differs ${parts.join(' and ')} a tap`);
      } catch (error) { failed += 1; console.log(`${entry.name}: could not be read, ${error.message.slice(0, 200)}`); }
    }
  }));
  console.log(`${list.length} Skills: ${same} the same, ${differ} differ, ${failed} could not be read`);
  await browser.close(); servers.forEach((server) => server.close());
})();
