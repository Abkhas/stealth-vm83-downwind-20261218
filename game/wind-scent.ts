// Wind + scent plume: cover stops eyes, never noses. Stay upwind.
import { PLUME_LEN_PX, PLUME_HALF_ANGLE, WIND_VEER_SEC } from "./campaign-data";
export interface WindState { dir: number; veerInSec: number; nextDir: number }
export function windAt(tSec: number, startDir: number): WindState {
  const step = Math.floor(tSec / WIND_VEER_SEC);
  const dir = startDir + step * (Math.PI / 2);
  return { dir, veerInSec: WIND_VEER_SEC - (tSec % WIND_VEER_SEC), nextDir: dir + Math.PI / 2 };
}
export function plumeTouches(px: number, py: number, windDir: number, nx: number, ny: number, cloaked: boolean): number {
  if (cloaked) return 0;
  const dx = nx - px, dy = ny - py;
  const dist = Math.hypot(dx, dy);
  if (dist > PLUME_LEN_PX || dist < 1) return 0;
  let a = Math.atan2(dy, dx) - windDir;
  while (a > Math.PI) a -= 2 * Math.PI;
  while (a < -Math.PI) a += 2 * Math.PI;
  if (Math.abs(a) > PLUME_HALF_ANGLE) return 0;
  return 1 - dist / PLUME_LEN_PX; // stronger scent near the source
}
export const WIND_NAMES = ["EAST", "SOUTH", "WEST", "NORTH"];
export function windName(dir: number): string {
  const i = ((Math.round(dir / (Math.PI / 2)) % 4) + 4) % 4;
  return WIND_NAMES[i];
}
