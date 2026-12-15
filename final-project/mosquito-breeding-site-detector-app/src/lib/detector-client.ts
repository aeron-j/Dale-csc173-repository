import type { Detection } from './detector';

type Pending = { resolve: (m: any) => void; reject: (e: Error) => void };

// Small wrapper that talks to public/worker.js and turns its messages into promises.
export class DetectorClient {
  private worker: Worker;
  private nextId = 1;
  private pending = new Map<number, Pending>();
  loadedSize = 0;

  constructor() {
    this.worker = new Worker(new URL('worker.js', document.baseURI));
    this.worker.onmessage = (e: MessageEvent) => {
      const m = e.data;
      const p = this.pending.get(m.id);
      if (!p) return;
      this.pending.delete(m.id);
      if (m.type === 'error') p.reject(new Error(m.message));
      else p.resolve(m);
    };
    this.worker.onerror = (e: ErrorEvent) => {
      const err = new Error(e.message || 'The detector stopped unexpectedly.');
      this.pending.forEach((p) => p.reject(err));
      this.pending.clear();
    };
  }

  private call(msg: Record<string, unknown>, transfer: Transferable[] = []): Promise<any> {
    return new Promise((resolve, reject) => {
      const id = this.nextId++;
      this.pending.set(id, { resolve, reject });
      this.worker.postMessage({ ...msg, id }, transfer);
    });
  }

  async load(size: number) {
    if (this.loadedSize === size) return;
    this.loadedSize = 0;
    await this.call({ type: 'init', url: new URL(`models/best_${size}.onnx`, document.baseURI).href });
    this.loadedSize = size;
  }

  async detect(pixels: ArrayBuffer, size: number, conf: number): Promise<{ dets: Detection[]; ms: number }> {
    const m = await this.call({ type: 'detect', size, conf, pixels }, [pixels]);
    return { dets: m.dets, ms: m.ms };
  }

  dispose() {
    this.worker.terminate();
    this.pending.clear();
  }
}
