// Settings and helpers that must match the training setup (class order is the same as data.yaml).

export type Detection = {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  score: number;
  cls: number;
};

export type ClassInfo = { label: string; color: string; tip: string };

export const CLASS_INFO: ClassInfo[] = [
  {
    label: 'Bottle',
    color: '#d97706',
    tip: 'Bottles and cans collect rain when left outside. Throw them away or store them upside down.',
  },
  {
    label: 'Coconut shell',
    color: '#16a34a',
    tip: 'Coconut shells and husks fill with rainwater. Break them up, bury them, or keep them covered.',
  },
  {
    label: 'Drain inlet',
    color: '#2563eb',
    tip: 'Keep drains clear of leaves and trash so water flows and does not sit still.',
  },
  {
    label: 'Tire',
    color: '#dc2626',
    tip: 'Tires hold rainwater for weeks. Dispose of them, store them under cover, or drill drain holes.',
  },
  {
    label: 'Vase',
    color: '#9333ea',
    tip: 'Change the water and scrub the sides at least once a week, or use soil or sand instead of water.',
  },
];

export type ModelSize = 320 | 416 | 640;

export const MODEL_OPTIONS: { size: ModelSize; name: string; hint: string }[] = [
  { size: 320, name: 'Fast', hint: 'Quickest. Best for older phones, a little less accurate.' },
  { size: 416, name: 'Balanced', hint: 'A good mix of speed and accuracy for most phones.' },
  { size: 640, name: 'Accurate', hint: 'Most accurate but slow. Better for single photos than live video.' },
];

export type Letterbox = { scale: number; newW: number; newH: number; padX: number; padY: number };

// Fit a width x height image inside a size x size square without stretching it.
export function letterbox(srcW: number, srcH: number, size: number): Letterbox {
  const scale = Math.min(size / srcW, size / srcH);
  const newW = Math.round(srcW * scale);
  const newH = Math.round(srcH * scale);
  return { scale, newW, newH, padX: Math.floor((size - newW) / 2), padY: Math.floor((size - newH) / 2) };
}

// Move a box from the padded square back to the original image coordinates.
export function toSource(b: Detection, lb: Letterbox, srcW: number, srcH: number): Detection {
  const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), hi);
  return {
    x1: clamp((b.x1 - lb.padX) / lb.scale, 0, srcW),
    y1: clamp((b.y1 - lb.padY) / lb.scale, 0, srcH),
    x2: clamp((b.x2 - lb.padX) / lb.scale, 0, srcW),
    y2: clamp((b.y2 - lb.padY) / lb.scale, 0, srcH),
    score: b.score,
    cls: b.cls,
  };
}

// Draw the frame into a size x size canvas (grey padding, no stretching) and read its pixels.
export function preprocess(
  source: CanvasImageSource,
  srcW: number,
  srcH: number,
  size: number,
  work: HTMLCanvasElement,
) {
  if (work.width !== size || work.height !== size) {
    work.width = size;
    work.height = size;
  }
  const ctx = work.getContext('2d', { willReadFrequently: true })!;
  const lb = letterbox(srcW, srcH, size);
  ctx.fillStyle = 'rgb(114,114,114)';
  ctx.fillRect(0, 0, size, size);
  ctx.drawImage(source, 0, 0, srcW, srcH, lb.padX, lb.padY, lb.newW, lb.newH);
  const pixels = ctx.getImageData(0, 0, size, size).data.buffer as ArrayBuffer;
  return { pixels, lb };
}

export function countByClass(dets: Detection[]): { cls: number; count: number }[] {
  const counts = new Map<number, number>();
  for (const d of dets) counts.set(d.cls, (counts.get(d.cls) ?? 0) + 1);
  return [...counts.entries()].map(([cls, count]) => ({ cls, count })).sort((a, b) => b.count - a.count);
}
