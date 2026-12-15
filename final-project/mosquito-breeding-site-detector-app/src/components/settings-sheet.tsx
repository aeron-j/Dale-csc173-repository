import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Slider } from '@/components/ui/slider';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { MODEL_OPTIONS, type ModelSize } from '@/lib/detector';

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  size: ModelSize;
  onSize: (size: ModelSize) => void;
  conf: number;
  onConf: (conf: number) => void;
};

export function SettingsSheet({ open, onOpenChange, size, onSize, conf, onConf }: Props) {
  const current = MODEL_OPTIONS.find((o) => o.size === size)!;
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom">
        <SheetHeader>
          <SheetTitle>Settings</SheetTitle>
          <SheetDescription>Everything runs on this device.</SheetDescription>
        </SheetHeader>

        <section className="space-y-2.5">
          <h3 className="text-sm font-medium">Detection model</h3>
          <ToggleGroup
            type="single"
            value={String(size)}
            onValueChange={(v) => v && onSize(Number(v) as ModelSize)}
            aria-label="Detection model"
          >
            {MODEL_OPTIONS.map((o) => (
              <ToggleGroupItem key={o.size} value={String(o.size)} data-testid={`size-${o.size}`}>
                {o.name}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          <p className="text-sm text-muted-foreground">{current.hint}</p>
        </section>

        <section className="space-y-2.5">
          <div className="flex items-baseline justify-between">
            <h3 className="text-sm font-medium">Minimum confidence</h3>
            <span className="text-sm text-muted-foreground tabular-nums">{Math.round(conf * 100)}%</span>
          </div>
          <Slider
            min={10}
            max={90}
            step={5}
            value={[Math.round(conf * 100)]}
            onValueChange={([v]) => onConf(v / 100)}
            aria-label="Minimum confidence"
          />
          <p className="text-sm text-muted-foreground">Lower finds more containers but may include mistakes. Higher is stricter.</p>
        </section>

        <section className="space-y-2 border-t pt-4">
          <h3 className="text-sm font-medium">About this tool</h3>
          <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-muted-foreground">
            <li>Camera frames and photos stay on your device. Nothing is uploaded.</li>
            <li>It finds containers that can hold water. It cannot tell whether they hold water or larvae.</li>
            <li>
              Trained on the VisText-Mosquito dataset (CC BY 4.0), with photos from Bangladesh. Results may differ in other places.
            </li>
          </ul>
          <p className="pt-1 text-xs text-muted-foreground">CSC173 final project, MSU-IIT.</p>
        </section>
      </SheetContent>
    </Sheet>
  );
}
