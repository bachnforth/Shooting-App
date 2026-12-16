// Main group and trends (user, 2026-12-08: "identify the main point of impact with a small circle, and then identify trending impacts
// outside of the main impact with an oval"). It reads hits the way the book's correction pictures do (Practical Shooting Training,
// pp. 88, 92, 150): most hits form one group, and a mistake shows as a tail of hits leaving it in one direction (low left: the firing
// hand pushed; high: too little support-hand pressure or eyes on the sights; low left and high right together: the grip changed during
// the string). A single stray hit is a flyer; the book says flyers will happen, so one alone is not a trend.
// Approved and built 2026-12-08 (user: "Build 1, 2 and 3").
import { directionAngles, directionOf, HitHeading, Tap } from './uspsaTarget';

// center: the group's mean point of impact
export type MainGroup = { center: Tap; radius: number; count: number; hits: Tap[] };
export type Trend = { center: Tap; along: number; across: number; degrees: number; count: number; direction: HitHeading; hits: Tap[] };

const HOLE = 0.45; // cm: half a 9 mm hole, so the circle goes round the holes, not through their middles
const CORE = 0.5; // the main group starts as the tightest half of the hits ("where the majority of the hits are going", p. 152)
const REACH = 1.4; // and takes in any hit within 1.4 times that core's radius,
const MARGIN = 1.5; // or within 1.5 cm (about half an inch) of it, so a tight group is not split
const MIN_TREND = 2; // hits
const MIN_SHARE = 0.15; // of all the hits

const mean = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;

export function groupsOf(taps: Tap[]): { main?: MainGroup; trends: Trend[]; flyers: Tap[] } {
  if (taps.length < 3) return { trends: [], flyers: [] };
  // the core: the tightest cluster holding half the hits (the hit whose nearest half of the others are closest, and those hits), so a
  // long tail or a string both ways cannot pull the group's middle toward it
  const size = Math.max(3, Math.ceil(taps.length * CORE));
  const near = (seed: Tap) => [...taps].sort((a, b) => Math.hypot(a.x - seed.x, a.y - seed.y) - Math.hypot(b.x - seed.x, b.y - seed.y)).slice(0, size);
  const reach = (seed: Tap) => Math.hypot(near(seed)[size - 1]!.x - seed.x, near(seed)[size - 1]!.y - seed.y);
  const seed = taps.reduce((best, tap) => (reach(tap) < reach(best) ? tap : best), taps[0]!);
  const core = near(seed);
  const start = { x: mean(core.map((tap) => tap.x)), y: mean(core.map((tap) => tap.y)) };
  const coreRadius = Math.max(1, ...core.map((tap) => Math.hypot(tap.x - start.x, tap.y - start.y)));
  const inMain = (tap: Tap) => Math.hypot(tap.x - start.x, tap.y - start.y) <= Math.max(coreRadius * REACH, coreRadius + MARGIN);
  const members = taps.filter(inMain);
  const center = { x: mean(members.map((tap) => tap.x)), y: mean(members.map((tap) => tap.y)) };
  const main = { center, radius: Math.max(...members.map((tap) => Math.hypot(tap.x - center.x, tap.y - center.y))) + HOLE, count: members.length, hits: members };

  // hits outside the main group, by direction from its middle: the busiest 90-degree wedge with enough hits is a trend; up to two
  // (low left and high right together is the book's "grip changed" picture)
  let outside = taps.filter((tap) => !inMain(tap));
  const trends: Trend[] = [];
  const angleOf = (tap: Tap) => (Math.atan2(center.y - tap.y, tap.x - center.x) * 180) / Math.PI; // 0 = right, 90 = up
  const gap = (a: number, b: number) => Math.abs(((a - b + 540) % 360) - 180);
  for (let round = 0; round < 2; round += 1) {
    let best: { direction: HitHeading; hits: Tap[] } | undefined;
    (Object.keys(directionAngles) as HitHeading[]).forEach((direction) => {
      const hits = outside.filter((tap) => gap(angleOf(tap), directionAngles[direction]) <= 45);
      if (!best || hits.length > best.hits.length) best = { direction, hits };
    });
    if (!best || best.hits.length < MIN_TREND || best.hits.length / taps.length < MIN_SHARE) break;
    const hits = best.hits;
    trends.push({ ...ovalFrom(center, hits), count: hits.length, hits });
    outside = outside.filter((tap) => !hits.includes(tap));
  }
  return { main, trends, flyers: outside };
}

