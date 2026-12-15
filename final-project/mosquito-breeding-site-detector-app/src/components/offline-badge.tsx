import { useSyncExternalStore } from 'react';
import { CircleCheck, LoaderCircle, WifiOff } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useOnline } from '@/hooks/use-online';
import { getPwaStatus, subscribePwa } from '@/lib/pwa';

export function OfflineBadge() {
  const status = useSyncExternalStore(subscribePwa, getPwaStatus);
  const online = useOnline();

  if (status === 'ready' && !online) {
    return (
      <Badge variant="secondary">
        <WifiOff /> Offline mode
      </Badge>
    );
  }
  if (status === 'ready') {
    return (
      <Badge>
        <CircleCheck /> Ready offline
      </Badge>
    );
  }
  if (status === 'preparing') {
    return (
      <Badge variant="outline">
        <LoaderCircle className="animate-spin" /> Saving for offline
      </Badge>
    );
  }
  return null;
}
