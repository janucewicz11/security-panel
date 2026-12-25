import type { ScanDto } from '@security-check/shared';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatDate } from '@/lib/format-date';
import { isScanActive, scanStatusLabel } from '@/lib/scan-status';

function statusVariant(status: ScanDto['status']) {
  if (status === 'failed') {
    return 'destructive' as const;
  }
  if (status === 'completed') {
    return 'outline' as const;
  }
  return 'secondary' as const;
}

export function ScanStatusBadge({ status }: { status: ScanDto['status'] }) {
  return (
    <Badge variant={statusVariant(status)}>{scanStatusLabel(status)}</Badge>
  );
}

export function TargetScanHistory({
  scans,
  onOpen,
}: {
  scans: ScanDto[];
  onOpen: (scan: ScanDto) => void;
}) {
  if (scans.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Ten cel nie ma jeszcze żadnego skanu.
      </p>
    );
  }

  return (
    <div className="grid gap-2">
      <p className="text-sm font-medium">Historia skanów</p>
      {scans.map((scan) => (
        <div
          key={scan.id}
          className="flex items-center justify-between gap-3 rounded-lg border px-3 py-2"
        >
          <div className="grid gap-1">
            <div className="flex items-center gap-2">
              <ScanStatusBadge status={scan.status} />
              <span className="text-xs text-muted-foreground">
                {formatDate(scan.createdAt)}
              </span>
            </div>
            {scan.status === 'completed' && (
              <p className="text-xs text-muted-foreground">
                Wynik: {scan.summary?.findingsCount ?? 0} problemów
              </p>
            )}
            {scan.status === 'failed' && scan.errorMessage && (
              <p className="text-xs text-destructive">{scan.errorMessage}</p>
            )}
            {isScanActive(scan.status) && (
              <p className="text-xs text-muted-foreground">
                Czekam, aż skan zmieni status.
              </p>
            )}
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onOpen(scan)}
          >
            Wynik
          </Button>
        </div>
      ))}
    </div>
  );
}
