// Codex: 384 yards, 1,152 hounds, 768 pearls, wind tables per yard.
import { YARDS_TOTAL, HOUNDS_TOTAL, PEARLS_TOTAL } from "./campaign-data";
export const CODEX_LINES = [
  `${YARDS_TOTAL} wind-yards · ${HOUNDS_TOTAL.toLocaleString()} hounds · ${PEARLS_TOTAL} pearls`,
  "Cover stops eyes. Only upwind stops noses.",
  "Wind veers 90° every 14s — the forecast arrow never lies.",
  "Aniseed decoy −$20 · Pepper cloak −$45 · Pearl $520, caught = lose all",
];
export function medalFor(peakBelief: number): string {
  return peakBelief < 20 ? "GHOST" : peakBelief < 50 ? "UNSEEN" : peakBelief < 100 ? "WINDED" : "CAUGHT";
}
