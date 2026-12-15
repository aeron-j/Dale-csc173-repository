import { CircleCheck, Lightbulb } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CLASS_INFO, countByClass, type Detection } from '@/lib/detector';

type Props = {
  dets: Detection[];
  scanned: boolean;
  onOpenTips: () => void;
};

export function ResultsPanel({ dets, scanned, onOpenTips }: Props) {
  const groups = countByClass(dets);

  return (
    <section aria-live="polite" className="mt-6 rounded-2xl border bg-card p-4 shadow-xs" data-testid="results">
      {!scanned && (
        <div className="space-y-1">
          <p className="text-sm font-medium">No scan yet</p>
          <p className="text-sm text-muted-foreground">Start the camera or pick a photo. Results show up here.</p>
        </div>
      )}

      {scanned && groups.length === 0 && (
        <div className="flex items-start gap-3">
          <CircleCheck className="mt-0.5 size-5 shrink-0 text-primary" />
          <div className="space-y-1">
            <p className="text-sm font-medium">No breeding containers spotted</p>
            <p className="text-sm text-muted-foreground">
              Try moving closer or scanning slowly. The model only knows five kinds of container, so still look around by eye.
            </p>
          </div>
        </div>
      )}

      {scanned && groups.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-end justify-between gap-3">
            <div className="flex items-baseline gap-2">
              <span data-testid="count" className="text-4xl font-semibold tracking-tight tabular-nums">
                {dets.length}
              </span>
              <span className="text-sm text-muted-foreground">possible breeding {dets.length === 1 ? 'site' : 'sites'}</span>
            </div>
            <Button variant="secondary" size="sm" onClick={onOpenTips}>
              <Lightbulb /> What to do
            </Button>
          </div>
          <ul className="flex flex-wrap gap-2">
            {groups.map(({ cls, count }) => (
              <li key={cls} className="flex items-center gap-2 rounded-full border bg-background px-3 py-1.5 text-sm">
                <span className="size-2.5 rounded-full" style={{ backgroundColor: CLASS_INFO[cls].color }} />
                {CLASS_INFO[cls].label}
                <span className="font-medium tabular-nums">{count}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
