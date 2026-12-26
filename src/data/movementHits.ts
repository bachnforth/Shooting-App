// Reading a movement Skill's hits (proficiency proposal 7; Mounted Movement first, then Hitting the Spot, Shooting on the Move, Go / Stop,
// Moving Targets and Soft Stops, which is read as Shooting on the Move is: p. 304 gives the same two corrections and the same picture).
// The pages name two mistakes that hits show, and each is listed only when the hits show it (user, 2026-12-23, on a mistake listed beside
// all A hits: "it doesn't seem likely that the shooter was using an inappropriate confirmation level"):
// - shots trending the way you moved (p. 288; pp. 198 and 304 say it again): "you should be suspicious that you are not shooting target
//   focused. When you move, you will tend to drag shots off the target if you stare at the front sight or the dot";
// - poor hits on the targets shot off balance (p. 193): "switch away from predictive shooting to reactive shooting"; Hitting the Spot
//   (p. 196) names the lean behind being off balance, and nothing about the way you move, so its hits are read for this one alone; Shooting
//   on the Move (p. 198), poor hits while moving: "Shoot reacting to your sights for each shot"; Go / Stop (p. 206), "widely scattered hits on
//   the target you are engaging": "waiting to get an appropriate sight picture".
// Moving Targets (pp. 115 and 184) names three: a mover "hit low"; its other poor hits ("your vision should be in the spot on the target that
// you wish to hit"); and poor hits on a target standing still while the mover is out ("it can sometimes pull your vision off the target").
// Barrel Lean and Into and Out of Position, Special Challenges tiles, are read as Hitting the Spot is: an awkward position beside a conventional
// one (p. 226: "As the shooting gets more awkward or difficult, your gun will not behave the same as when you are standing comfortably in your
// preferred stance"), and position 2's two targets for dragged shots too, as on the other tiles (dragsRead, transitionHits.ts).
// The tests are ours; the words are the drill's own (hitReadings in skillSessions.ts). Simulated with this code (QC_TRACKER.md, 2026-12-24).
import { AimGroup, readFromAim } from './hitGroups';
import { hitLabels } from './hitPatterns';
import { dragsRead, farther, HitsRead, ovalRound, OwnLines, readDrag, TargetHits, TransitionReading, underConfirmed } from './transitionHits';
import { bodyAim, headAim, headBottom, scoreOf, Tap, zoneOf, zoneOnTarget } from './uspsaTarget';

export type Way = 'left' | 'right';

const POOR_MIN = 2; // one poor hit on a target is no habit
const POOR_SHARE = 1 / 3; // of a target's hits, or of all of them: the share the transition Skills call scattered
const COVERED_SHARE = 1 / 2; // of a covered target's hits: it is the hardest, so it is not held to the others
const POOR_CHANCE = 0.05; // a target stands out when chance alone would put so many of the poor hits there 1 time in 20 or less
const MUCH_FARTHER = 3; // times what chance alone puts between two averages (farther, transitionHits.ts), where a habit seen on both targets must not be mistaken for a mistake on one
const LOW_SHARE = 2 / 3; // of a mover's poor hits: with so many of them below where it was aimed at, it is hit low

const onTarget = (target: TargetHits) => target.taps.filter((tap) => zoneOnTarget(tap, target) !== 'ns');
const aimOf = (target: TargetHits) => (target.noShoot ? headAim : bodyAim); // a target covered by a no-shoot is aimed at its head
const trendsOf = (taps: Tap[]) => readFromAim(taps).groups.filter((group) => !group.onAim);

// how far to one side of where they were aimed some hits landed, cm
type Aimed = { name?: string; taps: Tap[]; aim: Tap; beside?: Way };
const sideways = (targets: Aimed[], way: Way) => targets.flatMap((target) => target.taps.map((tap) => (tap.x - target.aim.x) * (way === 'right' ? 1 : -1)));

