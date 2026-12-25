// Reading a run's hits (user, 2026-12-08: "identify the main point of impact with a small circle, and then identify trending impacts
// outside of the main impact with an oval"; 2026-12-09, on a Trigger Control at Speed run whose three "high" hits were the clean ones:
// "The shooter would be aiming center mass when running this exercise"). Hits are read as the book's correction pictures read them
// (Practical Shooting Training, pp. 82, 88, 92, 150), from the middle of the A zone they were aimed at (the body's, or the head's for hits
// at head height, the rule of directionOf): a mistake shows as hits leaving it one way (low left: the firing hand pushed; high: too little
// support-hand pressure or eyes on the sights), as the whole group sitting to one side, or as a string from low left to high right (the grip
// changed during the string). One hit alone is a flyer: "Flyers can, and will, still happen" (pp. 89, 152).
//
// A direction is named only when chance does not explain it (user, 2026-12-23, on a page whose hits did not show what it said to work on;
// approved the same day: "Yes, put the new trend reading into the live app"). Before this, the main group was the tightest half of the hits
// and a little round it, and a shooter with no lean at all was told a direction in about 9 of 10 runs of 12 hits. Three ways to earn it,
// each measured against the spread of the other hits (ours; the book gives no numbers): hits that stand clear of the rest one way or two
// (the dragged-shot reading's rule, transitionHits.ts), the whole of the hits leaning one way, and a string both ways through the aim point.
import type { TrainingSession } from '../types';
import { HitDirection } from './hitPatterns';
import { bodyAim, directionAngles, directionOf, HitHeading, Tap, zoneOf } from './uspsaTarget';

const HOLE = 0.45; // cm: half a 9 mm hole, so a circle or an oval goes round the holes, not through their middles
const ON_AIM = 2.54; // cm: a group's middle within about an inch of the aim point is on it (our reading; the book does not give a size)
const NEAR = 5.08; // cm: hits inside a fist-size group round the aim point (4 in across, the goal at 7 yards) are no trend of their own
const TAP = 1; // cm: hits are never taken to spread less than this, about as close as a finger places them
const trendHits = (hits: number) => Math.max(3, Math.ceil(Math.sqrt(hits / 2.5))); // the fewest hits in a trend: 3, then 4 from 23 hits, 5 from 41
const clearBy = (hits: number) => 2.75 + 10 / hits; // times the spread of the others: the dragged-shot reading's 2.75, more when there are few hits
const LEAN = 3; // hits with no lean reach this in about 1 run in 20
const LEAN_CAP = 4; // times the spread: the most one hit counts for, so a flyer does not make a lean
const OFF_BY = 2.5; // times what chance moves a group's middle
const FEW = 1 / 15; // of the hits: strays this rare do not count against a group's lean ("Flyers can, and will, still happen", pp. 89, 152)
const stringBy = (hits: number) => 1 + 8 / Math.sqrt(hits); // times longer (squared) along the string than across it

type Way = { x: number; y: number }; // a direction on screen (y runs down), 1 cm long
const headings = Object.keys(directionAngles) as HitHeading[];
const wayOf = (heading: HitHeading): Way => ({ x: Math.cos((directionAngles[heading] * Math.PI) / 180), y: -Math.sin((directionAngles[heading] * Math.PI) / 180) });
const ways = headings.map(wayOf);
const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);
const middleOf = (hits: Tap[]): Tap => ({ x: sum(hits.map((tap) => tap.x)) / hits.length, y: sum(hits.map((tap) => tap.y)) / hits.length });
const apart = (a: Tap, b: Tap) => Math.hypot(a.x - b.x, a.y - b.y);
const median = (values: number[]) => { const sorted = [...values].sort((a, b) => a - b); return (sorted[(sorted.length - 1) >> 1]! + sorted[sorted.length >> 1]!) / 2; };
const angle = (from: Tap, tap: Tap) => ((Math.atan2(from.y - tap.y, tap.x - from.x) * 180) / Math.PI + 360) % 360; // 0 = right, 90 = up
const turn = (a: number, b: number) => Math.abs(((a - b + 540) % 360) - 180);
const headingOf = (from: Tap, tap: Tap) => headings[Math.round(angle(from, tap) / 45) % 8]!;
const inWay = (hits: Tap[], from: Tap, heading: HitHeading) => hits.filter((tap) => turn(angle(from, tap), directionAngles[heading]) <= 45);
const without = (hits: Tap[], taken: Tap[]) => hits.filter((tap) => !taken.includes(tap));

