/* global FILM, FOOTAGE */
// Draws one frame of the film: window.draw(frame) puts every phone, caption, tap and light where it belongs at that moment, and resolves
// once the footage is on the screen. Nothing moves by itself, so a frame always looks the same however often it is drawn.
// ../render.js sets window.FOOTAGE first: { film: 62 or 75, folder, clips: { name: its .json }, loading: the app's loading screen (HTML) }.
const $ = (selector, root = document) => root.querySelector(selector);
const make = (html) => { const holder = document.createElement('div'); holder.innerHTML = html.trim(); return holder.firstElementChild; };
const clamp = (value, low = 0, high = 1) => Math.min(high, Math.max(low, value));
const mix = (from, to, share) => from + (to - from) * share;
const share = (frame, from, to) => clamp((frame - from) / (to - from));
const ease = {
  linear: (t) => t,
  inOut: (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2),
  out: (t) => 1 - (1 - t) ** 4,
  in: (t) => t ** 3,
};

const SCREEN = { w: 402, h: 874 };
const MIDDLE = { x: 540, y: 1167 };
const WORDS_END = 404; // the captions' zone: a phone close to the camera fades out under it
const RIG_LEFT = 1400; // how far a phone's rig starts left of the picture (index.html)

/* ---------- the still parts ---------- */

// the setup drawings' floor: a dark ground with a faint grid running away from the viewer
function drawBack() {
  const canvas = $('#back'); const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#0B100E'; ctx.fillRect(0, 0, 1080, 1920);
  const horizon = 760; const bottom = 1920;
  ctx.lineWidth = 1.5;
  const fade = ctx.createLinearGradient(0, horizon, 0, bottom);
  fade.addColorStop(0, 'rgba(122, 190, 158, 0)'); fade.addColorStop(0.35, 'rgba(122, 190, 158, .05)'); fade.addColorStop(1, 'rgba(122, 190, 158, .16)');
  ctx.strokeStyle = fade;
  for (let index = -14; index <= 14; index += 1) { ctx.beginPath(); ctx.moveTo(540 + index * 34, horizon); ctx.lineTo(540 + index * 210, bottom); ctx.stroke(); }
  for (let index = 1; index <= 16; index += 1) { const y = horizon + (bottom - horizon) * (1 / (1 + (16 - index) * 0.32)); ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1080, y); ctx.stroke(); }
}