// The hits trending the way the course moves. First the reading every page names directions with (readFromAim); where it names none that
// way, the dragged-shot test (readDrag) with that side open on every target: it finds the few shots fired on the move among good ones,
// which the first misses more often than not. groups: every trend on the page, for its picture and its Trend row; the ones the way you
// moved go round their own hits only, as the tiles' go round the dragged ones, so the picture shows the hits the page counts. No way: a
// Skill whose pages say nothing of it (Hitting the Spot); the picture's trends only.
// Beside targets shot standing still (Shooting on the Move) only the hits fired on the move are read, and they must go that way farther than
// the standing ones do: p. 198's picture shows the positions' hits on aim. A shooter whose hits go that way standing still too has a trend
// of their own, which the movement did not make. In the dragged-shot test the standing targets are ones no shot can be dragged on.
function readTravel(targets: TargetHits[], way?: Way): { hits: Tap[]; groups: AimGroup[] } {
  const seen = targets.map((target): Aimed => ({ name: target.name, taps: onTarget(target), aim: aimOf(target), beside: target.conventional ? undefined : way }));
  const groups = trendsOf(seen.flatMap((target) => target.taps));
  if (!way) return { hits: [], groups };
  const moving = seen.filter((target) => target.beside);
  const still = sideways(seen.filter((target) => !target.beside), way);
  const compared = still.length > 1; // nothing is shot standing still on Mounted Movement
  const named = trendsOf(moving.flatMap((target) => target.taps)).filter((group) => group.direction === way).flatMap((group) => group.hits);
  const hits = named.length && (!compared || farther(sideways(moving, way), still)) ? named : compared && farther(still) ? [] : readDrag(seen, false).map((hit) => hit.tap);
  const ovals = [hits.filter((tap) => tap.y < headBottom), hits.filter((tap) => tap.y >= headBottom)].filter((some) => some.length).map(ovalRound);
  return { hits, groups: [...ovals, ...groups.filter((group) => !group.hits.some((tap) => hits.includes(tap)))] };
}

// The shooter's own trend, beside a conventional position: the hits it explains on that position's target, and the ones pushed the same way on
// the others. They go wherever the shooter shoots from, so the hard position did not make them.
function readOwnTrend(targets: TargetHits[]): Tap[] {
  const trends = targets.filter((target) => target.conventional).flatMap((target) => trendsOf(onTarget(target)));
  const alike = (group: AimGroup) => trends.some((trend) => trend.direction.split('-').some((side) => group.direction.split('-').includes(side)));
  return [...trends, ...trendsOf(targets.filter((target) => !target.conventional).flatMap(onTarget)).filter(alike)].flatMap((group) => group.hits);
}

// whether a hit lies out toward a point, seen from the body's aim point: within 45 degrees of it
const outToward = (to: Tap) => (hit: Tap) => {
  const [x, y, toX, toY] = [hit.x - bodyAim.x, hit.y - bodyAim.y, to.x - bodyAim.x, to.y - bodyAim.y] as const;
  return x * toX + y * toY > Math.abs(x * toY - y * toX);
};

// A Skill whose pages single out no position and no way (Go / Stop) has no such target. Its first position is reached running back left, the
// others running right, so a trend that takes in a share of the hits at the first and of the hits at the others is the shooter's own: the runs
// did not make it, and hits pushed one way are not "widely scattered" (p. 206). It explains every hit out that way: a push is wider on a far
// target. Each hit is seen as if aimed at the body: a covered target is aimed at its head.
function readPush(targets: TargetHits[]): Tap[] {
  const seen = targets.flatMap((target, place) => onTarget(target).map((tap) => {
    const aim = aimOf(target);
    return { tap, first: !place, x: bodyAim.x + tap.x - aim.x, y: bodyAim.y + tap.y - aim.y };
  }));
  const shared = (group: AimGroup) => [seen.filter((hit) => hit.first), seen.filter((hit) => !hit.first)]
    .every((hits) => hits.filter((hit) => group.hits.includes(hit)).length >= Math.max(1, POOR_SHARE * hits.length));
  return trendsOf(seen).filter(shared).flatMap((group) => seen.filter(outToward(group.center))).map((hit) => hit.tap);
}

// Moving Targets' standing target is as far away as the mover, and can be hit badly for a reason of its own (p. 184). So there a trend is the
// shooter's own only when the hits on each of the two go that way by themselves; where one's go much farther, that target adds a mistake to
// the habit, and only the other's hits are explained.
function readHabit(targets: TargetHits[]): Tap[] {
  const [still, moving] = [targets.filter((target) => target.conventional), targets.filter((target) => !target.conventional)].map((some) => some.flatMap(onTarget)) as [Tap[], Tap[]];
  if (still.length < 2 || moving.length < 2) return [];
  return trendsOf([...still, ...moving]).flatMap(({ center }) => {
    const way = Math.hypot(center.x - bodyAim.x, center.y - bodyAim.y);
    const out = (hits: Tap[]) => hits.map((tap) => ((tap.x - bodyAim.x) * (center.x - bodyAim.x) + (tap.y - bodyAim.y) * (center.y - bodyAim.y)) / way);
    if (!farther(out(still)) || !farther(out(moving))) return [];
    return [...(farther(out(still), out(moving), MUCH_FARTHER) ? [] : still), ...(farther(out(moving), out(still), MUCH_FARTHER) ? [] : moving)].filter(outToward(center));
  });
}

