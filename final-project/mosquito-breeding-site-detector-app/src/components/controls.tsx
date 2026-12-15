import { useRef, type ChangeEvent } from 'react';
import { Camera, ImagePlus, Square, Video } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Mode } from '@/hooks/use-scanner';

type Props = {
  mode: Mode;
  onStart: () => void;
  onStop: () => void;
  onFile: (file: File) => void;
};

export function Controls({ mode, onStart, onStop, onFile }: Props) {
  const galleryRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const live = mode === 'live';

  const handle = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onFile(file);
    e.target.value = '';
  };

  return (
    <div className="mt-5 grid grid-cols-3 items-start">
      <div className="flex flex-col items-center gap-1.5">
        <Button variant="outline" size="icon-lg" className="size-14 rounded-full" aria-label="Choose from gallery" onClick={() => galleryRef.current?.click()}>
          <ImagePlus className="size-5" />
        </Button>
        <span className="text-xs text-muted-foreground">Gallery</span>
        <input ref={galleryRef} data-testid="gallery-input" type="file" accept="image/*" hidden onChange={handle} />
      </div>

      <div className="flex flex-col items-center gap-1.5">
        <Button
          size="icon-lg"
          variant={live ? 'destructive' : 'default'}
          className="size-[68px] rounded-full shadow-md"
          aria-label={live ? 'Stop camera' : 'Start camera'}
          onClick={live ? onStop : onStart}
        >
          {live ? <Square className="size-6 fill-current" /> : <Video className="size-6" />}
        </Button>
        <span className="text-xs font-medium">{live ? 'Stop' : 'Live scan'}</span>
      </div>

      <div className="flex flex-col items-center gap-1.5">
        <Button variant="outline" size="icon-lg" className="size-14 rounded-full" aria-label="Take a photo" onClick={() => cameraRef.current?.click()}>
          <Camera className="size-5" />
        </Button>
        <span className="text-xs text-muted-foreground">Take photo</span>
        <input ref={cameraRef} type="file" accept="image/*" capture="environment" hidden onChange={handle} />
      </div>
    </div>
  );
}
