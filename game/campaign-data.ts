// DOWNWIND campaign: 32 wind-yards x 12 crossings = 384 yards.
export const YARDS_TOTAL = 384;
export const HOUNDS_TOTAL = 1152; // 3 named noses per yard
export const PEARLS_TOTAL = 768; // 2 priced pearls per yard
export const WIND_VEER_SEC = 14; // wind holds, then veers 90 degrees
export const PLUME_LEN_PX = 230; // scent plume reach downwind
export const PLUME_HALF_ANGLE = 0.42; // radians, widens as it streams
export interface YardSpec { yard: number; windFrom: number; gustSec: number; pearlValue: number }
export function yardSpec(yard: number): YardSpec {
  const dirs = [0, Math.PI / 2, Math.PI, -Math.PI / 2];
  return { yard, windFrom: dirs[yard % 4], gustSec: 14 - (yard % 5), pearlValue: 520 };
}
export const KEEPER_ROSTER = [
  { name: "BRACKEN", kind: "hound", trait: "winds scent through cover", forgetSec: 9 },
  { name: "MOSS", kind: "keeper", trait: "patrols the crate lanes", forgetSec: 6 },
  { name: "TERN", kind: "keeper", trait: "stops and listens at corners", forgetSec: 11 },
] as const;
