// Every Skill's session in two builds side by side: the New session page, rep 1 with times on, and rep 2 after Next rep, part by part.
// Prints only the pages whose text differs, so a change to the shared session can be shown to touch only the Skills it should.
// node tools/phone-checks/sessions.js <old web export> <new web export> [name to look for]
const { chromium, appData, serve, wait, pageText, openApp, openEntry, pick, typeNumber } = require('./kit.js');

const [oldFolder, newFolder, only] = process.argv.slice(2);
const PORTS = [8793, 8794];
const { entries, skillSessionConfigs } = appData();
const list = entries.filter((entry) => skillSessionConfigs[entry.id] && (!only || new RegExp(only, 'i').test(entry.name)));
// the text of the page on top: what follows the drill page's last line
const top = (text) => text.slice(Math.max(0, text.lastIndexOf('Follow all range rules')));

// a choice for every drop-down New session can show; a drill's own targets come from its config
const choices = (config) => [
  // Moving Targets asks its own target orders under the same name
  ...(config.targetChoiceLabel === 'Target order' ? [] : ['Target order', 'Target order at position 2'].map((label) => [label, 'Left to right'])),
  ...(config.targetChoices ? [[config.targetChoiceLabel ?? 'Targets', config.targetChoices[0].name]] : []),
  ['Mover', 'Swinger'],
  ['Times', 'On'],
  ['Tap hits', "Don't tap"], // so Next rep opens without tapping; Results and the tapped hits are compare.js's part
];

async function readSession(page, entry) {
  const read = [];
  await openEntry(page, entry);
  const start = page.getByText('Start a session', { exact: true });
  const parts = await start.count();
  for (let part = 0; part < parts; part += 1) {
    // a part with a rep logged reads "Continue session", so the ones still to read move up
    await start.nth(Math.max(0, part - (parts - await start.count()))).tap();
    await wait(page, 380);
    if (await page.getByText('New session', { exact: true }).count()) {
      for (const [label, option] of choices(skillSessionConfigs[entry.id])) {
        if (await page.getByRole('button', { name: label, exact: true }).count()) await pick(page, label, option);
      }
      read.push(['New session', top(await pageText(page))]);
      await page.getByText('Start rep 1', { exact: true }).last().tap();
      await wait(page, 350);
    }
    read.push(['rep 1', top(await pageText(page))]);
    const time = page.getByPlaceholder('0.00');
    if (await time.count()) {
      await time.first().tap();
      await wait(page, 150);
      await typeNumber(page, '2.31');
      await page.getByText('Done', { exact: true }).last().tap();
      await wait(page, 150);
    }
    const next = page.getByText('Next rep →', { exact: true });
    if (await next.count()) {
      await next.last().tap();
      await wait(page, 300);
      read.push(['rep 2', top(await pageText(page))]);
    }
    await page.getByLabel('Close', { exact: true }).last().tap();
    await wait(page, 380);
  }
  return read;
}

(async () => {
  const servers = [await serve(oldFolder, PORTS[0]), await serve(newFolder, PORTS[1])];
  const browser = await chromium.launch();
  const failed = [];
  let next = 0; let pages = 0; let differ = 0;
  await Promise.all([0, 1, 2, 3].map(async () => {
    const both = [await openApp(browser, PORTS[0]), await openApp(browser, PORTS[1])];
    while (next < list.length) {
      const entry = list[next]; next += 1;
      try {
        const [before, after] = await Promise.all(both.map((page) => readSession(page, entry)));
        pages += after.length;
        if (JSON.stringify(before) === JSON.stringify(after)) continue;
        differ += 1;
        console.log(entry.name);
        after.forEach(([name, text], index) => { if (text !== before[index]?.[1]) console.log(`  ${name}, old: ${before[index]?.[1] ?? 'no such page'}\n  ${name}, new: ${text}`); });
      } catch (error) { failed.push(`${entry.name} (${error.message.split('\n')[0]})`); }
    }
    both.forEach((page) => { if (page.errors.length) console.log('page errors:', page.errors); });
  }));
  console.log(`${list.length} Skills, ${pages} pages: ${list.length - differ - failed.length} the same, ${differ} differ, ${failed.length} could not be read`);
  if (failed.length) console.log(failed.join('\n'));
  await browser.close();
  servers.forEach((server) => server.close());
})();
