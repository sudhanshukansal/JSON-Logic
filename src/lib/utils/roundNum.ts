/**
 * Rounds a number to the nearest multiple of `round`.
 * @param num The number to round.
 * @param round The multiple to round to.
 * @returns The rounded number.
 */
export function roundnum(num: number, round: number): number {
  return Math.round(num / round) * round;
}