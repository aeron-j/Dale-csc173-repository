import { useState } from 'react';
import { Header } from '@/components/header';
import { Stage } from '@/components/stage';
import { Controls } from '@/components/controls';
import { ResultsPanel } from '@/components/results-panel';
import { TipsSheet } from '@/components/tips-sheet';
import { SettingsSheet } from '@/components/settings-sheet';
import { usePersistentState } from '@/hooks/use-persistent-state';
import { useScanner } from '@/hooks/use-scanner';
import type { ModelSize } from '@/lib/detector';

export default function App() {
  const [size, setSize] = usePersistentState<ModelSize>('mbsd.size', 416);
  const [conf, setConf] = usePersistentState<number>('mbsd.conf', 0.35);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [tipsOpen, setTipsOpen] = useState(false);

  const scanner = useScanner(size, conf);

  return (
    <div className="min-h-dvh">
      <Header onOpenSettings={() => setSettingsOpen(true)} />
      <main className="mx-auto w-full max-w-xl px-4 pt-4 pb-[calc(2rem+env(safe-area-inset-bottom))]">
        <Stage
          videoRef={scanner.videoRef}
          canvasRef={scanner.canvasRef}
          mode={scanner.mode}
          model={scanner.model}
          error={scanner.error}
          ms={scanner.ms}
          onStart={scanner.start}
        />
        <Controls mode={scanner.mode} onStart={scanner.start} onStop={scanner.stop} onFile={scanner.analyzeFile} />
        <ResultsPanel dets={scanner.dets} scanned={scanner.scanned} onOpenTips={() => setTipsOpen(true)} />
        <p className="mt-6 text-center text-xs leading-relaxed text-muted-foreground">
          Finds containers that can hold water, not water or larvae. Always check by eye.
        </p>
      </main>

      <SettingsSheet
        open={settingsOpen}
        onOpenChange={setSettingsOpen}
        size={size}
        onSize={setSize}
        conf={conf}
        onConf={setConf}
      />
      <TipsSheet open={tipsOpen} onOpenChange={setTipsOpen} dets={scanner.dets} />
    </div>
  );
}
