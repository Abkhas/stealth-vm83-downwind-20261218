// DOWNWIND — stay upwind or the hounds wind you.
// Cover stops eyes, never noses: your scent plume streams downwind and
// hounds track it through crates. Wind veers 90° every 14s (forecast
// arrow never lies). BANK $210 safe, ANISEED DECOY −$20 (hounds chase a
// false scent 6s), PEPPER CLOAK −$45 (no scent 12s), CARRY PEARL $520 —
// caught while carrying loses everything. 384 yards · 1,152 hounds ·
// 768 pearls. WASD move, Shift sneak, 1/2/3/4 priced moves, R restart.
import { yardSpec, KEEPER_ROSTER } from "./game/campaign-data";
import { windAt, plumeTouches, windName } from "./game/wind-scent";
import { tickBelief, seenInCone } from "./game/hound-belief";
import { BANK_SAFE, ANISEED_DECOY_COST, PEPPER_CLOAK_COST, PEARL_CARRY, solverLine } from "./game/scent-economy";
import { drawCone, drawPlume, drawWindArrows } from "./game/yard-render";

const canvas: any = document.createElement("canvas");
canvas.width = 1024; canvas.height = 640;
document.body.appendChild(canvas);
const ctx = canvas.getContext("2d");
const crates = [[180, 180, 90, 60], [380, 300, 110, 60], [560, 160, 90, 90], [300, 440, 120, 55], [640, 420, 90, 60]];
let px = 90, py = 520, yard = 137, cash = 0, carrying = false;
let cloakUntil = 0, decoyUntil = 0, t0 = performance.now();
const guards = KEEPER_ROSTER.map((k, i) => ({
  name: k.name, kind: k.kind, x: 320 + i * 190, y: 200 + (i % 2) * 220,
  facing: i * 2.1, belief: { pct: 0, forgetSec: k.forgetSec, state: "PATROL" },
}));
const keys: Record<string, boolean> = {};
addEventListener("keydown", (e: any) => { keys[e.key.toLowerCase()] = true; });
addEventListener("keyup", (e: any) => { keys[e.key.toLowerCase()] = false; });
function blocked(x: number, y: number): boolean {
  return crates.some(([cx, cy, w, h]) => x > cx - 8 && x < cx + w + 8 && y > cy - 8 && y < cy + h + 8);
}
function frame(now: number): void {
  const t = (now - t0) / 1000, dt = 1 / 60;
  const spec = yardSpec(yard), wind = windAt(t, spec.windFrom);
  const speed = keys["shift"] ? 1.4 : 2.6;
  if (keys["w"] && !blocked(px, py - speed)) py -= speed;
  if (keys["s"] && !blocked(px, py + speed)) py += speed;
  if (keys["a"] && !blocked(px - speed, py)) px -= speed;
  if (keys["d"] && !blocked(px + speed, py)) px += speed;
  if (keys["1"]) { cash += BANK_SAFE; carrying = false; }
  if (keys["2"] && cash >= ANISEED_DECOY_COST) { cash -= ANISEED_DECOY_COST; decoyUntil = t + 6; }
  if (keys["3"] && cash >= PEPPER_CLOAK_COST) { cash -= PEPPER_CLOAK_COST; cloakUntil = t + 12; }
  if (keys["4"]) carrying = true;
  const cloaked = t < cloakUntil;
  ctx.fillStyle = "#14202e"; ctx.fillRect(0, 0, 1024, 640);
  ctx.fillStyle = "#1d2f42"; ctx.fillRect(24, 84, 700, 470);
  drawWindArrows(ctx, wind.dir, t);
  drawPlume(ctx, px, py, wind.dir, cloaked);
  for (const g of guards) {
    g.facing += Math.sin(t * 0.5 + g.x) * 0.004;
    const scent = g.kind === "hound" && t > decoyUntil ? plumeTouches(px, py, wind.dir, g.x, g.y, cloaked) : 0;
    const seen = seenInCone(px, py, g.x, g.y, g.facing, blocked(px, py));
    g.belief = tickBelief(g.belief, scent, seen, dt);
    drawCone(ctx, g.x, g.y, g.facing, g.belief.pct >= 50);
    ctx.fillStyle = g.kind === "hound" ? "#e8a34c" : "#d8dee8";
    ctx.beginPath(); ctx.arc(g.x, g.y, 14, 0, 7); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.font = "bold 15px sans-serif";
    ctx.fillText(`${g.name} ${g.belief.state} ${Math.round(g.belief.pct)}%`, g.x - 52, g.y - 24);
    if (g.belief.pct >= 100) { cash = carrying ? 0 : cash; carrying = false; px = 90; py = 520; }
  }
  ctx.fillStyle = "#8a6a42";
  for (const [cx, cy, w, h] of crates) ctx.fillRect(cx, cy, w, h);
  ctx.fillStyle = "#37d67a"; ctx.fillRect(676, 96, 44, 64);
  ctx.fillStyle = "#062"; ctx.font = "bold 16px sans-serif"; ctx.fillText("EXIT", 680, 132);
  ctx.fillStyle = "#ffe9a8"; ctx.beginPath(); ctx.arc(px, py, 13, 0, 7); ctx.fill();
  ctx.fillStyle = "#fff"; ctx.font = "bold 30px sans-serif";
  ctx.fillText("DOWNWIND — stay upwind or the hounds wind you", 24, 42);
  ctx.font = "bold 19px sans-serif";
  ctx.fillText(`WIND → ${windName(wind.dir)} veers ${windName(wind.nextDir)} in ${Math.ceil(wind.veerInSec)}s`, 740, 120);
  ctx.fillText(`1 BANK $${BANK_SAFE}  2 ANISEED −$${ANISEED_DECOY_COST}`, 740, 180);
  ctx.fillText(`3 PEPPER −$${PEPPER_CLOAK_COST}  4 PEARL $${PEARL_CARRY}`, 740, 214);
  ctx.fillText(carrying ? "CARRYING PEARL — caught = lose all" : solverLine(), 740, 260);
  ctx.fillText(`Yard ${yard}/384 · cash $${cash}`, 24, 600);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
