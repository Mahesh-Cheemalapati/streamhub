/** Clamp a raw value to [0, 1] given an optional min/max range */
export function normalizeScore(value: number, min = 0, max = 1): number {
  if (max === min) return 0;
  return Math.max(0, Math.min(1, (value - min) / (max - min)));
}
