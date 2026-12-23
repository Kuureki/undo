import type { DinoState, ObstacleView } from "../../lib/dino/game";

export interface GamePalette {
  sky: string;
  ground: string;
  dino: string;
  dinoDetail: string;
  cactus: string;
  cactusDetail: string;
  ptero: string;
  cloud: string;
  feedback: string;
}

export function paletteFromStyle(night: boolean): GamePalette {
  const suf = night ? "night" : "day";
  const root = document.documentElement;
  const cs = getComputedStyle(root);
  const read = (name: string) => cs.getPropertyValue(`--game-${name}-${suf}`).trim() || "#000";
  return {
    sky: read("sky"),
    ground: read("ground"),
    dino: read("dino"),
    dinoDetail: read("dino-detail"),
    cactus: read("cactus"),
    cactusDetail: read("cactus-detail"),
    ptero: read("ptero"),
    cloud: read("cloud"),
    feedback: read("feedback"),
  };
}

export function drawFrame(
  ctx: CanvasRenderingContext2D,
  palette: GamePalette,
  state: DinoState,
  w: number,
  h: number,
): void {
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = palette.sky;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = palette.cloud;
  ctx.beginPath();
  ctx.arc(120, 34, 14, 0, Math.PI * 2);
  ctx.arc(140, 30, 18, 0, Math.PI * 2);
  ctx.fill();

  const groundY = 120;
  ctx.fillStyle = palette.ground;
  ctx.fillRect(0, groundY, w, 4);

  for (const o of state.obstacles) drawObstacle(ctx, palette, o);
  drawDino(ctx, palette, state);
}

function drawObstacle(ctx: CanvasRenderingContext2D, palette: GamePalette, o: ObstacleView): void {
  if (o.type === "cactus") {
    ctx.fillStyle = palette.cactus;
    ctx.fillRect(o.x, o.y, o.width, o.height);
    ctx.fillStyle = palette.cactusDetail;
    ctx.fillRect(o.x + 4, o.y + 6, 6, 8);
    ctx.fillRect(o.x + o.width - 10, o.y + 10, 6, 8);
  } else {
    ctx.fillStyle = palette.ptero;
    ctx.beginPath();
    ctx.moveTo(o.x, o.y + o.height / 2);
    ctx.lineTo(o.x + o.width, o.y);
    ctx.lineTo(o.x + o.width, o.y + o.height);
    ctx.closePath();
    ctx.fill();
  }
}

function drawDino(ctx: CanvasRenderingContext2D, palette: GamePalette, state: DinoState): void {
  const groundY = 120;
  const standH = 42;
  const duckH = 22;
  const h = state.ducked ? duckH : standH;
  const top = groundY - h - Math.max(0, state.alt);
  ctx.fillStyle = palette.dino;
  ctx.fillRect(58, top, 34, h);
  ctx.fillStyle = palette.dinoDetail;
  if (!state.ducked) {
    ctx.fillRect(78, top + 6, 6, 6);
  } else {
    ctx.fillRect(70, top + 4, 6, 6);
  }
}
