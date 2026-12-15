/* Inference worker for the Mosquito Breeding Site Detector.
 * Runs the YOLOv8n ONNX model with ONNX Runtime Web (CPU / WebAssembly) off the main thread,
 * so the camera preview and the buttons stay smooth while the model works.
 * It is a classic worker (not bundled) so it can importScripts() the self-hosted runtime in ./ort/.
 */

const NUM_CLASSES = 5;
const NMS_IOU = 0.45;

// ---------- Pure helpers (also loaded by Node for testing) ----------

// Output layout is [1, 4 + classes, anchors]: all cx values first, then cy, w, h, then each class score.
function decode(out, n, confThr, nc = NUM_CLASSES) {
  const res = [];
  for (let i = 0; i < n; i++) {
    let best = -1, bestCls = 0;
    for (let c = 0; c < nc; c++) {
      const s = out[(4 + c) * n + i];
      if (s > best) { best = s; bestCls = c; }
    }
    if (best < confThr) continue;
    const cx = out[i], cy = out[n + i], w = out[2 * n + i], h = out[3 * n + i];
    res.push({ x1: cx - w / 2, y1: cy - h / 2, x2: cx + w / 2, y2: cy + h / 2, score: best, cls: bestCls });
  }
  return res;
}

function iou(a, b) {
  const ix = Math.max(0, Math.min(a.x2, b.x2) - Math.max(a.x1, b.x1));
  const iy = Math.max(0, Math.min(a.y2, b.y2) - Math.max(a.y1, b.y1));
  const inter = ix * iy;
  const union = (a.x2 - a.x1) * (a.y2 - a.y1) + (b.x2 - b.x1) * (b.y2 - b.y1) - inter;
  return union <= 0 ? 0 : inter / union;
}

// Non-maximum suppression, done separately for each class.
function nms(boxes, thr = NMS_IOU) {
  const sorted = boxes.slice().sort((a, b) => b.score - a.score);
  const kept = [];
  for (const box of sorted) {
    if (!kept.some((k) => k.cls === box.cls && iou(k, box) > thr)) kept.push(box);
  }
  return kept;
}

if (typeof module !== 'undefined') module.exports = { decode, iou, nms };

// ---------- Worker ----------

if (typeof importScripts === 'function') {
  importScripts('ort/ort.wasm.min.js');
  ort.env.wasm.wasmPaths = new URL('ort/', self.location.href).href;
  ort.env.wasm.numThreads = 1;

  let session = null;
  let input = null;

  self.onmessage = async (e) => {
    const m = e.data;
    try {
      if (m.type === 'init') {
        const res = await fetch(m.url);
        if (!res.ok) throw new Error('Could not load the model file (' + res.status + ').');
        const bytes = new Uint8Array(await res.arrayBuffer());
        session = null;
        session = await ort.InferenceSession.create(bytes, {
          executionProviders: ['wasm'],
          graphOptimizationLevel: 'all',
        });
        self.postMessage({ type: 'ready', id: m.id });
      } else if (m.type === 'detect') {
        if (!session) throw new Error('The model is not loaded yet.');
        const t0 = performance.now();
        const size = m.size;
        const plane = size * size;
        const px = new Uint8ClampedArray(m.pixels);
        if (!input || input.length !== 3 * plane) input = new Float32Array(3 * plane);
        for (let i = 0; i < plane; i++) {
          input[i] = px[4 * i] / 255;
          input[plane + i] = px[4 * i + 1] / 255;
          input[2 * plane + i] = px[4 * i + 2] / 255;
        }
        const feeds = {};
        feeds[session.inputNames[0]] = new ort.Tensor('float32', input, [1, 3, size, size]);
        const out = (await session.run(feeds))[session.outputNames[0]];
        const dets = nms(decode(out.data, out.dims[2], m.conf));
        self.postMessage({ type: 'result', id: m.id, dets, ms: performance.now() - t0 });
      }
    } catch (err) {
      self.postMessage({ type: 'error', id: m.id, message: String((err && err.message) || err) });
    }
  };
}
