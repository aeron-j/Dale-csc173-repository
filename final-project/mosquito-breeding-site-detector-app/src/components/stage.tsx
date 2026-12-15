import type { RefObject } from 'react';
import { LoaderCircle, ScanSearch, TriangleAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { cn } from '@/lib/utils';
import type { Mode, ModelState, ScanError } from '@/hooks/use-scanner';

type Props = {
  videoRef: RefObject<HTMLVideoElement | null>;
  canvasRef: RefObject<HTMLCanvasElement | null>;
  mode: Mode;
  model: ModelState;
  error: ScanError | null;
  ms: number | null;
  onStart: () => void;
};

const errorTitle: Record<ScanError['kind'], string> = {
  denied: 'Camera is blocked',
  nocamera: 'No camera found',
  unsupported: 'Camera not supported',
  insecure: 'Secure page needed',
  model: 'The model could not be loaded',
  photo: 'Could not open that photo',
  unknown: 'Something went wrong',
};

export function Stage({ videoRef, canvasRef, mode, model, error, ms, onStart }: Props) {
  const fps = ms ? (1000 / ms).toFixed(1) : null;

  return (
    <div
      data-testid="stage"
      className="relative h-[58dvh] max-h-[620px] min-h-[340px] w-full overflow-hidden rounded-3xl bg-zinc-950 ring-1 ring-black/5 dark:ring-white/10"
    >
      <video
        ref={videoRef}
        playsInline
        muted
        autoPlay
        className={cn('absolute inset-0 size-full object-contain', mode !== 'live' && 'invisible')}
      />
      <canvas ref={canvasRef} className="absolute inset-0 size-full" />

      {mode === 'idle' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-5 p-6 text-center">
          {error ? (
            <Alert variant="destructive" className="max-w-sm bg-zinc-900 text-left text-zinc-100">
              <TriangleAlert />
              <AlertTitle>{errorTitle[error.kind]}</AlertTitle>
              <AlertDescription className="text-zinc-300">{error.message}</AlertDescription>
            </Alert>
          ) : (
            <>
              <div className="grid size-16 place-items-center rounded-2xl bg-white/10 text-white">
                <ScanSearch className="size-8" strokeWidth={1.6} />
              </div>
              <div className="max-w-xs space-y-1.5">
                <h2 className="text-lg font-semibold tracking-tight text-white">Scan for breeding sites</h2>
                <p className="text-sm leading-relaxed text-zinc-400">
                  Point your camera at yards, drains and corners where rainwater can collect.
                </p>
              </div>
            </>
          )}
          <Button size="lg" onClick={onStart} className="rounded-full px-7">
            {error ? 'Try again' : 'Start camera'}
          </Button>
        </div>
      )}

      <div className="pointer-events-none absolute top-3 left-3 flex flex-wrap gap-2">
        {model === 'loading' && (
          <span className="flex items-center gap-1.5 rounded-full bg-black/60 px-3 py-1.5 text-xs font-medium text-white backdrop-blur">
            <LoaderCircle className="size-3.5 animate-spin" /> Loading model
          </span>
        )}
        {mode === 'live' && model !== 'loading' && (
          <span
            data-testid="live-chip"
            className="flex items-center gap-1.5 rounded-full bg-black/60 px-3 py-1.5 text-xs font-medium text-white tabular-nums backdrop-blur"
          >
            <span className="size-2 animate-pulse rounded-full bg-red-500" />
            Live{fps ? ` · ${fps} per second` : ''}
          </span>
        )}
        {mode === 'photo' && ms !== null && model !== 'loading' && (
          <span className="flex items-center gap-1.5 rounded-full bg-black/60 px-3 py-1.5 text-xs font-medium text-white tabular-nums backdrop-blur">
            Photo · {(ms / 1000).toFixed(1)} s
          </span>
        )}
      </div>
    </div>
  );
}