// how widely some hits spread, cm: their usual distance from their middle in any one direction, and never less than along the way asked
// about, as groups are often taller than they are wide
function spreadOf(hits: Tap[], way?: Way) {
  const middle = middleOf(hits);
  const all = sum(hits.map((tap) => apart(tap, middle) ** 2)) / 2;
  const along = way ? sum(hits.map((tap) => ((tap.x - middle.x) * way.x + (tap.y - middle.y) * way.y) ** 2)) : 0;
  return Math.max(TAP, Math.sqrt(Math.max(all, along) / Math.max(1, hits.length - 1)));
}

// the most of the candidates, farthest out first, that all stand clear of where the other hits land; enough: the sets that would count;
// keep: the share of the hits that must be left to measure against
function clearOf(taps: Tap[], candidates: Tap[], center: Tap, enough: (hits: Tap[]) => boolean, keep = 0.5) {
  const far = [...candidates].sort((a, b) => apart(b, center) - apart(a, center));
  let clear: Tap[] = [];
  for (let count = 1; count <= far.length && taps.length - count >= Math.max(3, Math.ceil(taps.length * keep)); count += 1) {
    const out = far.slice(0, count);
    if (!enough(out)) continue;
    const others = without(taps, out);
    const middle = middleOf(others);
    if (out.every((tap) => {
      const distance = apart(tap, middle);
      return distance > clearBy(taps.length) * spreadOf(others, { x: (tap.x - middle.x) / distance, y: (tap.y - middle.y) / distance });
    })) clear = out;
  }
  return clear;
}

// The tightest half of the hits: where the group is without its tail ("where the majority of the hits are going", p. 152)
function tightestHalf(taps: Tap[]) {
  const size = Math.max(3, Math.ceil(taps.length / 2));
  const near = (seed: Tap) => [...taps].sort((a, b) => apart(a, seed) - apart(b, seed)).slice(0, size);
  return taps.map(near).reduce((best, half, index) => (apart(half[size - 1]!, taps[index]!) < apart(best[size - 1]!, best[0]!) ? half : best));
}

// How far the hits lean one way from the aim point: their distances that way added up, against the spread of the hits on the other side of
// it, which a mistake does not touch.
function backSpread(taps: Tap[], aim: Tap, way: Way) {
  const out = (tap: Tap) => (tap.x - aim.x) * way.x + (tap.y - aim.y) * way.y;
  const behind = taps.filter((tap) => out(tap) <= 0);
  const middle = middleOf(taps);
  const all = sum(taps.map((tap) => apart(tap, middle) ** 2)) / (2 * Math.max(1, taps.length - 1));
  // steadied by two hits' worth of all the hits' spread, as there may be few behind
  return Math.max(TAP, Math.sqrt((Math.max(sum(behind.map((tap) => apart(tap, aim) ** 2)) / 2, sum(behind.map((tap) => out(tap) ** 2))) + 2 * all) / (behind.length + 2)));
}
function leanOf(taps: Tap[], aim: Tap, way: Way) {
  const spread = backSpread(taps, aim, way);
  const reach = taps.map((tap) => ((tap.x - aim.x) * way.x + (tap.y - aim.y) * way.y) * Math.min(1, (LEAN_CAP * spread) / Math.max(1e-6, apart(tap, aim))));
  return sum(reach) / (spread * Math.sqrt(taps.length));
}

// whether some hits lean one way by more than chance, for a drill that reads its hits in its own words (transitionHits.ts)
export const leansToward = (taps: Tap[], aim: Tap, heading: HitHeading) => leanOf(taps, aim, wayOf(heading)) >= LEAN;

