import { CLASS_INFO, type Detection } from './detector';

// Draws the (optional) photo and the detection boxes. The source image is fitted inside the canvas
// without stretching, the same way the <video> element fits itself, so the boxes line up.
export function drawScene(
  canvas: HTMLCanvasElement,
  dets: Detection[],
  srcW: number,
  srcH: number,
  background?: CanvasImageSource | null,
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const cw = canvas.width;
  const ch = canvas.height;
  ctx.clearRect(0, 0, cw, ch);
  if (!srcW || !srcH || !cw || !ch) return;

  const s = Math.min(cw / srcW, ch / srcH);
  const ox = (cw - srcW * s) / 2;
  const oy = (ch - srcH * s) / 2;
  if (background) ctx.drawImage(background, ox, oy, srcW * s, srcH * s);

  const dpr = window.devicePixelRatio || 1;
  const stroke = 2.5 * dpr;
  const fontPx = 12 * dpr;
  ctx.font = `600 ${fontPx}px "Inter Variable", system-ui, sans-serif`;
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';

  for (const d of dets) {
    const info = CLASS_INFO[d.cls];
    const x = ox + d.x1 * s;
    const y = oy + d.y1 * s;
    const w = (d.x2 - d.x1) * s;
    const h = (d.y2 - d.y1) * s;

    ctx.lineWidth = stroke;
    ctx.strokeStyle = info.color;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 6 * dpr);
    ctx.stroke();

    const label = `${info.label} ${Math.round(d.score * 100)}%`;
    const padX = 7 * dpr;
    const lh = fontPx + 9 * dpr;
    const lw = ctx.measureText(label).width + padX * 2;
    const ly = y - lh - 2 * dpr < 0 ? y + 2 * dpr : y - lh - 2 * dpr;
    const lx = Math.min(Math.max(x, 0), Math.max(0, cw - lw));
    ctx.fillStyle = info.color;
    ctx.beginPath();
    ctx.roundRect(lx, ly, lw, lh, lh / 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.fillText(label, lx + padX, ly + lh / 2 + dpr * 0.5);
  }
}
