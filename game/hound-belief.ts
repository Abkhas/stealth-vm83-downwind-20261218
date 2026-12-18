// Belief: scent and sight fill it, time drains it. 50%+ = investigate.
export interface Belief { pct: number; forgetSec: number; state: string }
export function tickBelief(b: Belief, scent: number, seen: boolean, dt: number): Belief {
  let pct = b.pct;
  if (scent > 0) pct += (18 + 40 * scent) * dt; // nose is patient and sure
  if (seen) pct += 34 * dt;
  if (scent === 0 && !seen) pct -= (100 / b.forgetSec) * dt;
  pct = Math.max(0, Math.min(100, pct));
  const state = pct >= 100 ? "CAUGHT" : pct >= 50 ? "TRACKING SCENT" : pct >= 20 ? "SUSPICIOUS ?" : "PATROL";
  return { pct, forgetSec: b.forgetSec, state };
}
export function seenInCone(px: number, py: number, gx: number, gy: number, facing: number, blocked: boolean): boolean {
  if (blocked) return false;
  const dx = px - gx, dy = py - gy, dist = Math.hypot(dx, dy);
  if (dist > 190) return false;
  let a = Math.atan2(dy, dx) - facing;
  while (a > Math.PI) a -= 2 * Math.PI;
  while (a < -Math.PI) a += 2 * Math.PI;
  return Math.abs(a) < 0.55;
}