// a little even grain behind the phone, so the dark glow does not break into bands when the video is compressed (never over the app's own
// screens: it would dirty their colors, and a page moving under it makes the file twice as big)
function drawGrain() {
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = 360;
  const ctx = canvas.getContext('2d'); const picture = ctx.createImageData(360, 360);
  let seed = 20261226;
  const random = () => { // mulberry32: the same grain every time
    seed = (seed + 0x6D2B79F5) | 0;
    let mixed = Math.imul(seed ^ (seed >>> 15), 1 | seed); mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
  for (let index = 0; index < picture.data.length; index += 4) {
    const light = random() + random() - 1; // most of it near nothing
    picture.data.fill(light > 0 ? 255 : 0, index, index + 3); picture.data[index + 3] = Math.abs(light) * 9;
  }
  ctx.putImageData(picture, 0, 0);
  $('#grain').style.backgroundImage = `url(${canvas.toDataURL()})`;
}

// each phone needs its own copy of the metal's colors: a shared one goes away with the phone that holds it
const body = (name) => `<svg class="body" viewBox="-18 -16 438 906">
  <defs><linearGradient id="metal-${name}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#A9B6AF"/><stop offset=".12" stop-color="#4B5851"/><stop offset=".45" stop-color="#27302C"/><stop offset=".8" stop-color="#3C4842"/><stop offset="1" stop-color="#8D9A93"/></linearGradient></defs>
  <g fill="#38433D"><rect x="-17" y="158" width="5" height="32" rx="2"/><rect x="-17" y="218" width="5" height="60" rx="2"/><rect x="-17" y="292" width="5" height="60" rx="2"/><rect x="414" y="248" width="5" height="96" rx="2"/></g>
  <rect x="-15" y="-15" width="432" height="904" rx="66" fill="url(#metal-${name})"/>
  <rect x="-12.6" y="-12.6" width="427.2" height="899.2" rx="63.6" fill="#060807"/>
</svg>`;
const BAR = `<svg class="bar" viewBox="0 0 402 62">
  <rect x="139" y="13" width="124" height="36" rx="18" fill="#000"/>
  <text x="69" y="38" text-anchor="middle" fill="#fff" style="font:600 17px Inter, sans-serif;letter-spacing:-.2px">10:41</text>
  <g fill="#fff" transform="translate(293 25)"><rect x="0" y="8" width="3.2" height="4.4" rx="1"/><rect x="4.9" y="5.6" width="3.2" height="6.8" rx="1"/><rect x="9.8" y="2.9" width="3.2" height="9.5" rx="1"/><rect x="14.7" y="0" width="3.2" height="12.4" rx="1"/>
  <g transform="translate(24.4 0)" fill="none" stroke="#fff" stroke-width="2.1" stroke-linecap="round"><path d="M1.2 4.3a10.6 10.6 0 0 1 14.8 0"/><path d="M4 7.3a6.6 6.6 0 0 1 9.2 0"/></g><circle cx="33" cy="10.7" r="1.7"/>
  <rect x="47.9" y=".4" width="23" height="11.6" rx="3.6" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1"/><rect x="49.6" y="2.1" width="19.6" height="8.2" rx="2.2"/><path d="M72.4 4.2c1 .4 1.6 1.1 1.6 2s-.6 1.6-1.6 2z" fill-opacity=".5"/></g>
</svg>`;

/* ---------- the phones ---------- */

const pictures = new Map(); // decoded footage, the last few of each phone
async function picture(clip, number) {
  const file = `${FOOTAGE.folder}/${clip}/${String(number).padStart(5, '0')}.jpg`;
  if (!pictures.has(file)) {
    const image = new Image(); image.src = file;
    pictures.set(file, image.decode().then(() => image));
    if (pictures.size > 14) pictures.delete(pictures.keys().next().value);
  }
  return pictures.get(file);
}

class Phone {
  constructor(name) {
    this.name = name;
    this.rig = make(`<div class="rig" style="display:none"><div class="phone">${body(name)}<div class="screen"><canvas></canvas>${BAR}<i class="homeline"></i><div class="lights"></div></div><div class="touches"></div><i class="shade" style="position:absolute;left:-15px;top:-15px;width:432px;height:904px;border-radius:66px;background:#0B100E;opacity:0"></i></div></div>`);
    $('#world').append(this.rig);
    this.phone = $('.phone', this.rig); this.canvas = $('canvas', this.rig); this.shade = $('.shade', this.rig);
    this.reel = FILM.phones[name];
    this.camera = FILM.camera[name];
    this.touches = this.reel.flatMap((part) => (part.still ? [] : FOOTAGE.clips[part.clip].events
      .map((event) => ({ ...event, at: part.at + (part.hold ?? 0) + event.frame - (part.from ?? 0), held: event.until ? event.until - event.frame : 0 }))
      .filter((event) => event.at >= part.at)));
    // a finger that stayed down leaves its mark where and when it lets go
    this.touches.push(...this.touches.filter((touch) => touch.held).map((touch) => ({ kind: 'mark', at: touch.at + touch.held, held: 0, x: touch.path[touch.path.length - 1][1], y: touch.path[touch.path.length - 1][2] })));
    this.touches.forEach((touch) => {
      touch.finger = make('<i class="dot finger"></i>'); touch.ring = make(`<i class="dot ring ${touch.kind}"></i>`);
      $('.touches', this.rig).append(touch.ring, touch.finger);
    });
    this.spots = FILM.spots.filter((spot) => spot.phone === name).map((spot) => {
      const light = make('<i class="spot"></i>'); $('.lights', this.rig).append(light);
      return { ...spot, light };
    });
    this.pulses = FILM.pulses.filter((pulse) => pulse.phone === name).flatMap((pulse) => Array.from({ length: pulse.times }, (_, index) => {
      const ring = make('<i class="dot ring hit"></i>'); $('.touches', this.rig).append(ring);
      return { ...pulse, at: pulse.at + index * 30, ring };
    }));
  }

  look(frame) {
    const keys = this.camera; const next = keys.findIndex((key) => key.f > frame);
    const fill = (key) => ({ x: 0, turn: 0, dim: 0, ...key });
    if (next === 0) return fill(keys[0]);
    if (next < 0) return fill(keys[keys.length - 1]);
    const from = fill(keys[next - 1]); const to = fill(keys[next]);
    const done = ease[to.ease ?? 'inOut']((frame - from.f) / (to.f - from.f));
    const at = { s: from.s * (to.s / from.s) ** done };
    for (const part of ['y', 'a', 'x', 'turn', 'dim']) at[part] = mix(from[part], to[part], done);
    return at;
  }

  async draw(frame) {
    const [first, last] = FILM.shown[this.name];
    const on = frame >= first && frame < last;
    this.rig.style.display = on ? '' : 'none';
    if (!on) return;

    // the footage
    const part = this.reel.filter((item) => item.at <= frame).pop() ?? this.reel[0];
    const clip = FOOTAGE.clips[part.clip];
    const at = part.still ? (part.from ?? 0) : clamp(frame - part.at - (part.hold ?? 0) + (part.from ?? 0), 0, clip.frames.length - 1);
    const wanted = `${part.clip}/${clip.frames[at]}`;
    if (this.showing !== wanted) {
      const image = await picture(part.clip, clip.frames[at]);
      if (this.canvas.width !== image.naturalWidth) { this.canvas.width = image.naturalWidth; this.canvas.height = image.naturalHeight; }
      this.canvas.getContext('2d').drawImage(image, 0, 0);
      this.showing = wanted;
    }

    // the camera
    const look = this.look(frame);
    const leave = ease.in(share(frame, ...FILM.phonesLeave));
    this.phone.style.transform = `translate(${RIG_LEFT + MIDDLE.x - (SCREEN.w / 2) * look.s}px, ${look.a - look.y * look.s}px) scale(${look.s})`;
    this.rig.style.transformOrigin = `${RIG_LEFT + MIDDLE.x}px ${MIDDLE.y}px`;
    this.rig.style.transform = look.x || look.turn || leave ? `translate3d(${look.x}px, ${leave * 260}px, ${-leave * 500}px) rotateY(${look.turn}deg)` : 'none';
    this.rig.style.opacity = 1 - leave;
    this.rig.style.zIndex = look.dim > 0.01 ? 1 : 2;
    this.shade.style.opacity = look.dim;
    // close up, its top melts away under the words
    const top = look.a - (look.y + 15) * look.s;
    const melt = clamp((WORDS_END + 46 - top) / 110) * share(frame, 196, 236);
    const mask = melt > 0 ? `linear-gradient(to bottom, rgba(0,0,0,${1 - melt}) ${WORDS_END}px, #000 ${WORDS_END + 92}px)` : 'none';
    this.rig.style.maskImage = mask; this.rig.style.webkitMaskImage = mask;

    // the taps
    for (const touch of this.touches) {
      const { kind } = touch; const since = frame - touch.at; const gone = since - touch.held; // since it came down, and since it left again
      const size = { tap: 1, key: 0.92, hit: 0.62, hold: 0.8, mark: 0.62 }[kind]; const lead = { tap: 11, key: 6, hit: 5, hold: 11, mark: 0 }[kind]; const stay = { tap: 13, key: 8, hit: 6, hold: 13, mark: 0 }[kind];
      const seen = lead && since >= -lead && gone <= stay;
      const press = since < 0 ? mix(1.5, 0.84, ease.inOut(1 + since / lead)) : mix(0.84, 1.06, ease.out(clamp(gone / stay)));
      place(touch.finger, touch.held ? along(touch.path, touch.frame + since) : touch, press * size, seen ? Math.min(share(since, -lead, -lead + 4), 1 - share(gone, 1, stay)) : 0);
      const big = kind === 'tap' || kind === 'hold';
      const spread = share(since, 0, big ? 24 : 18);
      place(touch.ring, touch, mix(0.7, big ? 2.3 : 1.9, ease.out(spread)) * size, since >= 0 && spread < 1 ? (1 - spread) ** 1.4 : 0);
    }
    for (const spot of this.spots) {
      const seen = Math.min(ease.inOut(share(frame, spot.at[0], spot.at[0] + 16)), 1 - ease.inOut(share(frame, spot.at[1] - 14, spot.at[1])));
      const box = spot.boxes.reduce((now, [at, ...next]) => (now ? now.map((side, index) => mix(side, next[index], ease.inOut(share(frame, at, at + 24)))) : next), null);
      ['left', 'top', 'width', 'height'].forEach((side, index) => { spot.light.style[side] = `${box[index]}px`; });
      spot.light.style.opacity = seen;
      spot.light.style.transform = `scale(${mix(1.05, 1, seen)})`;
    }
    for (const pulse of this.pulses) {
      const spread = share(frame, pulse.at, pulse.at + 34);
      place(pulse.ring, pulse, mix(0.32, 1.25, ease.out(spread)), frame >= pulse.at && spread < 1 ? (1 - spread) ** 1.2 : 0);
    }
  }
}
function along(path, frame) { // where a finger that stays down is on its way
  const [, x, y] = path.filter(([at]) => at <= frame).pop() ?? path[0];
  return { x, y };
}
function place(dot, { x, y }, size, seen) {
  dot.style.opacity = seen;
  dot.style.transform = `translate(${x - 20}px, ${y - 20}px) scale(${size})`;
}

/* ---------- the words ---------- */

const captions = [];
function buildCaptions() {
  for (const words of FILM.captions) {
    const block = make(`<div class="caption"><div class="eyebrow">${words.eyebrow}</div><div class="lines">${words.lines.map((line) => `<div class="line"><span>${line}</span></div>`).join('')}</div><div class="sub">${words.sub}</div></div>`);
    $('#captions').append(block);
    captions.push({ ...words, block, eyebrowAt: $('.eyebrow', block), rows: [...block.querySelectorAll('.line span')], subAt: $('.sub', block) });
  }
}
function drawCaptions(frame) {
  for (const words of captions) {
    const [from, to] = words.at;
    const on = frame >= from && frame < to;
    words.block.style.display = on ? '' : 'none';
    if (!on) continue;
    const out = ease.in(share(frame, to - 12, to));
    words.block.style.opacity = 1 - out;
    words.block.style.transform = `translateY(${-18 * out}px)`;
    const rise = (item, delay, long, distance) => {
      const done = ease.out(share(frame, from + delay, from + delay + long));
      item.style.opacity = done; item.style.transform = `translateY(${(1 - done) * distance}px)`;
    };
    rise(words.eyebrowAt, 0, 20, 14);
    words.rows.forEach((row, index) => { rise(row, 4 + index * 5, 30, 104); row.style.opacity = 1; });
    rise(words.subAt, 18, 26, 16);
  }
}

/* ---------- the end ---------- */

let target = [];
function buildOutro() {
  $('#outro').innerHTML = `${FOOTAGE.loading}<h1>Chuting Depot</h1><h2>Every rep counts</h2>`; // its script does not run from innerHTML
  target = document.getAnimations().filter((animation) => animation.effect.target.closest('#outro'));
  target.forEach((animation) => animation.pause());
}
function drawOutro(frame) {
  const { at, target: start, name, line, fade } = FILM.outro;
  const outro = $('#outro');
  outro.style.visibility = frame >= at ? '' : 'hidden'; // not display: that would start the target's animations over
  $('#black').style.opacity = ease.inOut(share(frame, ...fade));
  if (frame < at) return;
  outro.style.opacity = 1;
  const time = Math.max(0, ((frame - start) * 1000) / 60);
  target.forEach((animation) => { const end = animation.effect.getComputedTiming().endTime; animation.currentTime = Math.min(time, end - 0.001); });
  $('#cd-loading', outro).style.transform = `scale(${mix(0.98, 1.03, share(frame, start, FILM.length))})`;
  $('#cd-loading', outro).style.opacity = share(frame, start, start + 6);
  const rise = (item, from, distance) => { const done = ease.out(share(frame, from, from + 40)); item.style.opacity = done; item.style.transform = `translateY(${(1 - done) * distance}px)`; };
  rise($('h1', outro), name, 34); rise($('h2', outro), line, 22);
}

/* ---------- one frame ---------- */

let phones = [];
window.prepare = async () => {
  drawBack(); drawGrain(); buildCaptions(); buildOutro();
  phones = Object.keys(FILM.phones).map((name) => new Phone(name));
  await document.fonts.ready;
};
window.draw = async (frame) => {
  const ending = ease.inOut(share(frame, FILM.outro.at - 20, FILM.outro.at + 70));
  $('#glow').style.opacity = 1 - 0.2 * ending; $('#glow').style.transform = `translateY(${-330 * ending}px)`; // behind the target
  // the opening is the app's loading screen alone: the floor comes up as the camera pulls back
  const opening = ease.inOut(share(frame, 118, 190));
  $('#back').style.opacity = opening; $('#glow').style.opacity *= opening;
  drawCaptions(frame); drawOutro(frame);
  await Promise.all(phones.map((phone) => phone.draw(frame)));
};
