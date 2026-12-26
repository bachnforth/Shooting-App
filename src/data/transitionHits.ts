// Reading a transition drill's hits (user, 2026-12-15: "calling clean/not clean doesn't really make sense for a complex drill like
// this. I think it makes more sense to log the hits, and then for the app to suggest coaching based on the hit pattern"; "Yes" to the
// proposal). Designated Target, Target Transitions and Wide Transitions log only the hits, target by target, and the Results page reads
// them against the corrections of the transition drills in Practical Shooting Training. The thresholds are ours; the readings and
// coaching are the book's (pages in each comment). Hits are read on the body (aimed at the A zone's middle, as on the other Skills).
import { groupWidth } from './hitGoals';
import { AimGroup, leansToward } from './hitGroups';
import { bodyAim, Tap, targetZones, zoneOf } from './uspsaTarget';

export type TransitionReading = { id: string; title: string; count: number; unit: 'hits' | 'targets'; note?: string; lines: string[] };
// the readings below, by id, and the all-A row the Results page adds ('all-a'); 'clustered' is read only for a drill that names it
// (the Rhythm Drill, p. 222: "Hits clustered outside of the A-zone is indicative of looking at the wrong spot on the target"), in place
// of the overswing and high-or-low readings
// 'travel' and 'poor' are the movement Skills' (movementHits.ts), 'low' and 'distracted' Moving Targets' beside its 'poor'
export type HitReadingId = 'dragged' | 'overswing' | 'vertical' | 'clustered' | 'under-confirmed' | 'all-a' | 'travel' | 'poor' | 'low' | 'distracted';
// a drill's own words for a reading (its own mistakes, from its own pages), in place of the general lines; null where the reading does
// not fit the drill
export type OwnLines = Partial<Record<HitReadingId, string[] | null>>;

const SIDE_TREND = 0.8; // share of a target's hits on one side of its middle that reads as a trend to that side
const SIDE_CM = 2.5; // and how far off the middle, on average, they must sit
const SCATTER_CM = 20; // a target's hits spread wider than this (about 8 in) with no trend read as scattered
const SCATTER_OFF = 1 / 3; // when at least this share of them is outside the A zone too, so good hits are not (user, 2026-12-23)
const ERRATIC_MIN = 10; // on the tiles, only from this many hits: with fewer, chance alone looks scattered (ours, 2026-12-23)

const [aLeft, aRight] = (() => { const xs = targetZones.bodyA.map((p) => p[0]!); return [Math.min(...xs), Math.max(...xs)]; })();
const [aTop, aBottom] = (() => { const ys = targetZones.bodyA.map((p) => p[1]!); return [Math.min(...ys), Math.max(...ys)]; })();
// how far off the middle, on average, hits above or below it must sit: SIDE_CM in proportion to the A zone's height (it is taller than
// it is wide)
const UP_DOWN_CM = (SIDE_CM * (aBottom - aTop)) / (aRight - aLeft);

// a hit above or below the body's A zone, within its width
const offVertical = (tap: Tap) => zoneOf(tap) !== 'a' && tap.x >= aLeft && tap.x <= aRight && (tap.y < aTop || tap.y > aBottom);

// hits mostly on one side of the middle, and hits spread wide with enough of them outside the A zone
const mostlyOneSide = (taps: Tap[]) => {
  const left = taps.filter((tap) => tap.x < bodyAim.x).length;
  return Math.max(left, taps.length - left) / taps.length >= SIDE_TREND && Math.abs(taps.reduce((sum, tap) => sum + tap.x - bodyAim.x, 0) / taps.length) >= SIDE_CM;
};
// a target's hits trending to one side: that, and by more than chance (the lean test of hitGroups.ts; ours, approved 2026-12-23): with 4 hits a target, a
// shooter with no lean was told so on at least one of three targets in about 1 session in 4
const leansToSide = (taps: Tap[]) => mostlyOneSide(taps) && (leansToward(taps, bodyAim, 'left') || leansToward(taps, bodyAim, 'right'));
const leansUpOrDown = (taps: Tap[]) => leansToward(taps, bodyAim, 'high') || leansToward(taps, bodyAim, 'low');
const offA = (taps: Tap[]) => taps.filter((tap) => zoneOf(tap) !== 'a').length;
const isScattered = (taps: Tap[]) => (groupWidth(taps) ?? 0) > SCATTER_CM && offA(taps) / taps.length >= SCATTER_OFF;