// one target's rounds, how many were poor (outside the A zone; on a target covered by a no-shoot, off its head or touching the no-shoot; a
// popper not down), and how many were no A: the number the page shows, as it stands under the A hits (a C on the covered target's head is no
// A, and not poor).
// conventional: shot from a conventional position beside the drill's hard one (Hitting the Spot's position 1, p. 195, and Into and Out of
// Position's; Barrel Lean's position 2), or standing still
// beside the ones shot on the move (Shooting on the Move's two positions, p. 197; Soft Stops' positions 1 and 3, p. 303)
// mover: it moves, or stands still and was shot with the mover out; low: how many of its poor hits were low
type Spot = { name: string; hits: number; poor: number; noA: number; low: number; kind: 'open' | 'covered' | 'steel'; conventional?: boolean; mover?: TargetHits['mover'] };
const isPoor = (tap: Tap, noShoot?: boolean) => (noShoot ? tap.y >= headBottom || scoreOf(tap, { noShoot }).ns || zoneOf(tap) === 'm' : zoneOf(tap) !== 'a');
const isLow = (tap: Tap) => tap.y - bodyAim.y > Math.abs(tap.x - bodyAim.x); // within 45 degrees of straight down

// the chance that at least `inside` of `poor` poor hits, among `all`, fall on `hits` of them (Fisher's exact test, one side)
function chanceOf(inside: number, hits: number, poor: number, all: number) {
  const ways = (from: number, take: number) => { let log = 0; for (let i = 1; i <= take; i += 1) log += Math.log((from - take + i) / i); return log; };
  let total = 0;
  for (let count = inside; count <= Math.min(hits, poor); count += 1) {
    if (poor - count <= all - hits) total += Math.exp(ways(hits, count) + ways(all - hits, poor - count) - ways(all, poor));
  }
  return total;
}
const added = (spots: Spot[], key: 'hits' | 'poor' | 'noA' | 'low') => spots.reduce((sum, spot) => sum + spot[key], 0);

const share = (spot: Spot, least: number) => spot.poor >= POOR_MIN && spot.poor / spot.hits >= least;

// The targets with poor hits: open ones that stand out from every other round, alone or together; a covered one when half its hits are
// off the head; a popper missed as often as a third of the time. A conventional
// position's target is only what the others stand out from: with one, every open target can; without, never all of them.
function poorSpots(spots: Spot[]): Spot[] {
  const read = spots.filter((spot) => !spot.conventional);
  const open = read.filter((spot) => spot.kind === 'open').sort((a, b) => b.poor / b.hits - a.poor / a.hits);
  const most = read.length < spots.length ? open.length : open.length - 1;
  let best: { chance: number; spots: Spot[] } = { chance: POOR_CHANCE, spots: [] };
  for (let count = 1; count <= most; count += 1) {
    const last = open[count - 1]!;
    if (last.poor < POOR_MIN || last.poor / last.hits < POOR_SHARE) break;
    const some = open.slice(0, count);
    const chance = chanceOf(added(some, 'poor'), added(some, 'hits'), added(spots, 'poor'), added(spots, 'hits'));
    if (chance <= best.chance) best = { chance, spots: some };
  }
  const named = read.filter((spot) => best.spots.includes(spot) || (spot.kind === 'covered' && share(spot, COVERED_SHARE)) || (spot.kind === 'steel' && share(spot, POOR_SHARE)));
  // beside a conventional position it is the hard one that is read: once one of its targets shows, so does every other with a share of poor hits
  return named.length && read.length < spots.length ? read.filter((spot) => named.includes(spot) || share(spot, POOR_SHARE)) : named;
}

