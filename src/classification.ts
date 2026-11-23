// USPSA classification: a classifier's hit factor is compared with that stage's
// High Hit Factor (HHF) for the shooter's division. The percentage sets the class.
export const classifierDivisions = [
  'Open', 'Limited', 'Carry Optics', 'Limited Optics', 'Single Stack', 'Production', 'Revolver', 'PCC',
] as const;

export type ClassifierDivision = (typeof classifierDivisions)[number];

// Power factor: major scores more for C and D hits than minor (A and steel score the same).
// Values as printed on the stage briefs' scoresheets (A x5/x5, C x4/x3, D x2/x1).
export type PowerFactor = 'Major' | 'Minor';
// USPSA Competition Rules (September 2026), Appendix D: major is available in Open, Limited, Limited-10, Single-Stack and Revolver;
// Production, Carry Optics, Limited Optics and PCC are minor only. (Limited-10 is not an app division yet.)
export const majorDivisions: readonly string[] = ['Open', 'Limited', 'Single Stack', 'Revolver'];
export const powerFactorPoints: Record<PowerFactor, { a: number; c: number; d: number }> = {
  Major: { a: 5, c: 4, d: 2 },
  Minor: { a: 5, c: 3, d: 1 },
};

export type ClassifierClass = 'GM' | 'M' | 'A' | 'B' | 'C' | 'D';

export const classCutoffs: Array<{ label: ClassifierClass; name: string; minimum: number; range: string }> = [
  { label: 'GM', name: 'Grand Master', minimum: 95, range: '95% and above' },
  { label: 'M', name: 'Master', minimum: 85, range: '85% to 94.99%' },
  { label: 'A', name: 'Class A', minimum: 75, range: '75% to 84.99%' },
  { label: 'B', name: 'Class B', minimum: 60, range: '60% to 74.99%' },
  { label: 'C', name: 'Class C', minimum: 40, range: '40% to 59.99%' },
  { label: 'D', name: 'Class D', minimum: 0, range: 'Below 40%' },
];

export function classifierPercent(hitFactor: number, highHitFactor: number) {
  if (!(hitFactor >= 0) || !(highHitFactor > 0)) return undefined;
  return (hitFactor / highHitFactor) * 100;
}

export function classFromPercent(percent: number) {
  return classCutoffs.find((cutoff) => percent >= cutoff.minimum) ?? classCutoffs[classCutoffs.length - 1]!;
}
