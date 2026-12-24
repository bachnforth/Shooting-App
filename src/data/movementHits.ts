// Reading a movement Skill's hits (proficiency proposal 7; Mounted Movement first, for every movement Skill whose pages say the same).
// The pages name two mistakes that hits show, and each is listed only when the hits show it (user, 2026-12-23, on a mistake listed beside
// all A hits: "it doesn't seem likely that the shooter was using an inappropriate confirmation level"):
// - shots trending the way you moved (p. 288; pp. 198 and 304 say it again): "you should be suspicious that you are not shooting target
//   focused. When you move, you will tend to drag shots off the target if you stare at the front sight or the dot";
// - poor hits on the targets shot off balance (p. 193): "switch away from predictive shooting to reactive shooting".
// The tests are ours; the words are the drill's own (hitReadings in skillSessions.ts). Simulated with this code (QC_TRACKER.md, 2026-12-24).
import { AimGroup, readFromAim } from './hitGroups';
import { hitLabels } from './hitPatterns';
import { HitsRead, ovalRound, OwnLines, readDrag, TargetHits, TransitionReading } from './transitionHits';
import { bodyAim, headAim, headBottom, Tap, zoneOf, zoneWithNoShoot } from './uspsaTarget';

export type Way = 'left' | 'right';

const POOR_MIN = 2; // one poor hit on a target is no habit
const POOR_SHARE = 1 / 3; // of a target's hits, or of all of them: the share the transition Skills call scattered
const POOR_CHANCE = 0.05; // a target stands out when chance alone would put so many of the poor hits there 1 time in 20 or less

const onTarget = (target: TargetHits) => target.taps.filter((tap) => zoneWithNoShoot(tap, target.noShoot) !== 'ns');

// The hits trending the way the course moves. First the reading every page names directions with (readFromAim); where it names none that
// way, the dragged-shot test (readDrag) with that side open on every target: it finds the few shots fired on the move among good ones,
// which the first misses more often than not. groups: every trend on the page, for its picture and its Trend row; the ones the way you
// moved go round their own hits only, as the tiles' go round the dragged ones, so the picture shows the hits the page counts.
function readTravel(targets: TargetHits[], way: Way): { hits: Tap[]; groups: AimGroup[] } {
  // a target covered by a no-shoot is aimed at its head
  const seen = targets.map((target) => ({ name: target.name, taps: onTarget(target), beside: way, aim: target.noShoot ? headAim : bodyAim }));
  const groups = readFromAim(seen.flatMap((target) => target.taps)).groups.filter((group) => !group.onAim);
  const named = groups.filter((group) => group.direction === way).flatMap((group) => group.hits);
  const hits = named.length ? named : readDrag(seen).map((hit) => hit.tap);
  const ovals = [hits.filter((tap) => tap.y < headBottom), hits.filter((tap) => tap.y >= headBottom)].filter((some) => some.length).map(ovalRound);
  return { hits, groups: [...ovals, ...groups.filter((group) => !group.hits.some((tap) => hits.includes(tap)))] };
}

// one target's rounds, how many were poor (outside the A zone; on a target covered by a no-shoot, off its head; a popper not down), and
// how many were no A: the number the page shows, as it stands under the A hits (a C on the covered target's head is no A, and not poor)
type Spot = { name: string; hits: number; poor: number; noA: number; kind: 'open' | 'covered' | 'steel' };
const isPoor = (tap: Tap, noShoot?: boolean) => (noShoot ? tap.y >= headBottom || zoneOf(tap) === 'm' : zoneOf(tap) !== 'a');

// the chance that at least `inside` of `poor` poor hits, among `all`, fall on `hits` of them (Fisher's exact test, one side)
function chanceOf(inside: number, hits: number, poor: number, all: number) {
  const ways = (from: number, take: number) => { let log = 0; for (let i = 1; i <= take; i += 1) log += Math.log((from - take + i) / i); return log; };
  let total = 0;
  for (let count = inside; count <= Math.min(hits, poor); count += 1) {
    if (poor - count <= all - hits) total += Math.exp(ways(hits, count) + ways(all - hits, poor - count) - ways(all, poor));
  }
  return total;
}
const added = (spots: Spot[], key: 'hits' | 'poor' | 'noA') => spots.reduce((sum, spot) => sum + spot[key], 0);