// Shots dragged on and off the targets in a transition (user, 2026-12-23: "I was trying to simulate a shooter that was dragging shots on and
// off the targets during his transitions"; "Yes, build it for the tiles and the transition Skills"). pp. 98, 160 and 161: a shot dragged
// off lands on the side toward the next target, a shot dragged on on the side toward the one before. Where the app knows how the targets
// stand and the order they were shot in, the side tells which it was; elsewhere either side counts and the reading names no direction.
// The test is ours: a wide hit now and then is no habit, so a drag needs at least 2 hits (and 1 in 10) out to the side of the A zone,
// clear of where the other hits land and, where the places are known, on sides that face another target far more than on sides that do not.
// The targets no shot can be dragged on toward a side show whether the shooter's hits go that way wherever they shoot: then it is their own trend,
// which no transition made, and nothing on that side is a drag (the movement Skills' test, readTravel in movementHits.ts; ours, 2026-12-25: a
// shooter who pushed every shot 5 to 9 cm to one side was told of dragged shots in up to 1 session in 3 on the Special Challenges tiles).
const DRAG_MIN = 2;
const DRAG_SHARE = 0.1;
const DRAG_CLEAR = 2.75; // times the spread of the other hits
const DRAG_FACING = 3; // times as many as on the sides that face no target
export type TargetOrder = 'Left to right' | 'Right to left';
export const TARGET_ORDERS: TargetOrder[] = ['Left to right', 'Right to left'];
// the sides of a target a shot can be dragged to: where another target of that position stands; none when left out
export type Beside = 'left' | 'right' | 'both';
// one target's hits in one session; once: the most hits a drag can explain on one side of it (the gun crosses it once a rep, on the way
// in or on the way out), where the places are known; aim: where it was aimed at, the body's A zone when left out; noShoot: a no-shoot hangs
// over it; steel: a steel target's results, which has no taps; conventional: shot from a conventional position beside the drill's hard one
// (the last five for the movement Skills, movementHits.ts); mover: a target that moves ('self'), or one that stands still, shot after the
// mover was started ('out')
export type TargetHits = { name?: string; taps: Tap[]; beside?: Beside; order?: TargetOrder; once?: number; aim?: Tap; noShoot?: boolean; steel?: Array<'Down' | 'Missed'>; conventional?: boolean; mover?: 'self' | 'out' };
type DragHit = { tap: Tap; target: TargetHits; out: number };

// whether some hits land farther to one side, on average, than others do (than where they were aimed, when none are given), by more than chance:
// how far that way each landed, cm; by: times what chance alone puts between the two averages
export function farther(some: number[], others?: number[], by = 2) {
  const mean = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;
  const around = (values: number[]) => values.reduce((sum, value) => sum + (value - mean(values)) ** 2, 0);
  const spread = (around(some) + around(others ?? [])) / (some.length - 1 + (others ? others.length - 1 : 0));
  return mean(some) - (others ? mean(others) : 0) > by * Math.sqrt(spread * (1 / some.length + (others ? 1 / others.length : 0)));
}

