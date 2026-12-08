// Main group and trends (user, 2026-12-08: "identify the main point of impact with a small circle, and then identify trending impacts
// outside of the main impact with an oval"). It reads hits the way the book's correction pictures do (Practical Shooting Training,
// pp. 88, 92, 150): most hits form one group, and a mistake shows as a tail of hits leaving it in one direction (low left: the firing
// hand pushed; high: too little support-hand pressure or eyes on the sights; low left and high right together: the grip changed during
// the string). A single stray hit is a flyer; the book says flyers will happen, so one alone is not a trend.
// Approved and built 2026-12-08 (user: "Build 1, 2 and 3").
import { directionAngles, HitHeading, Tap } from './uspsaTarget';

// center: the group's mean point of impact
export type MainGroup = { center: Tap; radius: number; count: number };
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
  const main = { center, radius: Math.max(...members.map((tap) => Math.hypot(tap.x - center.x, tap.y - center.y))) + HOLE, count: members.length };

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
    // the oval lies along the line from the group's middle through these hits
    const middle = { x: mean(hits.map((tap) => tap.x)), y: mean(hits.map((tap) => tap.y)) };
    const length = Math.hypot(middle.x - center.x, middle.y - center.y) || 1;
    const u = { x: (middle.x - center.x) / length, y: (middle.y - center.y) / length };
    const along = hits.map((tap) => (tap.x - center.x) * u.x + (tap.y - center.y) * u.y);
    const across = hits.map((tap) => -(tap.x - center.x) * u.y + (tap.y - center.y) * u.x);
    // the oval reaches back to the group's mean point of impact (user, 2026-12-08: "The oval should still include the mean impact of
    // the group"), so it reads as the tail leaving the group, as in the book's pictures
    const a0 = Math.min(0, ...along); const a1 = Math.max(...along); const c0 = Math.min(0, ...across); const c1 = Math.max(0, ...across);
    const midAlong = (a0 + a1) / 2; const midAcross = (c0 + c1) / 2;
    const direction = (Object.keys(directionAngles) as HitHeading[])[Math.round((((Math.atan2(-u.y, u.x) * 180) / Math.PI + 360) % 360) / 45) % 8]!;
    trends.push({
      center: { x: center.x + u.x * midAlong - u.y * midAcross, y: center.y + u.y * midAlong + u.x * midAcross },
      along: (a1 - a0) / 2 + 1.2, across: Math.max(1.5, (c1 - c0) / 2 + 1.2),
      degrees: (Math.atan2(u.y, u.x) * 180) / Math.PI, count: hits.length, direction, hits,
    });
    outside = outside.filter((tap) => !hits.includes(tap));
  }
  return { main, trends, flyers: outside };
}

// the size people know: a fist is about 4 inches (10 cm) across (user, 2026-12-08: "a grouping the size of about a fist at 7 yards")
export const inches = (cm: number) => Math.round((cm / 2.54) * 2) / 2;