// The oval round some hits, lying along the line from an origin (the group's middle, or the aim point) through their middle and reaching
// back to that origin (user, 2026-12-08: "The oval should still include the mean impact of the group"), so it reads as a tail leaving it,
// as in the book's pictures. along / across: half its length and width, cm; degrees: its tilt on screen; direction: from the origin.
export function ovalFrom(origin: Tap, hits: Tap[]): { center: Tap; along: number; across: number; degrees: number; direction: HitHeading } {
  const middle = { x: mean(hits.map((tap) => tap.x)), y: mean(hits.map((tap) => tap.y)) };
  const length = Math.hypot(middle.x - origin.x, middle.y - origin.y) || 1;
  const u = { x: (middle.x - origin.x) / length, y: (middle.y - origin.y) / length };
  const along = hits.map((tap) => (tap.x - origin.x) * u.x + (tap.y - origin.y) * u.y);
  const across = hits.map((tap) => -(tap.x - origin.x) * u.y + (tap.y - origin.y) * u.x);
  const a0 = Math.min(0, ...along); const a1 = Math.max(...along); const c0 = Math.min(0, ...across); const c1 = Math.max(0, ...across);
  const midAlong = (a0 + a1) / 2; const midAcross = (c0 + c1) / 2;
  const direction = (Object.keys(directionAngles) as HitHeading[])[Math.round((((Math.atan2(-u.y, u.x) * 180) / Math.PI + 360) % 360) / 45) % 8]!;
  return {
    center: { x: origin.x + u.x * midAlong - u.y * midAcross, y: origin.y + u.y * midAlong + u.x * midAcross },
    along: (a1 - a0) / 2 + 1.2, across: Math.max(1.5, (c1 - c0) / 2 + 1.2),
    degrees: (Math.atan2(u.y, u.x) * 180) / Math.PI, direction,
  };
}

// Reading the hits from where you aimed (user, 2026-12-09, on a Trigger Control at Speed run whose three "high" hits were the clean
// ones: "The shooter would be aiming center mass when running this exercise"). The aim point is the middle of the A zone the hits were
// aimed at (the body's, or the head's for hits at head height), the rule the rep tags already use (directionOf). The groups found above
// (the main group and its tails) are each read from it: a group whose middle is within ON_AIM of it is on your aim point (a circle); any
// other is a group away from it (an oval reaching back to the aim point), read by its direction from the aim point with the book's table
// (BOOK_NOTES.md section 3). A large share of hits away from the aim point points to the fundamentals (user: "A large group of hits away
// from your aim point could indicate some important deficiencies in fundamental marksmanship"; book pp. 82, 150).
const ON_AIM = 2.54; // cm: a group's middle within about an inch of the aim point (our reading; the book does not give a size)
export type AimGroup = {
  hits: Tap[]; aim: Tap; offset: number; direction: HitHeading; onAim: boolean;
  // the drawing: on aim a circle (along = across = its radius), away from it an oval from the aim point
  center: Tap; along: number; across: number; degrees: number;
};
type Part = { hits: Tap[]; aim: Tap; offset: number; direction: HitHeading; onAim: boolean };
const partOf = (hits: Tap[]): Part => {
  const middle = { x: mean(hits.map((tap) => tap.x)), y: mean(hits.map((tap) => tap.y)) };
  const { from, direction } = directionOf(middle);
  const offset = Math.hypot(middle.x - from.x, middle.y - from.y);
  return { hits, aim: from, offset, direction, onAim: offset <= ON_AIM };
};
const circleOf = (part: Part): AimGroup => {
  const middle = { x: mean(part.hits.map((tap) => tap.x)), y: mean(part.hits.map((tap) => tap.y)) };
  const radius = Math.max(...part.hits.map((tap) => Math.hypot(tap.x - middle.x, tap.y - middle.y))) + HOLE;
  return { ...part, center: middle, along: radius, across: radius, degrees: 0 };
};