type Trend = { hits: Tap[]; direction: HitHeading };
// the trends in the hits at one aim point, and the strays: hits clear of the rest that are part of none
function trendsAt(taps: Tap[], aim: Tap): { trends: Trend[]; strays: Tap[] } {
  const least = trendHits(taps.length);
  // a middle clearly off the aim point: farther than `within`, and than chance moves the middle of so many hits
  const off = (hits: Tap[], spread: number, within: number) => apart(middleOf(hits), aim) > Math.max(within, (OFF_BY * spread) / Math.sqrt(hits.length));
  // strays are few by nature, at most a third of the hits: past that, half of them landing close together would make strays of the rest
  const strayIn = (hits: Tap[]) => (hits.length < 4 ? [] : clearOf(hits, hits, middleOf(tightestHalf(hits)), () => true, 2 / 3));

  // 1. a string both ways through the aim point (low left to high right, p. 92; high left to low right for a left-handed shooter): much
  // longer that way than across it, with hits well out at both ends
  const both = ([['low-left', 'high-right'], ['high-left', 'low-right']] as const).map(([one, other]) => {
    const way = wayOf(other);
    const along = sum(taps.map((tap) => ((tap.x - aim.x) * way.x + (tap.y - aim.y) * way.y) ** 2));
    const across = sum(taps.map((tap) => ((tap.y - aim.y) * way.x - (tap.x - aim.x) * way.y) ** 2));
    const spread = Math.max(TAP, Math.sqrt(across / taps.length));
    const ends = [one, other].map((direction): Trend => ({ direction, hits: inWay(taps, aim, direction).filter((tap) => apart(tap, aim) > Math.max(NEAR, 2 * spread)) }));
    return along > stringBy(taps.length) * across && ends.every((end) => end.hits.length >= least) ? ends : [];
  }).find((ends) => ends.length);
  if (both) { const left = without(taps, both.flatMap((end) => end.hits)); return { trends: both, strays: strayIn(left) }; }

  // 2. hits clear of the rest one way, or two ways a quarter turn or more apart, seen from the group's middle (each side's medians, which a
  // tail hardly moves)
  const center = { x: median(taps.map((tap) => tap.x)), y: median(taps.map((tap) => tap.y)) };
  const sides = headings.map((heading) => inWay(taps, center, heading));
  let tails: Tap[][] = [];
  const keepLarger = (next: Tap[][]) => { if (next.flat().length > tails.flat().length) tails = next; };
  sides.forEach((side) => keepLarger([clearOf(taps, side, center, (hits) => hits.length >= least)]));
  sides.forEach((one, index) => sides.slice(index + 2, index + 7).forEach((next) => {
    const other = without(next, one);
    if (one.length < least || other.length < least) return;
    const parts = (hits: Tap[]) => [hits.filter((tap) => one.includes(tap)), hits.filter((tap) => other.includes(tap))];
    keepLarger(parts(clearOf(taps, [...one, ...other], center, (hits) => parts(hits).every((part) => part.length >= least), 0.4)));
  }));
  tails = tails.filter((tail) => tail.length);
  const rest = without(taps, tails.flat());
  const strays = strayIn(rest);
  const group = without(rest, strays);
  const spread = spreadOf(group);

  // 3. the whole group to one side of the aim point (pp. 82, 150): the middle of its tightest half and of all of it, with the hits leaning there
  const middle = middleOf(group);
  const distance = Math.max(1e-6, apart(middle, aim));
  // hits clear of a group that is itself off the aim point may be the ones on it, which shows the group is not
  const away = tails.filter((tail) => off(tail, spread, NEAR));
  const measured = strays.length <= FEW * taps.length ? without(taps, strays) : taps;
  // hits split between two opposite sides cancel out as a lean, so there the group counts by where it sits itself
  const whole = group.length >= 3 && off(tightestHalf(group), spread * Math.sqrt(0.5), ON_AIM) && off(group, spread, ON_AIM)
    && (away.length < tails.length || (tails.length > 0 && off(group, spread, NEAR))
      || leanOf(measured, aim, { x: (middle.x - aim.x) / distance, y: (middle.y - aim.y) / distance }) >= LEAN);
  let trends: Trend[] = [...(whole ? [group] : []), ...away].map((hits) => ({ hits, direction: headingOf(aim, middleOf(hits)) }));
  // the whole group off to one side, with a tail on the same side of the aim point, is one lean (user's 7 yd Practical Accuracy run,
  // 2026-12-10: one tall string about an inch left of the aim point read as low left and high left)
  if (whole) {
    const same = trends.filter((trend) => turn(directionAngles[trend.direction], directionAngles[trends[0]!.direction]) <= 90);
    const all = same.flatMap((trend) => trend.hits);
    // any of them well out the other side of the aim point (more than a fist-size group reaches) are strays, no part of the lean
    const to = middleOf(all);
    const behind = all.filter((tap) => ((tap.x - aim.x) * (to.x - aim.x) + (tap.y - aim.y) * (to.y - aim.y)) / apart(to, aim) < -NEAR);
    const hits = without(all, behind);
    strays.push(...behind);
    trends = [{ hits, direction: headingOf(aim, middleOf(hits)) }, ...trends.filter((trend) => !same.includes(trend))];
  }

  // 4. no group stands apart, but the hits as a whole lean one way: the hits out that way
  if (!trends.length) {
    const leaning = headings.filter((_, index) => leanOf(taps, aim, ways[index]!) >= LEAN).map((heading) => directionAngles[heading]);
    const out = headings.filter((heading) => leaning.some((degrees) => turn(degrees, directionAngles[heading]) <= 45)).map((heading) => {
      const from = Math.max(NEAR, 1.5 * backSpread(taps, aim, wayOf(heading)));
      return inWay(taps, aim, heading).filter((tap) => apart(tap, aim) > from);
    }).sort((a, b) => b.length - a.length)[0];
    if (out && out.length >= least) trends = [{ hits: out, direction: headingOf(aim, middleOf(out)) }];
  }
  const named = trends.flatMap((trend) => trend.hits);
  return { trends, strays: strays.filter((tap) => !named.includes(tap)) };
}

