// USPSA classification: a classifier's hit factor is compared with that stage's
// High Hit Factor (HHF) for the shooter's division. The percentage sets the class.
export const classifierDivisions = [
  'Open', 'Limited', 'Carry Optics', 'Limited Optics', 'Single Stack', 'Production', 'Revolver', 'PCC',
] as const;

export type ClassifierDivision = (typeof classifierDivisions)[number];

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
