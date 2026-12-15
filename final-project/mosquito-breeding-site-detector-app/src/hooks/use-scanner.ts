import { useCallback, useEffect, useRef, useState } from 'react';
import { DetectorClient } from '@/lib/detector-client';
import { preprocess, toSource, type Detection } from '@/lib/detector';
import { drawScene } from '@/lib/draw';

export type Mode = 'idle' | 'live' | 'photo';
export type ModelState = 'idle' | 'loading' | 'ready';
export type ScanError = {
  kind: 'denied' | 'nocamera' | 'unsupported' | 'insecure' | 'model' | 'photo' | 'unknown';
  message: string;
};

const nextFrame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

type Paint = { dets: Detection[]; w: number; h: number; bg: ImageBitmap | null };

export function useScanner(size: number, conf: number) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const clientRef = useRef<DetectorClient | null>(null);
  const workRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const photoRef = useRef<ImageBitmap | null>(null);
  const runId = useRef(0);
  const lastPaint = useRef<Paint>({ dets: [], w: 0, h: 0, bg: null });
  const summary = useRef({ key: '', at: 0 });
  const avgMs = useRef(0);
  const cfg = useRef({ size, conf });
  cfg.current = { size, conf };

  const [mode, setMode] = useState<Mode>('idle');
  const [model, setModel] = useState<ModelState>('idle');
  const [error, setError] = useState<ScanError | null>(null);
  const [dets, setDets] = useState<Detection[]>([]);
  const [ms, setMs] = useState<number | null>(null);
  const [scanned, setScanned] = useState(false);
  const [photoTick, setPhotoTick] = useState(0);

  const getClient = () => (clientRef.current ??= new DetectorClient());
  const getWork = () => (workRef.current ??= document.createElement('canvas'));

  const paint = useCallback((list: Detection[], w: number, h: number, bg: ImageBitmap | null) => {
    lastPaint.current = { dets: list, w, h, bg };
    if (canvasRef.current) drawScene(canvasRef.current, list, w, h, bg);
  }, []);

  // Keep the canvas sharp: match its pixel size to its on-screen size, then redraw.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const fit = () => {
      const dpr = window.devicePixelRatio || 1;
      const w = Math.round(canvas.clientWidth * dpr);
      const h = Math.round(canvas.clientHeight * dpr);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      const p = lastPaint.current;
      drawScene(canvas, p.dets, p.w, p.h, p.bg);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(canvas);
    return () => ro.disconnect();
  }, []);

  const ensureModel = async (s: number) => {
    const client = getClient();
    if (client.loadedSize === s) return;
    setModel('loading');
    await client.load(s);
    setModel('ready');
  };

  const publish = (list: Detection[], elapsed: number, force: boolean) => {
    avgMs.current = avgMs.current ? avgMs.current * 0.7 + elapsed * 0.3 : elapsed;
    setMs(Math.round(avgMs.current));
    const key = list
      .map((d) => d.cls)
      .sort()
      .join(',');
    const now = performance.now();
    if (force || key !== summary.current.key || now - summary.current.at > 700) {
      summary.current = { key, at: now };
      setDets(list);
    }
    setScanned(true);
  };

  const stopStream = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
  };

  const reset = () => {
    paint([], 0, 0, null);
    setDets([]);
    setMs(null);
    setScanned(false);
    avgMs.current = 0;
    summary.current = { key: '', at: 0 };
  };

  const fail = (e: unknown) => {
    const message = e instanceof Error ? e.message : String(e);
    console.error(e);
    runId.current++;
    stopStream();
    setMode('idle');
    setModel((m) => (m === 'loading' ? 'idle' : m));
    setError({ kind: /model file/i.test(message) ? 'model' : 'unknown', message });
  };

  const stop = useCallback(() => {
    runId.current++;
    stopStream();
    photoRef.current = null;
    setMode('idle');
    setError(null);
    reset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loop = async (myId: number) => {
    const client = getClient();
    while (runId.current === myId) {
      const v = videoRef.current;
      if (v && v.readyState >= 2 && v.videoWidth) {
        try {
          const { size: s, conf: c } = cfg.current;
          await ensureModel(s);
          if (runId.current !== myId) break;
          const t0 = performance.now();
          const { pixels, lb } = preprocess(v, v.videoWidth, v.videoHeight, s, getWork());
          const res = await client.detect(pixels, s, c);
          if (runId.current !== myId) break;
          const mapped = res.dets.map((d) => toSource(d, lb, v.videoWidth, v.videoHeight));
          paint(mapped, v.videoWidth, v.videoHeight, null);
          publish(mapped, performance.now() - t0, false);
        } catch (e) {
          if (runId.current === myId) fail(e);
          return;
        }
      }
      await nextFrame();
    }
  };

  const start = async () => {
    setError(null);
    if (!window.isSecureContext) {
      setError({ kind: 'insecure', message: 'The camera only works on a secure (https) page.' });
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setError({ kind: 'unsupported', message: 'This browser cannot open the camera.' });
      return;
    }
    runId.current++;
    stopStream();
    photoRef.current = null;
    reset();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      streamRef.current = stream;
      const v = videoRef.current!;
      v.srcObject = stream;
      await v.play();
      setMode('live');
      const myId = ++runId.current;
      void loop(myId);
    } catch (e) {
      const name = e instanceof DOMException ? e.name : '';
      if (name === 'NotAllowedError' || name === 'SecurityError') {
        setError({ kind: 'denied', message: 'Camera access was blocked. Allow it in your browser settings, then try again.' });
      } else if (name === 'NotFoundError' || name === 'OverconstrainedError') {
        setError({ kind: 'nocamera', message: 'No camera was found on this device.' });
      } else {
        setError({ kind: 'unknown', message: e instanceof Error ? e.message : 'The camera could not be started.' });
      }
    }
  };

  const analyzeFile = async (file: File) => {
    runId.current++;
    stopStream();
    setError(null);
    reset();
    try {
      const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
      photoRef.current = bmp;
      paint([], bmp.width, bmp.height, bmp);
      setMode('photo');
      setPhotoTick((t) => t + 1);
    } catch {
      setMode('idle');
      setError({ kind: 'photo', message: 'That photo could not be opened. Try a JPG or PNG.' });
    }
  };

  // Analyze the chosen photo, and again whenever the model size or sensitivity changes.
  useEffect(() => {
    const bmp = photoRef.current;
    if (mode !== 'photo' || !bmp) return;
    const timer = setTimeout(async () => {
      const myId = ++runId.current;
      try {
        const { size: s, conf: c } = cfg.current;
        await ensureModel(s);
        const t0 = performance.now();
        const { pixels, lb } = preprocess(bmp, bmp.width, bmp.height, s, getWork());
        const res = await getClient().detect(pixels, s, c);
        if (runId.current !== myId) return;
        const mapped = res.dets.map((d) => toSource(d, lb, bmp.width, bmp.height));
        paint(mapped, bmp.width, bmp.height, bmp);
        avgMs.current = 0;
        publish(mapped, performance.now() - t0, true);
      } catch (e) {
        if (runId.current === myId) fail(e);
      }
    }, 150);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, photoTick, size, conf]);

  useEffect(
    () => () => {
      runId.current++;
      stopStream();
      clientRef.current?.dispose();
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  return {
    videoRef,
    canvasRef,
    mode,
    model,
    error,
    dets,
    ms,
    scanned,
    start,
    stop,
    analyzeFile,
    clearError: () => setError(null),
  };
}
