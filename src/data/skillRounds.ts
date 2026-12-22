// Rounds in a range plan (user, 2026-12-22; "Yes" to the split below). A Skill has no fixed round count: "you would continue the reps
// until you make some progress or figure some things out". So fixed courses take their rounds first, and the Skills get the rest:
//   Skills that find something out take a small, set amount (the user: the Measurement Drill identifies how to return the gun, Doubles
//   practices it). Practical Shooting Training: Confirmation Drill, p. 126, "For example: Engage target 1 using confirmation 1 for 10
//   repetitions ...", at each of three levels; Measurement Drill, p. 216, "does not have any objective to build or correct technique";
//   Sight Tracking, p. 131, "Test the cause and affect relationships related to your grip". Ours: 20 (5 pairs for each part) and 10.
//   Every other live-fire Skill is practice: they share what is left, each session getting the same number of whole reps (ours).
// Six reps (ours, 2026-12-15) is the least a practice session needs; under that the Skills are less useful, not impossible, so the app
// only says so (user, 2026-12-22: "Technically a shooter could practice the skills with 50 rounds"; "Soften the warnings please"). With no round limit a
// Skill shows no count.
import type { Drill, RangePlanItem } from '../types';
import { rangeNeeds } from './rangeNeeds';

const setRounds: Record<string, number> = { 'skill-confirmation': 30, 'skill-measurement-drill': 20, 'skill-sight-tracking': 10 };
const LEAST_REPS = 6;
// Under this many rounds the app suggests no live-fire Skills (user, 2026-12-22: "if I only have 50 rounds to train with ... It would make
// more sense to just run an assessment COF or a couple drills/standards"). 100 is ours.
export const SKILLS_FROM = 100;
export const enoughForSkills = (limit?: number) => limit === undefined || limit >= SKILLS_FROM;

const isSkill = (drill: Drill) => drill.collection === 'Skill Builder';
const isPractice = (drill: Drill) => isSkill(drill) && drill.category !== 'Dry Fire' && setRounds[drill.id] === undefined;

// one rep's rounds: the Skill's own, else its loadout's (a rep of each part), else 2 per target it needs (at least 2)
function repRounds(drill: Drill) {
  const loadout = (drill.loadout ?? []).reduce((sum, group) => sum + (group.perRep ?? group.magazines.reduce((count, magazine) => count + (typeof magazine.rounds === 'number' ? magazine.rounds : 0), 0)), 0);
  return drill.rounds || loadout || Math.max(2, 2 * (rangeNeeds[drill.id]?.targets ?? 1));
}

// each: one run's or session's rounds, entry by entry (undefined: a Skill with no limit to share, or a removed entry); upTo: the count
// is a share to stop at; atLeast: a practice Skill's least, when the plan is over; least: what the plan needs at the least; over: that is more than you have
export function planRounds(items: RangePlanItem[], drillMap: Map<string, Drill>, limit?: number) {
  const rows = items.map((item) => ({ drill: drillMap.get(item.drillId), count: item.iterations }));
  const known = (drill: Drill) => (!isSkill(drill) ? drill.rounds : drill.category === 'Dry Fire' ? 0 : setRounds[drill.id] ?? 0);
  const total = (of: (drill: Drill) => number) => rows.reduce((sum, { drill, count }) => sum + (drill ? of(drill) * count : 0), 0);
  const fixed = total((drill) => (isSkill(drill) ? 0 : drill.rounds));
  const least = total((drill) => (isPractice(drill) ? repRounds(drill) * LEAST_REPS : known(drill)));
  const over = limit !== undefined && least > limit;
  // the fixed courses alone need more than you have: a real shortage, not a matter of how useful the Skills are
  const fixedOver = limit !== undefined && fixed > limit;
  const practice = total((drill) => (isPractice(drill) ? repRounds(drill) : 0));
  const reps = limit === undefined || over || !practice ? LEAST_REPS : Math.floor((limit - total(known)) / practice);
  const each = rows.map(({ drill }) => {
    if (!drill || (limit === undefined && isSkill(drill) && drill.category !== 'Dry Fire')) return undefined;
    return isPractice(drill) ? { rounds: repRounds(drill) * reps, upTo: !over, atLeast: over } : { rounds: known(drill), upTo: false, atLeast: false };
  });
  return { each, fixed, least, over, fixedOver, upTo: practice > 0 && !over, atLeast: practice > 0 && over, total: total((drill) => (isPractice(drill) ? repRounds(drill) * reps : known(drill))), liveSkills: rows.some(({ drill }) => drill && isSkill(drill) && drill.category !== 'Dry Fire') };
}
