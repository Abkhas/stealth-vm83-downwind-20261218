// Yard render: solid amber vision cones, pink scent plume, big wind arrows.
export function drawCone(ctx: any, x: number, y: number, facing: number, alert: boolean): void {
  ctx.beginPath(); ctx.moveTo(x, y);
  ctx.arc(x, y, 190, facing - 0.55, facing + 0.55); ctx.closePath();
  ctx.fillStyle = alert ? "rgba(255,90,60,0.45)" : "rgba(255,190,60,0.38)"; ctx.fill();
}
export function drawPlume(ctx: any, x: number, y: number, windDir: number, cloaked: boolean): void {
  if (cloaked) return;
  ctx.beginPath(); ctx.moveTo(x, y);
  ctx.arc(x, y, 230, windDir - 0.42, windDir + 0.42); ctx.closePath();
  ctx.fillStyle = "rgba(255,110,180,0.30)"; ctx.fill();
}
export function drawWindArrows(ctx: any, windDir: number, t: number): void {
  ctx.strokeStyle = "rgba(140,220,255,0.8)"; ctx.lineWidth = 4;
  for (let i = 0; i < 5; i++) {
    const x = 80 + i * 150 + ((t * 60) % 40), y = 60 + (i % 2) * 40;
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(windDir) * 46, y + Math.sin(windDir) * 46); ctx.stroke();
  }
}
