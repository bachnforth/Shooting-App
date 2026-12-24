// Room for a keyboard over the page (web and home-screen app). A page that fills the screen has little left to scroll, so a box near its
// end stays behind the keyboard that opens over it. While a keyboard is up, the box's page gets room under it and the box comes above the
// keyboard; the room goes when the keyboard does. There is one room, shared by the app's own keypad (NumberPad.tsx) and the phone's
// keyboard (below), so one hands it to the other: the keypad took its room back when a box for words was tapped, and the page dropped with
// the box behind the phone's keyboard (user, 2026-12-24: "when I tried typing a note, the note text box was obscured by the keyboard").
import { Platform } from 'react-native';

let room: { holder: object; page: HTMLElement; padding: string } | undefined;

// the scrolling page a box is on
const pageOf = (box: HTMLElement) => {
  let parent = box.parentElement;
  while (parent && !/(auto|scroll)/.test(getComputedStyle(parent).overflowY)) parent = parent.parentElement;
  return parent;
};

// height: the room under the page; top: the keyboard's upper edge; gap: the space kept between the box and it
export function makeRoom(holder: object, box: HTMLElement, height: number, top: number, gap = 16) {
  const page = pageOf(box);
  if (!page) return;
  if (room && room.page !== page) room.page.style.paddingBottom = room.padding;
  room = { holder, page, padding: room?.page === page ? room.padding : page.style.paddingBottom };
  page.style.paddingBottom = `${height}px`;
  const place = box.getBoundingClientRect();
  const hidden = place.bottom + gap - top;
  // never so far that the box's first line leaves the page (a phone held sideways)
  if (hidden > 0) page.scrollTop += Math.min(hidden, place.top - page.getBoundingClientRect().top);
}

// Brings a line that appeared below its page's edge into view (web and home-screen app). Only that page scrolls, and only as far as needed:
// the browser's own scrollIntoView can move the whole screen with it, and the bottom bar off its edge.
export function bringIntoView(line: unknown, gap = 12) {
  if (Platform.OS !== 'web' || !(line instanceof HTMLElement)) return;
  const page = pageOf(line);
  const hidden = page ? line.getBoundingClientRect().bottom + gap - page.getBoundingClientRect().bottom : 0;
  if (hidden > 0) page?.scrollBy({ top: hidden, behavior: 'smooth' });
}

// only the keyboard that has the room gives it back: another one that opened since keeps it
export function giveRoomBack(holder: object) {
  if (room?.holder !== holder) return;
  room.page.style.paddingBottom = room.padding;
  room = undefined;
}

const phone = {};
// an iPhone's keyboard carries a bar (two arrows, a check mark) that can float over the page above it
const PHONE_GAP = 72;
// the least a keyboard takes off the height; a home-screen page and the screen can differ by the status bar without one
const LEAST_KEYBOARD = 100;
// the line over a box that says what goes in it
const LABEL = 28;
const WORDS = /^(text|search|email|url|tel|password)$/;
const isForWords = (item: EventTarget | null): item is HTMLElement =>
  (item instanceof HTMLTextAreaElement || (item instanceof HTMLInputElement && WORDS.test(item.type))) && item.inputMode !== 'none';

// Every box for words in the app, by listening on the whole page, so a new box needs nothing of its own. A phone's keyboard does not tell
// the page that it opened; it only makes the visible part of the page (visualViewport) shorter.
export function watchPhoneKeyboard() {
  if (Platform.OS !== 'web') return () => undefined;
  const view = window.visualViewport;
  let box: HTMLElement | undefined;
  let timers: Array<ReturnType<typeof setTimeout>> = [];
  const later = (ms: number, run: () => void) => { timers.push(setTimeout(run, ms)); };
  const cancel = () => { timers.forEach(clearTimeout); timers = []; };
  // false while no keyboard is up (scale: a page zoomed in also shows less of itself)
  const lift = () => {
    const page = box && pageOf(box);
    if (!box || !page || !view || document.documentElement.clientHeight - view.height * view.scale < LEAST_KEYBOARD) return false;
    const top = view.offsetTop + view.height;
    makeRoom(phone, box, Math.max(0, page.getBoundingClientRect().bottom - top) + PHONE_GAP, top, PHONE_GAP);
    // the phone can slide the whole screen up too, and the box with it: back down, its label in view
    const above = view.offsetTop + LABEL - box.getBoundingClientRect().top;
    if (view.offsetTop > 0 && above > 0) page.scrollTop -= above;
    return true;
  };
  const focusIn = (event: FocusEvent) => {
    if (!isForWords(event.target)) return;
    cancel();
    box = event.target;
    // the page stays where it is, on the room the keypad made, until the phone's keyboard is there
    if (room) room.holder = phone;
    // it can be there already, from another box
    [50, 400].forEach((ms) => later(ms, lift));
  };
  // a moment later, so the page does not move under the tap that left the box
  const focusOut = () => { cancel(); box = undefined; later(300, () => giveRoomBack(phone)); };
  // once more a moment later: the phone may still be sliding the screen
  const resized = () => { if (!box) return; if (lift()) later(300, lift); else giveRoomBack(phone); };
  document.addEventListener('focusin', focusIn);
  document.addEventListener('focusout', focusOut);
  view?.addEventListener('resize', resized);
  return () => {
    cancel();
    giveRoomBack(phone);
    document.removeEventListener('focusin', focusIn);
    document.removeEventListener('focusout', focusOut);
    view?.removeEventListener('resize', resized);
  };
}
