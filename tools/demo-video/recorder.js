// Records the real app one frame at a time, so the footage is perfectly smooth however slow the computer is. Time inside the page stands
// still (Playwright's fake clock) and moves on by 1/60 s per frame: timers, the app's pop-up page slides (CSS animations) and scrolling all
// move with it. Each frame is a sharp picture (3 px per point, as on an iPhone); a frame that did not change is not photographed again.
// Saved: <out>/<clip>/00001.jpg ... and <clip>.json, the list of frames (which picture each one shows), every tap and named moment.
const fs = require('fs');
const path = require('path');
const { chromium, serve } = require('../phone-checks/kit.js');

const FPS = 60;
const SCREEN = { width: 402, height: 874 }; // points: an iPhone 16 Pro's screen
const INSETS = { top: 62, bottom: 34 }; // its status bar and swipe-up line
const RUNS_KEY = '@shooting-progress/sessions-v1';

// runs in the page before the app: CSS animations stop and are moved on by hand
function takeOverAnimations() {
  const at = new Map();
  const over = new WeakSet(); // finished ones that still hold their last look: starting them again would make the page flicker
  window.__step = (ms) => {
    let moving = 0;
    document.getAnimations().forEach((animation) => {
      if (over.has(animation)) return;
      if (!at.has(animation)) { animation.pause(); at.set(animation, 0); } else at.set(animation, at.get(animation) + ms);
      const end = animation.effect.getComputedTiming().endTime;
      if (at.get(animation) >= end) { animation.finish(); at.delete(animation); over.add(animation); } else { animation.currentTime = at.get(animation); moving += 1; }
    });
    return moving;
  };
}

const ease = {
  inOut: (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2),
  // a thumb's flick: quick away, long settle
  flick: (t) => 1 - (1 - t) ** 3.2,
};

class Recorder {
  constructor(page, folder, name) {
    Object.assign(this, { page, folder: path.join(folder, name), name, frames: [], events: [], marks: {}, shots: 0, time: 0, scale: 3 });
    fs.rmSync(this.folder, { recursive: true, force: true });
    fs.mkdirSync(this.folder, { recursive: true });
  }

  get at() { return this.frames.length; } // the frame about to be recorded
  mark(name) { this.marks[name] = this.at; }

  // moves the page's time on without recording (loading, a page settling between two shots)
  async skip(ms) {
    for (let left = ms; left > 0; left -= 50) { await this.step(Math.min(50, left)); }
  }

  async step(ms) {
    this.time += ms;
    const whole = Math.round(this.time) - Math.round(this.time - ms); // the clock takes whole milliseconds
    if (whole) await this.page.clock.runFor(whole);
    return this.page.evaluate((delta) => window.__step(delta), ms);
  }

  // does things without recording them (getting to where a clip starts)
  async quietly(work) {
    this.quiet = true;
    await work();
    await this.skip(400);
    this.quiet = false;
  }

  // the screen stands still until frame `frame`
  async until(frame) {
    if (frame < this.at) throw new Error(`${this.name}: already at frame ${this.at}, past ${frame}`);
    if (frame > this.at) await this.hold(frame - this.at);
  }