export type AimGroup = {
  hits: Tap[]; aim: Tap; offset: number; direction: HitHeading; onAim: boolean;
  // the drawing: on aim a circle (along = across = its radius), away from it an oval from the aim point; half its length and width in cm, and
  // its tilt on screen in degrees
  center: Tap; along: number; across: number; degrees: number;
};
const circleRound = (hits: Tap[], aim: Tap): AimGroup => {
  const middle = middleOf(hits);
  const radius = Math.max(...hits.map((tap) => apart(tap, middle))) + HOLE;
  return { hits, aim, offset: apart(middle, aim), direction: headingOf(aim, middle), onAim: true, center: middle, along: radius, across: radius, degrees: 0 };
};
// The oval round a trend's hits, lying along the line from the aim point through their middle and reaching back to it (user, 2026-12-08: "The
// oval should still include the mean impact of the group"), so it reads as a tail leaving it, as in the book's pictures; grown until every
// one of them is inside.
const ovalRound = ({ hits, direction }: Trend, aim: Tap): AimGroup => {
  const middle = middleOf(hits);
  const offset = apart(middle, aim) || 1;
  const way = { x: (middle.x - aim.x) / offset, y: (middle.y - aim.y) / offset };
  const turned = hits.map((tap) => ({ along: (tap.x - aim.x) * way.x + (tap.y - aim.y) * way.y, across: (tap.y - aim.y) * way.x - (tap.x - aim.x) * way.y }));
  const ends = (values: number[]) => ({ mid: (Math.min(0, ...values) + Math.max(0, ...values)) / 2, half: (Math.max(0, ...values) - Math.min(0, ...values)) / 2 });
  const long = ends(turned.map((hit) => hit.along)); const wide = ends(turned.map((hit) => hit.across));
  const room = 1.2; // cm, round the box the hits fill
  const along = long.half + room; const across = Math.max(1.5, wide.half + room);
  const grow = Math.max(1, ...turned.map((hit) => Math.hypot((hit.along - long.mid) / along, (hit.across - wide.mid) / across) + HOLE / across));
  return {
    hits, aim, offset, direction, onAim: false,
    center: { x: aim.x + way.x * long.mid - way.y * wide.mid, y: aim.y + way.y * long.mid + way.x * wide.mid },
    along: along * grow, across: across * grow, degrees: (Math.atan2(way.y, way.x) * 180) / Math.PI,
  };
};

