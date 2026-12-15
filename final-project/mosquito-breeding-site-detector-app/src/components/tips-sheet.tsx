import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { CLASS_INFO, countByClass, type Detection } from '@/lib/detector';

type Props = { open: boolean; onOpenChange: (open: boolean) => void; dets: Detection[] };

export function TipsSheet({ open, onOpenChange, dets }: Props) {
  const groups = countByClass(dets);
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom">
        <SheetHeader>
          <SheetTitle>What to do</SheetTitle>
          <SheetDescription>Simple ways to stop water from sitting still around these items.</SheetDescription>
        </SheetHeader>
        <ul className="space-y-4">
          {groups.map(({ cls, count }) => (
            <li key={cls} className="flex gap-3">
              <span className="mt-1.5 size-2.5 shrink-0 rounded-full" style={{ backgroundColor: CLASS_INFO[cls].color }} />
              <div>
                <p className="text-sm font-medium">
                  {CLASS_INFO[cls].label} <span className="text-muted-foreground tabular-nums">x{count}</span>
                </p>
                <p className="text-sm leading-relaxed text-muted-foreground">{CLASS_INFO[cls].tip}</p>
              </div>
            </li>
          ))}
        </ul>
        <p className="rounded-xl bg-muted p-3 text-sm text-muted-foreground">
          A good habit: empty, scrub or cover anything that holds water at least once a week.
        </p>
      </SheetContent>
    </Sheet>
  );
}