  async picture() {
    if (this.quiet) return;
    this.shots += 1;
    const file = `${String(this.shots).padStart(5, '0')}.jpg`;
    const { data } = await this.cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 94, optimizeForSpeed: true, clip: { x: 0, y: 0, ...SCREEN, scale: this.scale } });
    fs.writeFileSync(path.join(this.folder, file), Buffer.from(data, 'base64'));
    this.frames.push(this.shots);
  }

  // records `count` moving frames; `change` runs before each one with the share done (0 to 1)
  async roll(length, change) {
    const count = Math.round(length); // half a beat can end between two frames: the last one must still reach the end of the move
    for (let index = 1; index <= count; index += 1) {
      await this.step(1000 / FPS);
      if (change) await change(index / count);
      await this.picture();
    }
  }

  // the screen stands still for `count` frames: one picture, shown that long
  async hold(count) {
    if (this.quiet) { await this.skip((count * 1000) / FPS); return; }
    await this.roll(1);
    for (let index = 1; index < count; index += 1) this.frames.push(this.shots);
    this.time += ((count - 1) * 1000) / FPS;
    await this.page.clock.runFor(Math.round(((count - 1) * 1000) / FPS));
  }

  // records until nothing moves any more (a page sliding in), `most` frames at most
  async settle(most = 40, least = 5) {
    for (let index = 0; index < most; index += 1) {
      const moving = await this.step(1000 / FPS);
      await this.picture();
      if (!moving && index >= least) return;
    }
  }

  async tapAt(x, y, kind = 'tap') {
    if (!this.quiet) this.events.push({ frame: this.at, kind, x: +x.toFixed(1), y: +y.toFixed(1) });
    await this.page.touchscreen.tap(x, y);
    await this.answered();
  }

  // the app has dealt with the last touch
  answered() {
    return this.page.evaluate(() => new Promise((done) => { setTimeout.call(window, done, 0); const channel = new MessageChannel(); channel.port1.onmessage = done; channel.port2.postMessage(0); }));
  }

  // a finger that stays down: press(), then slide() any number of times, then lift(). Kept as one event, 'hold': where the finger was on
  // which frame (path), and the frame it let go (until)
  async press(x, y) {
    this.finger = { frame: this.at, kind: 'hold', x, y, path: [[this.at, x, y]] };
    this.events.push(this.finger);
    await this.touch('touchStart', [{ x, y }]);
  }

  // (`each` runs after every step of the way)
  async slide(x, y, count, each) {
    const [, fromX, fromY] = this.finger.path[this.finger.path.length - 1];
    // the browser keeps a finger's first 15 points of movement to itself, which an iPhone does not: a step aside and back, between two pictures, gets past that
    if (this.finger.path.length === 1) for (const aside of [24, 0]) await this.touch('touchMove', [{ x: fromX + aside, y: fromY }]);
    this.finger.path.push([this.at, fromX, fromY]); // it lay still until now
    await this.roll(count, async (share) => {
      const done = ease.inOut(share);
      const at = { x: fromX + (x - fromX) * done, y: fromY + (y - fromY) * done };
      this.finger.path.push([this.at, at.x, at.y]);
      await this.touch('touchMove', [at]);
      if (each) await each();
    });
  }

  async lift() {
    this.finger.until = this.at;
    await this.touch('touchEnd', []);
  }

  async touch(type, touchPoints) {
    await this.cdp.send('Input.dispatchTouchEvent', { type, touchPoints });
    await this.answered();
  }

  async tap(locator, kind) {
    if (this.quiet) { await locator.tap(); return; } // off camera: scrolls to it first
    const box = await locator.boundingBox();
    if (!box || box.y < 0 || box.y + box.height > SCREEN.height) throw new Error(`${this.name}, frame ${this.at}: not on the screen: ${locator}`);
    await this.tapAt(box.x + box.width / 2, box.y + box.height / 2, kind);
  }

  text(words) { return this.page.getByText(words, { exact: true }).last(); }

  // the scrolling part of the page on top
  async scroller() {
    return this.page.evaluateHandle(() => {
      const middle = document.elementFromPoint(innerWidth / 2, innerHeight / 2);
      for (let item = middle; item; item = item.parentElement) if (item.scrollHeight > item.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(item).overflowY)) return item;
      return document.scrollingElement;
    });
  }

  // (the browser scrolls by whole points, a stutter at the slow end of a scroll: what is left over shifts the page's contents instead)
  async scrollTo(top, count, how = 'flick') {
    const page = await this.scroller();
    const from = await page.evaluate((item) => item.scrollTop);
    const most = await page.evaluate((item) => item.scrollHeight - item.clientHeight);
    const to = Math.round(Math.max(0, Math.min(most, top)));
    await this.roll(count, (share) => page.evaluate((item, value) => {
      const whole = Math.floor(value);
      item.scrollTop = whole;
      if (item.children.length === 1) item.firstElementChild.style.transform = value > whole ? `translateY(${whole - value}px)` : '';
    }, from + (to - from) * ease[how](share)));
    return to;
  }

  // scrolls until `locator` stands `gap` points under the top of the screen
  async scrollUnder(locator, gap, count, how) {
    const page = await this.scroller();
    const now = await page.evaluate((item) => item.scrollTop);
    const box = await locator.boundingBox();
    return this.scrollTo(now + box.y - gap, count, how);
  }

  save(more = {}) {
    fs.writeFileSync(`${this.folder}.json`, JSON.stringify({ name: this.name, fps: FPS, screen: SCREEN, insets: INSETS, scale: this.scale, frames: this.frames, events: this.events, marks: this.marks, ...more }));
  }
}

// the app on an iPhone-sized screen at the moment `now`, with these saved results and settings, past its loading screen
// (`fresh`: from the loading screen's first frame)
async function open({ browser, port, folder, name, now, runs = [], store = {}, scale = 3, fresh = false }) {
  const context = await browser.newContext({ viewport: SCREEN, screen: SCREEN, deviceScaleFactor: scale, isMobile: true, hasTouch: true, timezoneId: 'UTC', locale: 'en-US', serviceWorkers: 'block' });
  await context.addInitScript(takeOverAnimations);
  await context.addInitScript(([key, value, more]) => {
    if (sessionStorage.getItem('demo-ready')) return;
    sessionStorage.setItem('demo-ready', '1');
    localStorage.setItem(key, JSON.stringify(value));
    Object.entries(more).forEach(([item, saved]) => localStorage.setItem(item, JSON.stringify(saved)));
  }, [RUNS_KEY, runs, store]);
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  page.errors = [];
  page.on('pageerror', (error) => page.errors.push(error.message));
  const recorder = new Recorder(page, folder, name);
  recorder.scale = scale;
  recorder.cdp = await context.newCDPSession(page);
  await recorder.cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: INSETS.top, topMax: INSETS.top, bottom: INSETS.bottom, bottomMax: INSETS.bottom, left: 0, leftMax: 0, right: 0, rightMax: 0 } });
  await page.clock.install({ time: now });
  await page.clock.pauseAt(new Date(now.getTime() + 1000));
  await page.goto(`http://localhost:${port}/`);
  if (fresh) await page.evaluate(() => window.__step(0)); // the loading screen's animations, held at their start
  await page.waitForFunction(() => document.querySelectorAll('#root *').length > 20);
  if (!fresh) await recorder.skip(3600); // the loading screen, then its fade
  await page.evaluate(() => document.fonts.ready);
  return recorder;
}

module.exports = { chromium, serve, open, FPS, SCREEN, INSETS, ease };