// leans: leave out a target's wide hits on a side it leans to as a whole, where how the targets stand is not known (the transition Skills);
// where it is (the Special Challenges tiles) the shooter's own trend is read from the targets beside them (ownTrend below), and on the movement
// Skills a lean the way you move is the very trend they read (movementHits.ts)
export function readDrag(targets: TargetHits[], leans = true): DragHit[] {
  const every = targets.flatMap((target) => target.taps.map((tap) => ({ tap, target, out: tap.x - (target.aim ?? bodyAim).x, up: tap.y - (target.aim ?? bodyAim).y })));
  // A target alone at its position (position 1's of Barrel Lean and of Into and Out of Position) shows only the shooter's own trend; the ones
  // side by side are read among themselves, so the same shots at them read as on Low Port (ours, 2026-12-25: with the other position's hits mixed
  // in, poor ones there hid every drag). The movement Skills' test (readTravel, which gives no `once`) compares all the hits.
  const all = every.filter((hit) => hit.target.beside || hit.target.once === undefined);
  const outside = all.filter((hit) => zoneOf(hit.tap) !== 'a' && (hit.tap.x < aLeft || hit.tap.x > aRight) && Math.abs(hit.out) > Math.abs(hit.up));
  // a target whose hits sit to one side as a whole (an overswing, p. 99; a cluster off the middle, p. 222) has its wide hits on that side
  // as part of its group, not dragged: most of its hits are out that side, or the rest of them lean that way too (simulations, 2026-12-24)
  const sideOfHit = (hit: { out: number }) => (hit.out < 0 ? 'left' : 'right');
  const leansThere = (target: TargetHits, side: 'left' | 'right') => {
    const mine = all.filter((hit) => hit.target === target);
    const out = outside.filter((hit) => hit.target === target && sideOfHit(hit) === side);
    const inner = mine.filter((hit) => !outside.includes(hit)).map((hit) => hit.tap);
    return 2 * out.length > mine.length || (inner.length >= 3 && mostlyOneSide(inner) && leansToward(inner, target.aim ?? bodyAim, side));
  };
  const wide = leans ? outside.filter((hit) => !leansThere(hit.target, sideOfHit(hit))) : outside;
  const rest = all.filter((hit) => !wide.includes(hit));
  const mean = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;
  const outMean = mean(rest.map((hit) => hit.out)); const upMean = mean(rest.map((hit) => hit.up));
  const spread = rest.length < 3 ? 0 : Math.sqrt(rest.reduce((sum, hit) => sum + (hit.out - outMean) ** 2 + (hit.up - upMean) ** 2, 0) / (2 * (rest.length - 1)));
  const sideOf = (hit: DragHit) => (hit.out < 0 ? 'left' : 'right');
  const faces = (hit: DragHit, side: 'left' | 'right') => hit.target.beside === 'both' || hit.target.beside === side;
  const facing = (hit: DragHit) => faces(hit, sideOf(hit));
  const ownTrend = (['left', 'right'] as const).filter((side) => {
    const others = every.filter((hit) => !faces(hit, side)).map((hit) => (side === 'left' ? -hit.out : hit.out));
    return others.length > 1 && farther(others);
  });
  // the widest hits first, so each side keeps the ones a drag explains best, up to `once`
  const toward = wide.filter((hit) => facing(hit) && !ownTrend.includes(sideOf(hit))).sort((a, b) => Math.abs(b.out) - Math.abs(a.out));
  const pulled = toward.filter((hit) => toward.filter((other) => other.target === hit.target && sideOf(other) === sideOf(hit)).indexOf(hit) < (hit.target.once ?? Infinity));
  // measured from where the other hits land, not from the aim point: hits that all sit to one side (an overswing, p. 99) move the others with
  // them, so only a hit well clear of its own group reads as dragged (simulations, 2026-12-24); with `leans` off, from the aim point as before
  const clear = (hits: DragHit[]) => hits.filter((hit) => Math.abs(hit.out - (leans ? outMean : 0)) > DRAG_CLEAR * spread).length;
  const enough = clear(pulled) >= Math.max(DRAG_MIN, Math.ceil(DRAG_SHARE * all.length)) && clear(pulled) >= DRAG_FACING * clear(wide.filter((hit) => !facing(hit)));
  return enough ? pulled : [];
}

// "the left target", "the left and middle targets", "position 2's left target"
function targetsNamed(names: string[]) {
  const spots = names.map((name) => /^Position (\d+), (.+) target$/.exec(name));
  if (spots.every(Boolean)) return spots.map((spot) => `position ${spot![1]}'s ${spot![2]} target`).join(' and ');
  const words = names.map((name) => name.replace(/ target$/, '').toLowerCase());
  return `the ${words.length > 2 ? `${words.slice(0, -1).join(', ')} and ${words[words.length - 1]}` : words.join(' and ')} target${words.length > 1 ? 's' : ''}`;
}