// Hits aimed at the head and hits aimed at the body are read apart, each from its own aim point (user's Unmounted Movement session,
// 2026-12-16: two hits in the head's A zone were joined with body hits right of center into one "high right" trend, its oval looping up
// into the head round nothing). Fewer than 3 hits at one aim point are no group: on that aim point they are a small circle, else strays.
export function readFromAim(taps: Tap[]): { groups: AimGroup[]; flyers: Tap[]; aims: Tap[] } {
  if (taps.length < 3) return { groups: [], flyers: [], aims: [] };
  const byAim = new Map<Tap, Tap[]>();
  taps.forEach((tap) => { const { from } = directionOf(tap); byAim.set(from, [...(byAim.get(from) ?? []), tap]); });
  const reads = [...byAim.values()].map((set) => {
    if (set.length >= 3) return readOneAim(set);
    const part = partOf(set);
    return part.onAim ? { groups: [circleOf(part)], flyers: [], aims: [part.aim] } : { groups: [], flyers: set, aims: [] };
  });
  const groups = reads.flatMap((read) => read.groups).sort((a, b) => Number(b.onAim) - Number(a.onAim) || b.hits.length - a.hits.length);
  return { groups, flyers: reads.flatMap((read) => read.flyers), aims: [...new Set(groups.map((group) => group.aim))] };
}

function readOneAim(taps: Tap[]): { groups: AimGroup[]; flyers: Tap[]; aims: Tap[] } {
  const { main, trends, flyers } = groupsOf(taps);
  if (!main) return { groups: [], flyers, aims: [] };
  // groups that read the same (both on one aim point, or leaving it the same way) are one group
  const parts: Part[] = [];
  [main.hits, ...trends.map((trend) => trend.hits)].map(partOf).forEach((part) => {
    const same = parts.findIndex((other) => other.aim === part.aim && other.onAim === part.onAim && (part.onAim || other.direction === part.direction));
    if (same < 0) parts.push(part); else parts[same] = partOf([...parts[same]!.hits, ...part.hits]);
  });
  // With nothing on the aim point, groups on the same side of it (no more than 90 degrees apart, seen from it) are one group leaning
  // that way, read again from their joint middle (user's 7 yd Practical Accuracy run, 2026-12-10: one tall string about an inch left of
  // the aim point was cut in two at the aim point's height and read as low left and high left, with nothing on the aim point). Low left
  // and high right stay apart: the book's picture of the grip changing during the string (p. 92).
  const sideGap = (a: Part, b: Part) => Math.abs(((directionAngles[a.direction] - directionAngles[b.direction] + 540) % 360) - 180);
  for (let merged = true; merged && !parts.some((part) => part.onAim);) {
    merged = false;
    for (let i = 0; i < parts.length && !merged; i += 1) {
      const j = parts.findIndex((other, index) => index > i && other.aim === parts[i]!.aim && sideGap(parts[i]!, other) <= 90);
      if (j > 0) { parts[i] = partOf([...parts[i]!.hits, ...parts[j]!.hits]); parts.splice(j, 1); merged = true; }
    }
  }
  const groups = parts.map((part): AimGroup => {
    if (!part.onAim) {
      const { direction: _ignored, ...oval } = ovalFrom(part.aim, part.hits);
      return { ...part, ...oval };
    }
    return circleOf(part);
  }).sort((a, b) => Number(b.onAim) - Number(a.onAim) || b.hits.length - a.hits.length);
  const aims = [...new Set(groups.map((group) => group.aim))];
  return { groups, flyers, aims };
}

// the size people know: a fist is about 4 inches (10 cm) across (user, 2026-12-08: "a grouping the size of about a fist at 7 yards")
export const inches = (cm: number) => Math.round((cm / 2.54) * 2) / 2;
