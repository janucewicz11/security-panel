import type { HealthResponse } from '@security-check/shared';
import { Badge } from '@/components/ui/badge';

export function HealthBadge({
  health,
  error,
}: {
  health: HealthResponse | null;
  error: string | null;
}) {
  if (error) {
    return <Badge variant="destructive">API offline</Badge>;
  }

  if (!health) {
    return <Badge variant="secondary">Sprawdzam zaplecze…</Badge>;
  }

  return (
    <Badge variant={health.database === 'up' ? 'secondary' : 'destructive'}>
      API {health.status}, baza {health.database}
    </Badge>
  );
}