// the oval round some hits, holding every one of them, along the way they spread (the trend ovals of hitGroups.ts reach back to the aim
// point and take in hits near it, so they do not show which hits were dragged)
export function ovalRound(hits: Tap[]): AimGroup {
  const middle = { x: hits.reduce((sum, tap) => sum + tap.x, 0) / hits.length, y: hits.reduce((sum, tap) => sum + tap.y, 0) / hits.length };
  const away = hits.map((tap) => ({ x: tap.x - middle.x, y: tap.y - middle.y }));
  const sum = (value: (tap: Tap) => number) => away.reduce((total, tap) => total + value(tap), 0);
  const tilt = 0.5 * Math.atan2(2 * sum((tap) => tap.x * tap.y), sum((tap) => tap.x ** 2) - sum((tap) => tap.y ** 2));
  const turned = away.map((tap) => ({ x: tap.x * Math.cos(tilt) + tap.y * Math.sin(tilt), y: tap.y * Math.cos(tilt) - tap.x * Math.sin(tilt) }));
  // just large enough round the box the hits fill, then grown by the room a hit's own dot takes
  const wide = Math.max(1, ...turned.map((tap) => Math.abs(tap.x))); const tall = Math.max(1, ...turned.map((tap) => Math.abs(tap.y)));
  const grow = Math.max(1, ...turned.map((tap) => Math.hypot(tap.x / wide, tap.y / tall)));
  return { hits, aim: bodyAim, offset: Math.hypot(middle.x - bodyAim.x, middle.y - bodyAim.y), direction: middle.x < bodyAim.x ? 'left' : 'right', onAim: false, center: middle, along: wide * grow + 1.6, across: tall * grow + 1.6, degrees: (tilt * 180) / Math.PI };
}

// what a session's hits show: the readings for the Results page and Your progress; whether every one was an A; the names for Hit patterns'
// Trend row, with the hits in each; and the ovals round the dragged hits for the pictures
export type HitsRead = { readings: TransitionReading[]; total: number; aHits: number; allA: boolean; trends: Array<{ name: string; hits: number }>; ovals: AimGroup[] };

// p. 98 and p. 160 (dragged off), p. 98 and p. 161 (dragged on)
const DRAG_LINES = [
  'Shot dragged: moving your eyes off a target before you are done shooting it drags the hits off it, most often on targets you see as easy. Keep your eyes on the target until you are done shooting it.',
  'Broke shot early: pressing before the gun gets to the aim point drags the hit onto the target. See your sights show up on the target you are moving to before you fire.',
];

// p. 163: "If the hits are widely scattered on a target with no real pattern, select a more precise aiming scheme."
export const underConfirmed = 'Under-confirmed: select a more precise aiming scheme for that target.';

// What the dragged hits of some sessions say: toward the next target, dragged off; back toward the one before, dragged on; a session saved
// without its target order tells neither. Their rows, their names for Hit patterns' Trend row, and the ovals round them
export function dragsRead(dragged: DragHit[], sessions: TargetHits[][], own: OwnLines): Pick<HitsRead, 'readings' | 'trends' | 'ovals'> {
  const off = dragged.filter((hit) => hit.target.order && (hit.out > 0) === (hit.target.order === 'Left to right'));
  const on = dragged.filter((hit) => hit.target.order && !off.includes(hit));
  const pulled = dragged.filter((hit) => !hit.target.order);
  const names = (hits: DragHit[]) => [...new Set(sessions.flat().flatMap((target) => (hits.some((hit) => hit.target.name === target.name) ? [target.name ?? ''] : [])))];
  const lines = own.dragged ?? DRAG_LINES;
  return {
    readings: [
      ...(off.length ? [{ id: 'dragged-off', title: `Dragged off ${targetsNamed(names(off))}`, count: off.length, unit: 'hits' as const, lines: lines.slice(0, 1) }] : []),
      ...(on.length ? [{ id: 'dragged-on', title: `Dragged onto ${targetsNamed(names(on))}`, count: on.length, unit: 'hits' as const, lines: lines.slice(1) }] : []),
      ...(pulled.length ? [{ id: 'dragged', title: 'Hits pulled to the side', count: pulled.length, unit: 'hits' as const, lines }] : []),
    ],
    trends: [
      ...(off.length ? [{ name: 'Dragged off', hits: off.length }] : []),
      ...(on.length ? [{ name: 'Dragged on', hits: on.length }] : []),
      ...(pulled.length ? [{ name: 'Pulled to the side', hits: pulled.length }] : []),
    ],
    ovals: [dragged.filter((hit) => hit.out < 0), dragged.filter((hit) => hit.out > 0)].filter((side) => side.length).map((side) => ovalRound(side.map((hit) => hit.tap))),
  };
}

