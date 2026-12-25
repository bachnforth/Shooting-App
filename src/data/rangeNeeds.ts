// What each entry needs at the range (user, 2026-12-05), for the range-plan setup questions: targets (cardboard or printed), steel
// (poppers and plates), no-shoots, the farthest distance in yards (from the back of the shooting area or firing line to the farthest
// target, rounded up to a whole yard; metres converted), whether it starts holstered (a draw), whether you move between positions or
// shoot on the move, whether it needs walls, barricades, barrels or ports (and how many extra targets can stand in for them: user,
// 2026-12-25; never on a classifier, set up strictly as drawn, rule 1.2.2.2, nor for the T.REX carbine's barricade, which the rifle rests
// on), and the firearm. Read from each entry's own source; holster
// is left out where the source gives no start position. Entries without a line here (the Skills not yet checked against the book)
// are never hidden. See QC_TRACKER.md (2026-12-05) for how each was read.
import { Drill, RangeNeeds, RangeSetup } from '../types';

export const rangeNeeds: Record<string, RangeNeeds> = {
  // Classifiers: targets from each brief's TARGETS line or written stage briefing; no-shoots, distances and walls from the briefs'
  // build diagrams as drawn in the approved setup drawings (tools/setup-graphics); all start holstered except 13-05 and 22-04 (gun on a table).
  // Every brief also gives a PCC (pistol-caliber carbine) start without a holster (22-04: "Firearm" on the table), so a rifle or PCC fits them all.
  'uspsa-classifier-03-03': { targets: 4, steel: 3, noShoots: 2, yards: 16, holster: true, movement: true, barriers: true, firearm: 'Pistol or rifle' }, // 03-03 Take 'em Down, 48 ft
  'uspsa-classifier-03-05': { targets: 2, steel: 6, yards: 12, holster: true, movement: false, barriers: false, firearm: 'Pistol or rifle' }, // 03-05 Paper Poppers, 36 ft
  'uspsa-classifier-03-07': { targets: 4, yards: 11, holster: true, movement: false, barriers: false, firearm: 'Pistol or rifle' }, // 03-07 Riverdale Standards, 33 ft
  'uspsa-classifier-03-08': { targets: 7, noShoots: 4, yards: 11, holster: true, movement: false, barriers: false, firearm: 'Pistol or rifle' }, // 03-08 Madness, 33 ft
  'uspsa-classifier-03-09': { targets: 4, noShoots: 1, yards: 12, holster: true, movement: true, barriers: true, firearm: 'Pistol or rifle' }, // 03-09 On the Move, 34 ft
  'uspsa-classifier-03-18': { targets: 3, yards: 15, holster: true, movement: false, barriers: false, firearm: 'Pistol or rifle' }, // 03-18 High Standards, 45 ft
  'uspsa-classifier-06-03': { targets: 4, yards: 5, holster: true, movement: false, barriers: false, firearm: 'Pistol or rifle' }, // 06-03 Can You Count, 13 ft
  'uspsa-classifier-06-04': { targets: 3, steel: 2, noShoots: 6, yards: 12, holster: true, movement: false, barriers: false, firearm: 'Pistol or rifle' }, // 06-04 Fluffy's Revenge 1, 36 ft
  'uspsa-classifier-06-05': { targets: 3, steel: 2, noShoots: 2, yards: 12, holster: true, movement: false, barriers: false, firearm: 'Pistol or rifle' }, // 06-05 Fluffy's Revenge 2, 36 ft
  'uspsa-classifier-06-10': { targets: 0, steel: 6, yards: 13, holster: true, movement: false, barriers: true, firearm: 'Pistol or rifle' }, // 06-10 Steely Speed VII, 39 ft
  'uspsa-classifier-08-02': { targets: 4, yards: 11, holster: true, movement: false, barriers: false, firearm: 'Pistol or rifle' }, // 08-02 Steeler Standards, 33 ft
  'uspsa-classifier-08-03': { targets: 2, steel: 2, yards: 13, holster: true, movement: false, barriers: false, firearm: 'Pistol or rifle' }, // 08-03 Six, 39 ft
  'uspsa-classifier-09-10': { targets: 6, noShoots: 2, yards: 5, holster: true, movement: true, barriers: true, firearm: 'Pistol or rifle' }, // 09-10 Life's Little Problems, 15 ft
  'uspsa-classifier-13-02': { targets: 4, yards: 13, holster: true, movement: false, barriers: false, firearm: 'Pistol or rifle' }, // 13-02 Down The Middle, 39 ft
  'uspsa-classifier-13-04': { targets: 3, noShoots: 2, yards: 10, holster: true, movement: false, barriers: false, firearm: 'Pistol or rifle' }, // 13-04 The Roscoe Rattle, 30 ft
  'uspsa-classifier-13-05': { targets: 4, noShoots: 1, yards: 8, holster: false, movement: false, barriers: false, firearm: 'Pistol or rifle' }, // 13-05 Tick-Tock, 24 ft
  'uspsa-classifier-13-06': { targets: 5, yards: 12, holster: true, movement: false, barriers: false, firearm: 'Pistol or rifle' }, // 13-06 Too Close For Comfort, 35 ft
  'uspsa-classifier-18-03': { targets: 6, yards: 10, holster: true, movement: true, barriers: false, firearm: 'Pistol or rifle' }, // 18-03 We Play Games, 30 ft
  'uspsa-classifier-18-05': { targets: 6, steel: 4, noShoots: 2, yards: 15, holster: true, movement: false, barriers: false, firearm: 'Pistol or rifle' }, // 18-05 No Need To Believe In Either Side, 43 ft
  'uspsa-classifier-18-07': { targets: 3, steel: 2, noShoots: 1, yards: 13, holster: true, movement: false, barriers: false, firearm: 'Pistol or rifle' }, // 18-07 Someone Is Always Willing To Pay, 39 ft
  'uspsa-classifier-18-08': { targets: 8, noShoots: 2, yards: 13, holster: true, movement: true, barriers: false, firearm: 'Pistol or rifle' }, // 18-08 The Condor, 39 ft
  'uspsa-classifier-18-09': { targets: 6, yards: 14, holster: true, movement: true, barriers: true, firearm: 'Pistol or rifle' }, // 18-09 I Miss That Kind of Clarity, 40 ft
  'uspsa-classifier-19-01': { targets: 6, noShoots: 2, yards: 13, holster: true, movement: true, barriers: true, firearm: 'Pistol or rifle' }, // 19-01 HI Jinx, 37 ft
  'uspsa-classifier-19-02': { targets: 4, steel: 4, noShoots: 2, yards: 16, holster: true, movement: true, barriers: true, firearm: 'Pistol or rifle' }, // 19-02 HI Way Robbery, 46 ft
  'uspsa-classifier-19-04': { targets: 7, noShoots: 2, yards: 12, holster: true, movement: true, barriers: true, firearm: 'Pistol or rifle' }, // 19-04 HI Cost of Living, 34 ft
  'uspsa-classifier-20-01': { targets: 5, steel: 2, noShoots: 1, yards: 12, holster: true, movement: true, barriers: true, firearm: 'Pistol or rifle' }, // 20-01 Wish You Were Here, 34 ft
  'uspsa-classifier-20-02': { targets: 6, noShoots: 3, yards: 6, holster: true, movement: true, barriers: true, firearm: 'Pistol or rifle' }, // 20-02 Deja Vu, 16 ft
  'uspsa-classifier-20-03': { targets: 4, steel: 4, noShoots: 2, yards: 10, holster: true, movement: true, barriers: true, firearm: 'Pistol or rifle' }, // 20-03 Deja Vu All Over Again, 30 ft
  'uspsa-classifier-21-01': { targets: 12, noShoots: 4, yards: 8, holster: true, movement: true, barriers: true, firearm: 'Pistol or rifle' }, // 21-01 8 x 3 Trigger Freeze, 24 ft
  'uspsa-classifier-22-01': { targets: 9, noShoots: 3, yards: 13, holster: true, movement: true, barriers: true, firearm: 'Pistol or rifle' }, // 22-01 Righty Tighty, 37 ft
  'uspsa-classifier-22-02': { targets: 9, noShoots: 3, yards: 13, holster: true, movement: true, barriers: true, firearm: 'Pistol or rifle' }, // 22-02 Lefty Loosey, 37 ft
  'uspsa-classifier-22-04': { targets: 4, noShoots: 1, yards: 9, holster: false, movement: false, barriers: false, firearm: 'Pistol or rifle' }, // 22-04 Calm Before the Storm, 26.5 ft
  'uspsa-classifier-22-06': { targets: 3, steel: 1, noShoots: 1, yards: 11, holster: true, movement: false, barriers: false, firearm: 'Pistol or rifle' }, // 22-06 Blues Don't Care, 33 ft
  'uspsa-classifier-22-07': { targets: 7, noShoots: 2, yards: 8, holster: true, movement: true, barriers: true, firearm: 'Pistol or rifle' }, // 22-07 Cross Road Blues, 24 ft
  'uspsa-classifier-23-01': { targets: 6, noShoots: 4, yards: 8, holster: true, movement: true, barriers: true, firearm: 'Pistol or rifle' }, // 23-01 THS Short Course, 23 ft
  'uspsa-classifier-23-02': { targets: 6, noShoots: 1, yards: 10, holster: true, movement: true, barriers: true, firearm: 'Pistol or rifle' }, // 23-02 This Could Be the Greatest Night of Our Lives, 30 ft
  'uspsa-classifier-24-01': { targets: 4, noShoots: 2, yards: 5, holster: true, movement: false, barriers: false, firearm: 'Pistol or rifle' }, // 24-01 Can You Strong and Weak Hand, 13 ft
  'uspsa-classifier-24-02': { targets: 9, noShoots: 3, yards: 13, holster: true, movement: true, barriers: true, firearm: 'Pistol or rifle' }, // 24-02 This Is More Better Now, 37 ft
  'uspsa-classifier-24-04': { targets: 3, yards: 8, holster: true, movement: false, barriers: false, firearm: 'Pistol or rifle' }, // 24-04 The Thrill of the Bill Drill, 24 ft
  'uspsa-classifier-24-06': { targets: 9, noShoots: 2, yards: 10, holster: true, movement: true, barriers: true, firearm: 'Pistol or rifle' }, // 24-06 Surely You Can't Be Serious, 29 ft
  'uspsa-classifier-24-08': { targets: 12, noShoots: 2, yards: 16, holster: true, movement: true, barriers: true, firearm: 'Pistol or rifle' }, // 24-08 And Now for Something Completely Different, 48 ft
  'uspsa-classifier-24-09': { targets: 6, yards: 10, holster: true, movement: true, barriers: true, firearm: 'Pistol or rifle' }, // 24-09 Tres Cajas, 29 ft
  'uspsa-classifier-25-01': { targets: 9, steel: 1, yards: 23, holster: true, movement: true, barriers: true, firearm: 'Pistol or rifle' }, // 25-01 Return to Monke, 68 ft
  'uspsa-classifier-25-02': { targets: 5, yards: 14, holster: true, movement: true, barriers: true, firearm: 'Pistol or rifle' }, // 25-02 Look at Me I Am the Captain Now, 42 ft
  'uspsa-classifier-25-03': { targets: 5, yards: 10, holster: true, movement: true, barriers: true, firearm: 'Pistol or rifle' }, // 25-03 Let Him Cook, 28 ft
  'uspsa-classifier-25-04': { targets: 5, yards: 11, holster: true, movement: true, barriers: true, firearm: 'Pistol or rifle' }, // 25-04 We Did Our Homework, 32 ft
  'uspsa-classifier-25-05': { targets: 6, steel: 4, yards: 17, holster: true, movement: true, barriers: true, firearm: 'Pistol or rifle' }, // 25-05 It's All Porta the Plan, 51 ft
  'uspsa-classifier-25-06': { targets: 7, noShoots: 1, yards: 17, holster: true, movement: true, barriers: true, firearm: 'Pistol or rifle' }, // 25-06 They All Count, 49 ft
  'uspsa-classifier-25-07': { targets: 7, noShoots: 1, yards: 8, holster: true, movement: true, barriers: true, firearm: 'Pistol or rifle' }, // 25-07 Absolute Cinema, 23.8 ft
  'uspsa-classifier-25-08': { targets: 5, noShoots: 1, yards: 12, holster: true, movement: true, barriers: true, firearm: 'Pistol or rifle' }, // 25-08 We Lost Hero or Zero, 34 ft
  'uspsa-classifier-25-09': { targets: 4, yards: 13, holster: true, movement: false, barriers: false, firearm: 'Pistol or rifle' }, // 25-09 Descent Into Madness, 39 ft
  'uspsa-classifier-99-08': { targets: 6, yards: 11, holster: true, movement: false, barriers: false, firearm: 'Pistol or rifle' }, // 99-08 Melody Line, 33 ft
  'uspsa-classifier-99-10': { targets: 6, yards: 13, holster: true, movement: true, barriers: false, firearm: 'Pistol or rifle' }, // 99-10 Times Two, 39 ft
  'uspsa-classifier-99-11': { targets: 3, yards: 11, holster: true, movement: false, barriers: false, firearm: 'Pistol or rifle' }, // 99-11 El Presidente, 33 ft
  'uspsa-classifier-99-12': { targets: 6, noShoots: 5, yards: 15, holster: true, movement: false, barriers: true, firearm: 'Pistol or rifle' }, // 99-12 Take Your Choice, 43 ft
  'uspsa-classifier-99-13': { targets: 3, noShoots: 2, yards: 11, holster: true, movement: false, barriers: false, firearm: 'Pistol or rifle' }, // 99-13 Quicky II, 33 ft
  'uspsa-classifier-99-19': { targets: 4, yards: 11, holster: true, movement: false, barriers: true, firearm: 'Pistol or rifle' }, // 99-19 Payne's Pain, 33 ft
  'uspsa-classifier-99-28': { targets: 3, steel: 6, noShoots: 3, yards: 15, holster: true, movement: false, barriers: false, firearm: 'Pistol or rifle' }, // 99-28 Hillbillton Drill, 44 ft
  'uspsa-classifier-99-42': { targets: 4, steel: 4, yards: 15, holster: true, movement: false, barriers: true, firearm: 'Pistol or rifle' }, // 99-42 Fast'n Furious, 43 ft
  'uspsa-classifier-99-46': { targets: 3, yards: 11, holster: true, movement: false, barriers: false, firearm: 'Pistol or rifle' }, // 99-46 Close Quarter Standards, 33 ft
  'uspsa-classifier-99-53': { targets: 3, steel: 6, yards: 13, holster: true, movement: false, barriers: true, firearm: 'Pistol or rifle' }, // 99-53 Triple Play, 37 ft
  'uspsa-classifier-99-57': { targets: 4, steel: 4, yards: 20, holster: true, movement: true, barriers: false, firearm: 'Pistol or rifle' }, // 99-57 Bookout's Boogie, 60 ft
  'uspsa-classifier-99-62': { targets: 1, steel: 4, yards: 13, holster: true, movement: false, barriers: false, firearm: 'Pistol or rifle' }, // 99-62 Bang and Clang, 39 ft
  // Drills, standards, assessments and the book drills: from each entry's source file
  'imported-ap-standards': { targets: 2, yards: 25, holster: true, movement: true, barriers: false, firearm: 'Pistol' }, // WSB: 2 USPSA targets, 10 and 25 yd lines, holstered, body shots while moving 25 to 10 yd
  'imported-baer-standard': { targets: 1, yards: 8, holster: true, movement: false, barriers: false, firearm: 'Pistol or rifle' }, // target sheet: 3, 5 or 7 m (pistol), 5, 7 or 10 m (rifle); pistol in holster; yards = 7 m rounded up
  'imported-gateway-standards': { targets: 2, yards: 25, holster: true, movement: true, barriers: false, firearm: 'Pistol' }, // web page: 2 USPSA targets, 7, 10 and 25 yd lines, holstered, String 3 moves 25 to 10 yd and shoots on the move
  'imported-spectrain-billy': { targets: 1, yards: 25, holster: true, movement: false, barriers: false, firearm: 'Pistol' }, // web page: one USPSA target, 6 rounds from the draw at 7, 15 and 25 yd
  'imported-msp-black-belt': { targets: 1, yards: 25, holster: true, movement: false, barriers: false, firearm: 'Pistol' }, // web page: one USPSA target with a 3x5 card in the head box, 3, 7 and 25 yd, from concealment
  'imported-xa-bill-drill-run-down': { targets: 1, yards: 25, holster: true, movement: true, barriers: false, firearm: 'Pistol' }, // sheet: one IPSC target, holstered at 25 yd, moving to 10 and 5 yd in one string
  'imported-velox-pistol-standards': { targets: 1, yards: 25, holster: true, movement: false, barriers: false, firearm: 'Pistol' }, // user's screenshot: one target at 25, 20 to 10 and 10 yd, holstered; moving forward on String 2 is allowed, not required
  'imported-pstg-k-standards': { targets: 3, yards: 15, holster: true, movement: true, barriers: false, firearm: 'Pistol' }, // user: the book's 3 targets 1 yd apart, 15 and 7 yd, draw from hands at sides, run 15 to 7 yd
  'imported-wilson-5x5': { targets: 1, yards: 10, holster: true, movement: false, barriers: false, firearm: 'Pistol' }, // sheet: one IDPA silhouette at 10 yd, hands at sides, draw
  'imported-aht-man-card': { targets: 1, yards: 25, holster: true, movement: false, barriers: false, firearm: 'Rifle and pistol' }, // card: one C-zone target at 25 yd (or the scaled 25 Yard C Zone target at 5 yd), string 2 from the holster, pistol and rifle
  'imported-manzano-cold-standards': { targets: 1, yards: 25, movement: false, barriers: false, firearm: 'Pistol or rifle' }, // sheet: 5, 10 and 25 yd, handgun or rifle rows; no start position or target given (one target assumed)
  'imported-ibx-cold-start': { targets: 1, yards: 5, movement: false, barriers: false, firearm: 'Pistol' }, // target sheet: from the 5-yard line; no start position given
  'imported-ibx-standard': { targets: 3, yards: 15, movement: true, barriers: true, standIns: 2, firearm: 'Pistol' }, // PDF: 3 USPSA targets, 4 barrels as two barricades, T2 15 yd from the start line; moving; no start position given
  'imported-j3-standard': { targets: 1, yards: 15, holster: true, movement: true, barriers: false, firearm: 'Pistol' }, // page: one USPSA target with a 3x5 card, 3 to 15 yd, from concealment, stage 2 moving backward
  'imported-manzano-7714': { targets: 3, yards: 7, holster: true, movement: false, barriers: false, firearm: 'Pistol' }, // sheets: two A-zone targets and one head-zone sheet (counted as 3), 7 yd, from the holster
  'imported-mongolian': { targets: 1, yards: 10, holster: true, movement: false, barriers: false, firearm: 'Pistol' }, // target sheet: one circle, 10 yd, from the draw
  'imported-norstar-tier-one': { targets: 1, yards: 28, holster: true, movement: false, barriers: false, firearm: 'Pistol' }, // sheet: A6 head and A4 body on one target, 3 to 25 m, in holster; yards = 25 m rounded up
  'imported-candle-challenge': { targets: 1, yards: 28, holster: true, movement: true, barriers: false, firearm: 'Pistol' }, // image: one target (A6, A4, A5), 3 to 25 m, from holster, string 7 moves 15 m to 5 m and back; yards = 25 m rounded up
  'imported-p1t-cold': { targets: 1, yards: 7, movement: true, barriers: false, firearm: 'Pistol' }, // target sheet: start at 7 yd, move forward to 3 yd; no start position given
  'imported-p1t-cold-v2': { targets: 1, yards: 3, movement: true, barriers: false, firearm: 'Pistol' }, // target sheet: start at 3 yd, hands at high thoracic, moves backward then forward; how far back is not given
  'imported-p1t-elite': { targets: 1, yards: 15, holster: true, movement: true, barriers: false, firearm: 'Pistol' }, // Word file: one target with a 4x4 head zone, 3 to 15 yd, concealment, stage 4 walks backward
  'imported-raven-wing': { targets: 3, yards: 25, holster: true, movement: false, barriers: false, firearm: 'Pistol' }, // Word file: Treachery targets at 7, 15 and 25 yd, from the draw, standing still
  'imported-t1c-cold-start': { targets: 1, yards: 10, holster: true, movement: true, barriers: false, firearm: 'Pistol' }, // target sheet: 10 yd to 3 yd while moving, draw from concealment
  'imported-three-sevens': { targets: 1, yards: 7, holster: true, movement: false, barriers: false, firearm: 'Pistol' }, // target sheet: 7 yd, drawing from concealment
  'imported-triple-ten': { targets: 1, yards: 7, holster: true, movement: false, barriers: false, firearm: 'Pistol' }, // target sheet: 7 yd, draw, three circles on one sheet
  // Practical Shooting Training standard drills (pp. 79-80, 141-142): the Standard Practice Setup's three USPSA targets (one for the
  // one-target drills), a cone at 3 to 25 yd (15 yd where 25 is n/a); one run at any printed distance is complete, so yards = the closest (3);
  // the draw/reload goal times imply a holstered start
  'pst-one-per-target': { targets: 3, yards: 3, holster: true, movement: false, barriers: false, firearm: 'Pistol' },
  'pst-pairs-one-target': { targets: 1, yards: 3, holster: true, movement: false, barriers: false, firearm: 'Pistol' },
  'pst-four-aces': { targets: 1, yards: 3, holster: true, movement: false, barriers: false, firearm: 'Pistol' },
  'pst-bill-drill': { targets: 1, yards: 3, holster: true, movement: false, barriers: false, firearm: 'Pistol' },
  'pst-bill-reload-bill': { targets: 1, yards: 3, holster: true, movement: false, barriers: false, firearm: 'Pistol' },
  'pst-blake-drill': { targets: 3, yards: 3, holster: true, movement: false, barriers: false, firearm: 'Pistol' },
  'pst-el-prez': { targets: 3, yards: 3, holster: true, movement: false, barriers: false, firearm: 'Pistol' },
  'pst-criss-cross': { targets: 3, yards: 3, holster: true, movement: false, barriers: false, firearm: 'Pistol' },
  'pst-strong-hand-only': { targets: 3, yards: 3, holster: true, movement: false, barriers: false, firearm: 'Pistol' },
  'pst-weak-hand-only': { targets: 3, yards: 3, holster: true, movement: false, barriers: false, firearm: 'Pistol' },
  'imported-xa-cqb': { targets: 2, yards: 44, holster: true, movement: true, barriers: false, firearm: 'Rifle and pistol' }, // PDF: 2 IPSC targets, lines at 7, 10, 20 and 40 m, moving 40 to 20 to 10 m, rifle to pistol transitions; yards = 40 m rounded up
  'imported-trex-50-pistol': { targets: 3, yards: 22, holster: true, movement: true, barriers: false, firearm: 'Pistol' }, // course as approved (the user-supplied three-target layout; the spreadsheet holds scores only): 5 to 20 m, strings 2-3 holstered, moving; yards = 20 m rounded up
  'imported-trex-50-carbine': { targets: 3, yards: 28, holster: false, movement: true, barriers: false, firearm: 'Rifle' }, // course as approved (user-supplied layout): 5 to 25 m, low or high ready, moving; yards = 25 m rounded up
  'imported-trex-carry-pistol': { targets: 2, yards: 25, holster: true, movement: true, barriers: false, firearm: 'Pistol' }, // scorecard: 2 targets, max 25 yd, all positions start holstered, moving
  'imported-trex-close-quarters-rifle': { targets: 4, yards: 50, holster: false, movement: true, barriers: false, firearm: 'Rifle' }, // scorecard: 4 targets, max 50 yd, ready positions, moving
  'imported-trex-scrambler': { targets: 3, yards: 22, movement: true, barriers: false, firearm: 'Pistol or rifle' }, // scorecard: 3 targets, positions 10 and 20 m out, moving; no start position given; yards = 20 m rounded up
  'imported-trex-secondary-pistol': { targets: 3, yards: 25, holster: true, movement: true, barriers: false, firearm: 'Rifle and pistol' }, // scorecard: 3 targets (centre a tuxedo), max 25 yd, rifle to handgun transitions, moving
  'imported-trex-intermediate-carbine': { targets: 4, yards: 300, holster: false, movement: true, barriers: true, firearm: 'Rifle' }, // scorecard: 4 targets, max 300 yd, barricade at the firing line, sprint to the line
  'skill-accelerator': { targets: 3, yards: 25, holster: true, movement: false, barriers: false, firearm: 'Pistol' }, // pp. 105-106: targets at 7, 15 and 25 yd; the draw is timed in the corrections
  'skill-mxad': { targets: 2, yards: 12, movement: false, barriers: false, firearm: 'Pistol' }, // pp. 113-114: targets at 5 and 12 yd; no start position given
  'skill-track-a-zone': { targets: 4, yards: 7, movement: true, barriers: true, standIns: 2, firearm: 'Pistol' }, // pp. 201-202: 4 targets 7 yd past 2 vision barriers, 3 shooting positions; no start position given
  'skill-distance-changeup': { targets: 3, noShoots: 1, yards: 15, movement: false, barriers: false, firearm: 'Pistol' }, // pp. 109-110: 2 targets at 5 yd and a partial target at 15 yd (the app draws it as a no-shoot over the far target, approved); no start position given
  'skill-transition-entry-exit': { targets: 2, yards: 10, holster: false, movement: false, barriers: false, firearm: 'Pistol' }, // p. 103: 2 targets 3 yd apart at 10 yd; start aimed at a target
  'skill-practical-accuracy': { targets: 1, yards: 15, holster: true, movement: false, barriers: false, firearm: 'Pistol' }, // p. 87: 1 target; the goal is at 15 yd; draw on the signal
  'skill-doubles': { targets: 1, yards: 7, movement: false, barriers: false, firearm: 'Pistol' }, // p. 91: 1 target at 7 yd; no start position given
  'skill-sight-tracking': { targets: 0, yards: 0, movement: false, barriers: false, firearm: 'Pistol' }, // p. 131: no targets, fire into the backstop; no distance or start position given
  'skill-trigger-control-speed': { targets: 1, yards: 0, holster: false, movement: false, barriers: false, firearm: 'Pistol' }, // p. 85: a single target at any distance; start mounted
  'skill-moving-targets': { targets: 2, steel: 1, yards: 10, holster: true, movement: false, barriers: true, standIns: 1, firearm: 'Pistol' }, // the fixed setup (2026-12-24): a paper target, an activated one behind a barrel stack and the popper that starts it, all at 10 yd, from the holster; the popper has to fall, so no paper in its place (the setup questions do not ask about activated targets)
  'skill-group-shooting': { targets: 1, yards: 25, movement: false, barriers: false, firearm: 'Pistol' }, // p. 81: 1 target; the goal is at 25 yd; no start position given
  'skill-wide-transitions': { targets: 2, yards: 0, movement: false, barriers: false, firearm: 'Pistol' }, // p. 165: two arrays of targets with a swing of 90 degrees or more; no count, distance or start position given (at least one target per array)
  'skill-unmounted-movement': { targets: 5, yards: 10, holster: true, movement: true, barriers: false, firearm: 'Pistol' }, // the fixed setup (2026-12-16): four paper targets at 7 yd and a popper at 10 yd, from the holster; the popper may be paper, so five paper targets and no steel are asked
  // Special Challenges' tiles (2026-12-16), as drawn (k_special_challenges.py); a table or a chair is no wall or barricade
  'skill-special-table-loaded': { targets: 3, yards: 7, holster: false, movement: false, barriers: false, firearm: 'Pistol' },
  'skill-special-table-empty': { targets: 3, yards: 7, holster: false, movement: false, barriers: false, firearm: 'Pistol' },
  'skill-special-seated': { targets: 3, yards: 7, holster: true, movement: false, barriers: false, firearm: 'Pistol' },
  'skill-special-barrel-lean': { targets: 3, noShoots: 1, yards: 10, holster: true, movement: true, barriers: true, standIns: 1, firearm: 'Pistol' }, // hard cover (black tape or paint) on one and a no-shoot over another (2026-12-25)
  'skill-special-low-port': { targets: 2, yards: 10, holster: true, movement: false, barriers: true, standIns: 1, firearm: 'Pistol' },
  'skill-special-in-out': { targets: 3, yards: 10, holster: true, movement: true, barriers: true, standIns: 1, firearm: 'Pistol' },
  'skill-mounted-movement': { targets: 5, noShoots: 1, yards: 10, holster: true, movement: true, barriers: false, firearm: 'Pistol' }, // the fixed setup (2026-12-24): paper at 7 and 10 yd, a no-shoot over one, and a popper at 10 yd, from the holster; the popper may be paper, as Unmounted Movement's
  'skill-hitting-the-spot': { targets: 5, noShoots: 1, yards: 10, holster: true, movement: true, barriers: true, standIns: 2, firearm: 'Pistol' }, // the fixed setup (2026-12-24): paper at 7 and 10 yd, a no-shoot over one, a popper at 10 yd (it may be paper, as Mounted Movement's), two vision barriers with an 18-inch opening, from the holster
  'skill-shooting-on-move': { targets: 5, noShoots: 1, yards: 10, holster: true, movement: true, barriers: false, firearm: 'Pistol' }, // the fixed setup (2026-12-24): paper at 7 and 10 yd, hard cover (black tape or paint) on one and a no-shoot over another, from the holster
  'skill-go-stop': { targets: 4, noShoots: 1, yards: 10, holster: true, movement: true, barriers: false, firearm: 'Pistol' }, // the fixed setup (2026-12-24): a target for each of four positions at 7 and 10 yd, a no-shoot over one, from the holster
  'skill-soft-stops': { targets: 5, noShoots: 1, yards: 10, holster: true, movement: true, barriers: false, firearm: 'Pistol' }, // the fixed setup (2026-12-25): paper at 7 and 10 yd, hard cover (black tape or paint) on one and a no-shoot over another, from the holster
  'skill-single-handed': { targets: 1, yards: 0, holster: true, movement: false, barriers: false, firearm: 'Pistol' }, // p. 95: any targets (the sample has a popper and 4 paper targets); draw on the signal; no distance given
  'skill-confirmation': { targets: 3, yards: 5, holster: false, movement: false, barriers: false, firearm: 'Pistol' }, // p. 125: targets at 5 yd (the picture shows 3, one per level in the book's example); start aimed at the stand
  'skill-spot-to-spot': { targets: 0, yards: 0, movement: false, barriers: false, firearm: 'Pistol' }, // p. 101: done on whatever targets you are training on, with your eyes only; no rounds, distance or start position
  'skill-measurement-drill': { targets: 1, yards: 5, movement: false, barriers: false, firearm: 'Pistol' }, // p. 215: one target, "5 yards is a good distance"; no start position given
  'skill-bar-hop': { targets: 2, yards: 0, movement: true, barriers: false, firearm: 'Pistol' }, // p. 185: two targets and a stick to step over; no distance or start position given
  'skill-mock-stage': { targets: 5, steel: 1, noShoots: 1, yards: 0, movement: true, barriers: false, firearm: 'Pistol' }, // p. 121: the sample stage has 5 paper targets (one with a no-shoot over it, as Distance Changeup's) and a popper shot from 3 cones; non-falling steel is "ideal"; no distance or start position given
  'skill-target-transitions': { targets: 2, yards: 0, movement: false, barriers: false, firearm: 'Pistol' }, // pp. 97 and 159: targets of mixed distance and difficulty (the sample has 4 paper and a popper; steel optional); at least 2 for a transition; no distance or start position given
  'skill-designated-target': { targets: 3, yards: 0, movement: false, barriers: false, firearm: 'Pistol' }, // p. 181: at least 3 targets, 5 recommended, of different distance and difficulty; no distance or start position given
  'skill-rhythm-drill': { targets: 3, yards: 7, holster: true, movement: false, barriers: false, firearm: 'Pistol' }, // p. 221: an El Prez array, 1 yd apart, 7 yd at most; the tips speak of the draw
  'skill-movement': { targets: 5, noShoots: 1, yards: 10, holster: true, movement: true, barriers: false, firearm: 'Pistol' }, // the fixed setup (2026-12-25): five paper targets at 7 and 10 yd, a no-shoot over one, from the holster
};