// The hits in groups: those on the aim point (a circle), and each trend away from it (an oval), read by its direction from the aim point with
// the book's table (BOOK_NOTES.md section 3). Hits aimed at the head and hits aimed at the body are read apart, each from its own aim point
// (user's Unmounted Movement session, 2026-12-16: two hits in the head's A zone were joined with body hits right of center into one "high
// right" trend, its oval looping up into the head round nothing). Fewer than 3 hits at one aim point are no group: on that aim point they are a
// small circle, else strays.
export function readFromAim(taps: Tap[]): { groups: AimGroup[]; flyers: Tap[]; aims: Tap[] } {
  if (taps.length < 3) return { groups: [], flyers: [], aims: [] };
  const byAim = new Map<Tap, Tap[]>();
  taps.forEach((tap) => { const { from } = directionOf(tap); byAim.set(from, [...(byAim.get(from) ?? []), tap]); });
  const reads = [...byAim.entries()].map(([aim, hits]) => {
    if (hits.length < 3) return apart(middleOf(hits), aim) <= ON_AIM ? { groups: [circleRound(hits, aim)], flyers: [] } : { groups: [], flyers: hits };
    const { trends, strays } = trendsAt(hits, aim);
    const onAim = without(hits, [...trends.flatMap((trend) => trend.hits), ...strays]);
    return { groups: [...(onAim.length ? [circleRound(onAim, aim)] : []), ...trends.map((trend) => ovalRound(trend, aim))], flyers: strays };
  });
  const groups = reads.flatMap((read) => read.groups).sort((a, b) => Number(b.onAim) - Number(a.onAim) || b.hits.length - a.hits.length);
  return { groups, flyers: reads.flatMap((read) => read.flyers), aims: [...new Set(groups.map((group) => group.aim))] };
}

// Whether hits on targets aimed at in the body go one way. readFromAim takes a hit at head height as aimed at the head, but a first shot rushed
// high lands there too, and the app cannot tell the two apart: before a line says that hits show no trend, they are read this way as well
export const goOneWay = (taps: Tap[]) => taps.length > 2 && trendsAt(taps, bodyAim).trends.length > 0;

// The directions a run's hits show, most hits first, for History, Your progress and the range day's review: the same reading as Hit patterns;
// with none, "scattered" when at least a third of the hits, and 4 or more, are outside the A zones (the transition Skills' share).
export function patternOf(taps: Tap[]): HitDirection[] {
  const named = readFromAim(taps).groups.filter((group) => !group.onAim).map((group) => group.direction);
  const outside = taps.filter((tap) => zoneOf(tap) !== 'a').length;
  return named.length ? [...new Set(named)] : outside >= 4 && 3 * outside >= taps.length ? ['scattered'] : [];
}

// A saved result's pattern: read from its tapped hits (results saved before 2026-12-23 kept the reading of that day), or the directions
// picked by hand before hits were tapped. A Skills session shows none, as its own pages read its hits.
const patterns = new WeakMap<Tap[], HitDirection[]>();
export function patternIn({ tapHits, hitPattern, reps }: Pick<TrainingSession, 'tapHits' | 'hitPattern' | 'reps'>): HitDirection[] {
  if (!tapHits?.length || reps) return hitPattern ?? [];
  if (!patterns.has(tapHits)) patterns.set(tapHits, patternOf(tapHits));
  return patterns.get(tapHits)!;
}

// the size people know: a fist is about 4 inches (10 cm) across (user, 2026-12-08: "a grouping the size of about a fist at 7 yards")
export const inches = (cm: number) => Math.round((cm / 2.54) * 2) / 2;