// sessions: each session's hits, target by target (all its reps together); own: the drill's own lines (OwnLines). Each session is read for
// drags on its own and the hits added up, as Hit patterns reads the runs before one by one, so the two cards agree.
// together: the hits of a session read all together for scatter, the ones the page's one target shows, and nothing read target by target
// (Special Challenges, p. 225's "erratic results"; user, 2026-12-23, on a two-rep session whose picture said "Low left, High right" over
// "Hits scattered with no pattern: 1 target", that target having 4 hits: "Does the feedback that the app is providing makes sense to you?")
export function readTransitionHits(sessions: TargetHits[][], own: OwnLines = {}, together = false): HitsRead {
  const all = sessions.flatMap((targets) => targets.flatMap((target) => target.taps));
  const total = all.length;
  const aHits = total - offA(all);
  if (!total) return { readings: [], total, aHits, allA: false, trends: [], ovals: [] };
  const dragged = own.dragged === null ? [] : sessions.flatMap((targets) => readDrag(targets, targets.every((target) => target.beside === 'both')));
  // a drill that reads clusters: a target's hits to one side, or high or low, are one reading (clustered), not an overswing
  const clusters = Boolean(own.clustered);
  // high or low hits (p. 162): above or below the A zone and clear of where the other hits land up and down, as a drag is clear of them side
  // to side, and at least 2 of them and 1 in 10 of all hits, as for a drag; widely scattered hits that happen to land above or below are the scatter, not a missed vertical change
  // (simulations, 2026-12-24: one such hit named it, beside "scattered" on most loose sessions)
  const verticalHits = (() => {
    const off = all.filter(offVertical); const on = all.filter((tap) => !off.includes(tap));
    if (on.length < 3) return [];
    const middle = on.reduce((sum, tap) => sum + tap.y, 0) / on.length;
    const spread = Math.max(1, Math.sqrt(on.reduce((sum, tap) => sum + (tap.y - middle) ** 2, 0) / (on.length - 1)));
    const clear = off.filter((tap) => Math.abs(tap.y - middle) > DRAG_CLEAR * spread);
    return clear.length >= Math.max(DRAG_MIN, Math.ceil(DRAG_SHARE * all.length)) ? clear : [];
  })();
  const taps = new Set([...dragged.map((hit) => hit.tap), ...(own.vertical === null || clusters || together ? [] : verticalHits)]);
  // hits a drag explains are not also called scattered
  const others = (list: Tap[]) => list.filter((tap) => !taps.has(tap));
  let overswing = 0; let clustered = 0; let scattered = 0;
  if (!together) sessions.flat().map((target) => target.taps).forEach((list) => {
    if (list.length < 3) return;
    // read on the hits a drag does not explain, so dragged shots are not also called an overswing (simulations, 2026-12-24)
    const own = others(list).length >= 3 ? others(list) : list;
    const toSide = leansToSide(own);
    const high = own.filter((tap) => tap.y < bodyAim.y).length;
    const upDown = Math.max(high, own.length - high) / own.length >= SIDE_TREND
      && Math.abs(own.reduce((sum, tap) => sum + tap.y - bodyAim.y, 0) / own.length) >= UP_DOWN_CM && leansUpOrDown(own);
    if (clusters && (toSide || upDown)) clustered += 1;
    else if (!clusters && toSide) overswing += 1;
    else if (others(list).length >= 3 && isScattered(others(list))) scattered += 1;
  });
  const erratic = !together ? [] : sessions.map((targets) => others(targets.flatMap((target) => target.taps))).filter((list) => list.length >= ERRATIC_MIN && isScattered(list) && !mostlyOneSide(list));
  const vertical = verticalHits.length;
  // each reading in the drill's own words where it has them (user, 2026-12-16: "make sure the coaching being given is applicable to the
  // skill being trained"), the general transition lines where it does not, and left out where the drill says it does not fit
  const reading = (id: HitReadingId, title: string, count: number, unit: 'hits' | 'targets', general: string[]): TransitionReading[] =>
    !count || own[id] === null ? [] : [{ id, title, count, unit, lines: own[id] ?? general }];
  const drags = dragsRead(dragged, sessions, own);
  const readings: TransitionReading[] = [
    ...drags.readings,
    // p. 99 and p. 163: overswinging, "the hits will all trend on one side of the target"
    ...reading('overswing', 'Hits trending to one side', overswing, 'targets', [
      'Overswing: relax your shoulders. A telltale sign is feeling very tense as you move the gun; your shoulders should be no more raised or tense than when you stand normally.',
    ]),
    // p. 222 (Rhythm Drill): hits clustered off the middle of a target, read only for a drill whose own words name it
    ...reading('clustered', 'Hits clustered off the middle', clustered, 'targets', []),
    // p. 162: vertical changes in an array
    ...reading('vertical', 'High or low hits', clusters || together ? 0 : vertical, 'hits', [
      'Missed the vertical change: moving the gun straight left or right after a target can give high or low hits. Look at the exact spot you want to hit on the next target; the sights go where you look.',
    ]),
    ...reading('under-confirmed', 'Hits scattered with no pattern', scattered, 'targets', [underConfirmed]),
  ].sort((a, b) => b.count - a.count);
  // hits read together: how many of the session's (other) hits are outside the A zone, or how many of several sessions read so
  if (erratic.length && own['under-confirmed'] !== null) readings.push({
    id: 'under-confirmed', title: `${sessions.length === 1 && dragged.length ? 'Other hits' : 'Hits'} scattered with no pattern`, count: offA(erratic.flat()), unit: 'hits', lines: own['under-confirmed'] ?? [],
    note: sessions.length === 1 ? `${offA(erratic[0]!)} of ${erratic[0]!.length} outside A` : `${erratic.length} of ${sessions.length} sessions`,
  });
  return {
    readings, total, aHits, allA: aHits === total,
    trends: [...drags.trends, ...(erratic.length ? [{ name: 'No pattern', hits: offA(erratic.flat()) }] : [])],
    ovals: drags.ovals,
  };
}
// what a reading counts, as its rows say it: "4 hits", "1 target", or its own note
export const readingCount = (reading: TransitionReading) => reading.note ?? `${reading.count} ${reading.count === 1 ? reading.unit.slice(0, -1) : reading.unit}`;
// the lines to try first: the leading reading's, with both fixes when shots were dragged on and off
export const leadingLines = (readings: TransitionReading[]) => [...new Set(readings.filter((item, index) => !index || (item.id.startsWith('dragged') && readings[0]!.id.startsWith('dragged'))).flatMap((item) => item.lines))];

