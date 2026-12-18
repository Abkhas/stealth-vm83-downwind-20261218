// Priced decisions: every escape costs, greed can lose everything.
export const BANK_SAFE = 210;
export const ANISEED_DECOY_COST = 20; // hounds chase a false scent 6s
export const PEPPER_CLOAK_COST = 45; // no scent at all for 12s
export const PEARL_CARRY = 520; // caught while carrying = lose all
export function blindDashEV(): number {
  // Dashing downwind blind: 71% winded by a hound, lose the pearl stake.
  return Math.round(0.29 * PEARL_CARRY - 0.71 * (PEARL_CARRY + BANK_SAFE) / 1.58);
}
export function solverLine(): string {
  return "WAIT UPWIND → ANISEED if winded → CROSS on the veer";
}