// "position 2's left target", "the free fire zone's left target", "position 1's target", "the popper"; "a", "a and b", "a, b and c"
const FREE_FIRE = 'Free fire zone';
const placeOf = ({ name }: Spot) => { const at = /^(Position \d+|Free fire zone),? (.+)$/.exec(name); return at ? { place: `${at[1] === FREE_FIRE ? 'the ' : ''}${at[1]!.toLowerCase()}'s`, target: at[2]! } : undefined; };
const spotName = (spot: Spot) => { const at = placeOf(spot); return at ? `${at.place} ${at.target}` : `the ${spot.name.toLowerCase()}`; };
const listed = (names: string[]) => (names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]!}` : names[0] ?? '');
// three or more of one position, or two of the free fire zone (its name is longer), say it once: "position 2's left, middle and right targets"
function spotsNamed(spots: Spot[]) {
  const places = spots.map(placeOf);
  const same = spots.length > (spots[0]?.name.startsWith(FREE_FIRE) ? 1 : 2) && places.every((at) => at?.place === places[0]?.place && at?.target.endsWith(' target'));
  return same ? `${places[0]!.place} ${listed(places.map((at) => at!.target.replace(/ target$/, '')))} targets` : listed(spots.map(spotName));
}

// some targets of a course by name; the ones that are all of a position's, where it has several, as one: "position 3's targets" (Soft Stops)
function spotsOf(some: Spot[], all: Spot[]) {
  const names = some.map((spot) => {
    const place = placeOf(spot)?.place;
    const there = all.filter((other) => placeOf(other)?.place === place);
    return place && there.length > 1 && there.every((other) => some.includes(other)) ? `${place} targets` : spotName(spot);
  });
  return listed([...new Set(names)]);
}

// sessions: each session's hits, target by target (targetHitsOf, skillSessions.ts); way: the side the course moves toward, where the pages
// say what that does to the hits; own: the drill's own lines. The trend is read session by session, as Hit patterns reads the runs before,
// and with 3 sessions or more it must show in at least 2 of them (mostSeen's rule: a shooter with no lean was named in 1 of 8 looks back
// over 5 sessions). Poor hits are counted target by target over all of them, as the course is the same every time.
// A conventional position's target (Hitting the Spot's position 1, Shooting on the Move's two positions) has a row of its own: the drill's
// words on poor hits are about its hard position, or about moving, so there it is the reading of the transition Skills, "widely scattered on
// a target with no real pattern" (p. 163), in the general line.
export function readMovementHits(sessions: TargetHits[][], way: Way | undefined, own: OwnLines = {}): HitsRead {
  const reads = sessions.map((targets) => readTravel(targets, way));
  const shown = reads.filter((read) => read.hits.length);
  const moved = new Set(shown.length < 2 && sessions.length > 2 ? [] : shown.flatMap((read) => read.hits));
  const alike = !way && !sessions.flat().some((target) => target.conventional); // every position is shot the same way (Go / Stop)
  const beside = sessions.flat().some((target) => target.mover); // a mover and a target standing still (Moving Targets)
  // the shots dragged between two targets, only where the setup says which stand side by side (the tiles with two positions); none of the rest
  // is read on them
  const drags = sessions.flatMap((targets) => readDrag(targets.map((target) => ({ ...target, taps: onTarget(target), aim: aimOf(target) })), false));
  const dragged = new Set(drags.map((hit) => hit.tap));
  const undragged = sessions.map((targets) => targets.map((target) => ({ ...target, taps: target.taps.filter((tap) => !dragged.has(tap)) })));
  const explained = new Set([...moved, ...dragged, ...undragged.flatMap(alike ? readPush : beside ? readHabit : readOwnTrend)]);
  const taps = sessions.flat().flatMap((target) => target.taps.map((tap) => zoneOnTarget(tap, target)));
  const spots = new Map<string, Spot>();
  sessions.flat().forEach((target) => {
    const name = target.name ?? '';
    const key = target.mover === 'out' ? `${name}, mover out` : name;
    const spot = spots.get(key) ?? { name, hits: 0, poor: 0, noA: 0, low: 0, kind: target.steel ? 'steel' : target.noShoot ? 'covered' : 'open', conventional: target.conventional, mover: target.mover };
    const standing = (target.steel ?? []).filter((result) => result === 'Missed').length;
    const rest = target.taps.filter((tap) => !explained.has(tap)); // hits a trend explains are not also called poor
    const bad = rest.filter((tap) => isPoor(tap, target.noShoot));
    spots.set(key, {
      ...spot, hits: spot.hits + (target.steel ?? target.taps).length,
      poor: spot.poor + standing + bad.length, low: spot.low + bad.filter(isLow).length,
      noA: spot.noA + standing + rest.filter((tap) => zoneOnTarget(tap, target) !== 'a').length,
    });
  });
  const often = (some: Spot[], bad: 'poor' | 'noA' = 'poor') => added(some, bad) > POOR_MIN && added(some, bad) / added(some, 'hits') >= POOR_SHARE;
  const each = [...spots.values()].filter((spot) => spot.hits);
  // A target standing still beside a mover: its poor hits with the mover out are the mover's doing, unless the ones shot before it was out
  // (other sessions, in another order) are more than half as poor; then it is one target, whenever it was shot
  const out = each.find((spot) => spot.mover === 'out');
  const before = out && each.find((spot) => spot !== out && spot.name === out.name);
  const pulled = out && often([out]) && (!before || before.poor / before.hits <= out.poor / out.hits / 2) ? out : undefined;
  const both = out && before && !pulled ? [before, out] : [];
  const all = both.length ? [{ ...both[0]!, hits: added(both, 'hits'), poor: added(both, 'poor'), noA: added(both, 'noA'), low: added(both, 'low') }, ...each.filter((spot) => !both.includes(spot))] : each;
  const paper = all.filter((spot) => spot.kind !== 'steel' && !spot.conventional);
  const conventional = all.filter((spot) => spot.conventional && spot.kind !== 'steel' && spot.name !== pulled?.name && often([spot]) && (spot.kind !== 'covered' || spot.poor / spot.hits >= COVERED_SHARE));
  const spotted = poorSpots(all);
  // poor hits on the open targets too, none of them more than the rest: they are everywhere, not on the covered one alone (p. 206's picture)
  const everywhere = alike && spotted.every((spot) => spot.kind === 'covered') && often(paper.filter((spot) => spot.kind === 'open'));
  const named = everywhere ? [] : spotted;
  // all of the course as one: there a third of its hits outside the A zone, the share the page shows and the Special Challenges tiles read (user,
  // 2026-12-24: a rep with 5 of 14 outside it, one a C on the covered target's head, was told nothing of its hits)
  const counted = named.length ? named : often(paper, alike ? 'noA' : 'poor') ? paper : [];
  const steelOnly = named.length > 0 && named.every((spot) => spot.kind === 'steel');
  // no target stands out, or all of the ones shot on the move do (Shooting on the Move, Soft Stops), or both of the hard position's two (Into and
  // Out of Position): the hard position's targets as one, where there is a conventional one beside it
  const compared = all.some((spot) => spot.conventional);
  const asOne = compared && named.length === paper.length && (Boolean(way) || paper.length === 2);
  const where = named.length && !asOne ? ` on ${spotsNamed(named)}` : compared && paper.length ? ` on ${spotsOf(paper, all)}` : '';
  const row = (id: string, title: string, some: Spot[], lines: string[], unit = 'hits', bad: 'noA' | 'low' = 'noA'): TransitionReading[] =>
    some.length ? [{ id, title, count: added(some, bad === 'low' ? 'low' : 'poor'), unit: 'hits', lines, note: `${added(some, bad)} of ${added(some, 'hits')} ${unit}` }] : [];
  // a swinger hit low has words of its own ("The low part of the swinger will attract your vision", p. 184); on another kind of mover they do
  // not fit (own.low is null), and its low hits are poor ones
  const low = own.low !== null && counted.length > 0 && counted.every((spot) => spot.mover === 'self') && added(counted, 'low') >= Math.max(POOR_MIN, LOW_SHARE * added(counted, 'poor'));
  const pulls = dragsRead(drags, sessions, own);
  const readings: TransitionReading[] = [
    ...pulls.readings,
    ...(moved.size ? [{ id: 'travel', title: `Hits trending ${way}, the way you moved`, count: moved.size, unit: 'hits' as const, lines: own.travel ?? [] }] : []),
    ...(steelOnly ? row('poor', `Missed ${listed(named.map(spotName))}`, named, own.poor ?? [], 'reps')
      : low ? row('low', `Low hits${where}`, counted, own.low ?? [], 'hits', 'low') : row('poor', `Poor hits${where}`, counted, own.poor ?? [])),
    // the mover's hits as poor as the ones beside it: too little sight picture on both is as likely
    ...(pulled ? row('distracted', `Poor hits on ${spotName(pulled)}${before ? ' after the popper fell' : ''}`, [pulled], [...(own.distracted ?? []), ...(counted.length ? [underConfirmed] : [])]) : []),
    ...row('under-confirmed', `Poor hits on ${spotsOf(conventional, all)}`, conventional, own['under-confirmed'] ?? [conventional.length > 1 ? underConfirmed.replace('that target', 'those targets') : underConfirmed]),
  ];
  const groups = reads.flatMap((read) => read.groups).filter((group) => !group.hits.some((tap) => dragged.has(tap)));
  const trends = new Map<string, number>();
  groups.forEach((group) => { const name = hitLabels[group.direction]; trends.set(name, (trends.get(name) ?? 0) + group.hits.length); });
  const aHits = taps.filter((zone) => zone === 'a').length;
  return {
    readings: readings.sort((a, b) => b.count - a.count), total: taps.length, aHits,
    // every round a good one: a popper left standing is no reason to be told to shoot sooner
    allA: taps.length > 0 && aHits === taps.length && all.every((spot) => spot.kind !== 'steel' || !spot.poor),
    trends: [...pulls.trends, ...[...trends].map(([name, hits]) => ({ name, hits }))], ovals: [...pulls.ovals, ...groups],
  };
}
