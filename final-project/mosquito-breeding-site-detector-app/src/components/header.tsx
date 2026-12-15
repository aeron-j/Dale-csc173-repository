import { ScanSearch, Settings2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { OfflineBadge } from '@/components/offline-badge';

export function Header({ onOpenSettings }: { onOpenSettings: () => void }) {
  return (
    <header className="sticky top-0 z-30 border-b bg-background/80 pt-[env(safe-area-inset-top)] backdrop-blur-md">
      <div className="mx-auto flex h-14 w-full max-w-xl items-center justify-between gap-2 px-4">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground">
            <ScanSearch className="size-[18px]" />
          </div>
          <h1 className="truncate text-sm font-semibold tracking-tight">Breeding Sites</h1>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <OfflineBadge />
          <Button variant="ghost" size="icon" aria-label="Settings" onClick={onOpenSettings}>
            <Settings2 />
          </Button>
        </div>
      </div>
    </header>
  );
}