// The hits were read, not all of them were A's, and no reading speaks: said in one line, so What to work on is never silent about them (user,
// 2026-12-24, on a rep with 5 of 14 hits outside the A zone and no word about it), in the user's words (2026-12-24, on 7 of 29: 'let's change the
// wording to something like "...but do not indicate a common trend."'). leans: the hits do go one way (readFromAim, goOneWay; low left, say), as the picture
// may draw. That is a trend, so there the line ends on the drill's mistakes, which they do not show
export function quietHits({ total, aHits }: HitsRead, leans: boolean) {
  const off = total - aHits;
  const end = `not indicate a common ${leans ? 'mistake on this drill' : 'trend'}.`;
  // none to count: every hit an A with a popper left standing (readMovementHits)
  return off ? `${off} of your ${total} hits ${off === 1 ? 'was' : 'were'} outside the A\u00A0zone, but ${off === 1 ? 'does' : 'do'} ${end}` : `Your hits do ${end}`;
}

// every hit an A: p. 99 and p. 163, "Do not over aim or over confirm on close-ranged, open targets ... 'Could I have been shooting sooner?'"
export const allAReading = ['Every hit was an A. Do not over-aim or over-confirm on close, open targets: shoot as soon as you see the gun is on target, and ask yourself, "Could I have been shooting sooner?"'];
