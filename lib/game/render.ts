import { CARET_X, FLOOR_Y, LOGICAL_H, LOGICAL_W } from "./constants";
import type { Runner } from "./engine";
import type { Palette } from "../themes";

function drawRoundedBox(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  g.beginPath();
  if (g.roundRect) g.roundRect(x, y, w, h, r);
  else g.rect(x, y, w, h);
  g.fill();
}

export function drawGame(
  g: CanvasRenderingContext2D,
  runner: Runner,
  col: Palette,
  caretVisible: boolean,
): void {
  g.save();
  g.clearRect(0, 0, LOGICAL_W, LOGICAL_H);
  if (runner.shake > 0.2) {
    const ox = (Math.random() - 0.5) * runner.shake;
    const oy = (Math.random() - 0.5) * runner.shake;
    g.translate(ox, oy);
  }
  g.fillStyle = col.muted;
  g.fillRect(0, FLOOR_Y, LOGICAL_W, 2);
  const dashStride = 48;
  for (let x = -(runner.dist % dashStride); x < LOGICAL_W; x += dashStride) {
    g.fillRect(x, FLOOR_Y + 11, 14, 2);
  }
  g.font = '500 19px "Roboto Mono", ui-monospace, monospace';
  g.textAlign = "center";
  g.textBaseline = "middle";
  for (const o of runner.obs) {
    const bob = o.fly ? Math.sin(runner.t * 6 + o.phase) * 3 : 0;
    const top = FLOOR_Y - (o.lift + bob) - o.h;
    const isHit = runner.hitObs === o;
    if (o.fly) {
      g.save();
      g.globalAlpha = 0.35;
      g.fillStyle = isHit ? col.error : col.accent;
      drawRoundedBox(g, o.x + 8, FLOOR_Y + 4, o.w - 16, 3, 2);
      g.restore();
    }
    g.fillStyle = isHit ? col.error : o.fly ? col.dim : col.muted;
    drawRoundedBox(g, o.x, top, o.w, o.h, 6);
    g.fillStyle = col.surface;
    drawRoundedBox(g, o.x + 3, top + 2, o.w - 6, o.h - 8, 4);
    if (o.fly && !isHit) {
      g.fillStyle = col.accent;
      g.fillRect(o.x + 10, top + 2, o.w - 20, 2);
    }
    g.fillStyle = isHit ? col.error : o.fly ? col.accent : col.text;
    g.fillText(o.ch, o.x + o.w / 2, top + o.h / 2 - 2);
  }
  const isDuck = runner.downHeld && runner.y === 0;
  const h = isDuck ? 28 : 52;
  const top = FLOOR_Y - runner.y - h;
  if (runner.y > 4) {
    g.save();
    const factor = Math.max(0.2, 1 - runner.y / 140);
    g.globalAlpha = 0.28 * factor;
    g.fillStyle = col.accent;
    drawRoundedBox(g, CARET_X + 2, FLOOR_Y + 4, 14 * factor + 2, 3, 2);
    g.restore();
  }
  g.save();
  if (!caretVisible) g.globalAlpha = 0.25;
  g.fillStyle = runner.hitObs ? col.error : col.accent;
  if (isDuck) {
    drawRoundedBox(g, CARET_X - 4, top, 28, h - 8, 4);
  } else {
    drawRoundedBox(g, CARET_X + 2, top, 12, h - 8, 3);
  }
  const running = runner.phase === "run" && runner.y === 0;
  const legFrame = running ? Math.floor(runner.dist / 28) % 2 : 0;
  const leftLegH = running ? (legFrame ? 5 : 9) : 9;
  const rightLegH = running ? (legFrame ? 9 : 5) : 9;
  drawRoundedBox(g, CARET_X, FLOOR_Y - runner.y - 9, 5, leftLegH, 2);
  drawRoundedBox(g, CARET_X + 11, FLOOR_Y - runner.y - 9, 5, rightLegH, 2);
  g.restore();
  g.restore();
}