// The targets with poor hits: open ones that stand out from every other round, alone or together; a covered one when half its hits are
// off the head (it is the hardest, so it is not held to the others); a popper missed as often as a third of the time.
function poorSpots(spots: Spot[]): Spot[] {
  const open = spots.filter((spot) => spot.kind === 'open').sort((a, b) => b.poor / b.hits - a.poor / a.hits);
  let best: { chance: number; spots: Spot[] } = { chance: POOR_CHANCE, spots: [] };
  for (let count = 1; count < open.length; count += 1) {
    const last = open[count - 1]!;
    if (last.poor < POOR_MIN || last.poor / last.hits < POOR_SHARE) break;
    const some = open.slice(0, count);
    const chance = chanceOf(added(some, 'poor'), added(some, 'hits'), added(spots, 'poor'), added(spots, 'hits'));
    if (chance <= best.chance) best = { chance, spots: some };
  }
  return spots.filter((spot) => best.spots.includes(spot)
    || (spot.kind === 'covered' && spot.poor >= POOR_MIN && 2 * spot.poor >= spot.hits)
    || (spot.kind === 'steel' && spot.poor >= POOR_MIN && spot.poor / spot.hits >= POOR_SHARE));
}

// "position 2's left target", "the popper"; "a", "a and b", "a, b and c"
const spotName = ({ name }: Spot) => { const at = /^(Position \d+), (.+)$/.exec(name); return at ? `${at[1]!.toLowerCase()}'s ${at[2]!}` : `the ${name.toLowerCase()}`; };
const listed = (names: string[]) => (names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]!}` : names[0] ?? '');

// sessions: each session's hits, target by target (targetHitsOf, skillSessions.ts); way: the side the course moves toward; own: the
// drill's own lines. The trend is read session by session, as Hit patterns reads the runs before, and with 3 sessions or more it must show
// in at least 2 of them (mostSeen's rule: a shooter with no lean was named in 1 of 8 looks back over 5 sessions). Poor hits are counted
// target by target over all of them, as the course is the same every time.
export function readMovementHits(sessions: TargetHits[][], way: Way, own: OwnLines = {}): HitsRead {
  const reads = sessions.map((targets) => readTravel(targets, way));
  const shown = reads.filter((read) => read.hits.length);
  const moved = new Set(shown.length < 2 && sessions.length > 2 ? [] : shown.flatMap((read) => read.hits));
  const taps = sessions.flat().flatMap((target) => target.taps.map((tap) => zoneWithNoShoot(tap, target.noShoot)));
  const spots = new Map<string, Spot>();
  sessions.flat().forEach((target) => {
    const name = target.name ?? '';
    const spot = spots.get(name) ?? { name, hits: 0, poor: 0, noA: 0, kind: target.steel ? 'steel' : target.noShoot ? 'covered' : 'open' };
    const standing = (target.steel ?? []).filter((result) => result === 'Missed').length;
    const rest = target.taps.filter((tap) => !moved.has(tap)); // hits the trend explains are not also called poor
    spots.set(name, {
      ...spot, hits: spot.hits + (target.steel ?? target.taps).length,
      poor: spot.poor + standing + rest.filter((tap) => isPoor(tap, target.noShoot)).length,
      noA: spot.noA + standing + rest.filter((tap) => zoneWithNoShoot(tap, target.noShoot) !== 'a').length,
    });
  });
  const all = [...spots.values()].filter((spot) => spot.hits);
  const paper = all.filter((spot) => spot.kind !== 'steel');
  const named = poorSpots(all);
  const counted = named.length ? named : added(paper, 'poor') > POOR_MIN && added(paper, 'poor') / added(paper, 'hits') >= POOR_SHARE ? paper : [];
  const steelOnly = named.length > 0 && named.every((spot) => spot.kind === 'steel');
  const readings: TransitionReading[] = [
    ...(moved.size ? [{ id: 'travel', title: `Hits trending ${way}, the way you moved`, count: moved.size, unit: 'hits' as const, lines: own.travel ?? [] }] : []),
    ...(counted.length ? [{
      id: 'poor', count: added(counted, 'poor'), unit: 'hits' as const, lines: own.poor ?? [],
      title: steelOnly ? `Missed ${listed(named.map(spotName))}` : `Poor hits${named.length ? ` on ${listed(named.map(spotName))}` : ''}`,
      note: `${added(counted, 'noA')} of ${added(counted, 'hits')} ${steelOnly ? 'reps' : 'hits'}`,
    }] : []),
  ];
  const trends = new Map<string, number>();
  reads.forEach((read) => read.groups.forEach((group) => { const name = hitLabels[group.direction]; trends.set(name, (trends.get(name) ?? 0) + group.hits.length); }));
  const aHits = taps.filter((zone) => zone === 'a').length;
  return {
    readings: readings.sort((a, b) => b.count - a.count), total: taps.length, aHits,
    // every round a good one: a popper left standing is no reason to be told to shoot sooner
    allA: taps.length > 0 && aHits === taps.length && all.every((spot) => spot.kind !== 'steel' || !spot.poor),
    trends: [...trends].map(([name, hits]) => ({ name, hits })), ovals: reads.flatMap((read) => read.groups),
  };
}