export type Misfit = { kind: 'firearm' | 'targets' | 'noShoots' | 'steel' | 'yards' | 'rounds' | 'draws' | 'movement' | 'barriers'; text: string };
const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;

// What an entry needs that the range setup does not have (empty: it fits). Entries without a line above always fit. A draw is the
// pistol's start: a rifle or PCC starts without one, so an entry either can shoot still fits "no draws" when you bring a rifle.
export function rangeMisfits(drill: Drill, setup: RangeSetup): Misfit[] {
  const needs = rangeNeeds[drill.id];
  const out: Misfit[] = [];
  if (drill.collection !== 'Skill Builder' && setup.rounds !== undefined && drill.rounds > setup.rounds) out.push({ kind: 'rounds', text: plural(drill.rounds, 'round', 'rounds') });
  if (!needs) return out;
  const pistol = setup.firearm !== 'Rifle';
  const rifle = setup.firearm !== 'Pistol';
  const firearmFits = needs.firearm === 'Pistol' ? pistol : needs.firearm === 'Rifle' ? rifle : needs.firearm === 'Rifle and pistol' ? pistol && rifle : pistol || rifle;
  if (!firearmFits) out.push({ kind: 'firearm', text: needs.firearm === 'Rifle and pistol' ? 'a rifle and a pistol' : needs.firearm === 'Rifle' ? 'a rifle' : 'a pistol' });
  if (setup.targets !== undefined && needs.targets > setup.targets) out.push({ kind: 'targets', text: plural(needs.targets, 'target', 'targets') });
  if (setup.noShoots !== undefined && (needs.noShoots ?? 0) > setup.noShoots) out.push({ kind: 'noShoots', text: plural(needs.noShoots ?? 0, 'no-shoot', 'no-shoots') });
  if (setup.steel !== undefined && (needs.steel ?? 0) > setup.steel) out.push({ kind: 'steel', text: plural(needs.steel ?? 0, 'steel target', 'steel targets') });
  if (setup.yards !== undefined && needs.yards > setup.yards) out.push({ kind: 'yards', text: `${needs.yards} yards` });
  if (!setup.draws && needs.holster && !(rifle && needs.firearm === 'Pistol or rifle')) out.push({ kind: 'draws', text: 'a draw from the holster' });
  if (!setup.movement && needs.movement) out.push({ kind: 'movement', text: 'movement' });
  // extra targets stand in for a port or a vision barrier when you have enough of them (user, 2026-12-25)
  const standIn = Boolean(needs.standIns) && (setup.targets === undefined || needs.targets + (needs.standIns ?? 0) <= setup.targets);
  if (!setup.barriers && needs.barriers && !standIn) out.push({ kind: 'barriers', text: 'walls or barricades' });
  return out;
}
