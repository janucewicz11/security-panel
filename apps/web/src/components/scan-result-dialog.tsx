import type { ScanDto } from '@security-check/shared';
import { ScanStatusBadge } from '@/components/target-scans';
import { formatDate } from '@/lib/format-date';
import { isScanActive, scanStatusLabel } from '@/lib/scan-status';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

export function ScanResultDialog({
  scan,
  onClose,
}: {
  scan: ScanDto | null;
  onClose: () => void;
}) {
  return (
    <Dialog
      open={scan !== null}
      onOpenChange={(open) => {
        if (!open) {
          onClose();
        }
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Wynik skanu</DialogTitle>
          <DialogDescription>
            {scan
              ? `Status: ${scanStatusLabel(scan.status)}`
              : 'Szczegóły wybranego skanu.'}
          </DialogDescription>
        </DialogHeader>
        {scan && (
          <div className="grid gap-3 text-sm">
            <div className="flex items-center gap-2">
              <ScanStatusBadge status={scan.status} />
              <span className="text-muted-foreground">
                {formatDate(scan.createdAt)}
              </span>
            </div>
            {scan.startedAt && <p>Start: {formatDate(scan.startedAt)}</p>}
            {scan.finishedAt && <p>Koniec: {formatDate(scan.finishedAt)}</p>}
            {scan.status === 'completed' && (
              <p>
                {`Znalezione problemy: ${scan.summary?.findingsCount ?? 0}. Na razie skan może nic nie wykrywać.`}
              </p>
            )}
            {scan.status === 'failed' && (
              <Alert variant="destructive">
                <AlertTitle>Skan się nie udał</AlertTitle>
                <AlertDescription>
                  {scan.errorMessage ?? 'Brak szczegółów błędu.'}
                </AlertDescription>
              </Alert>
            )}
            {isScanActive(scan.status) && (
              <p className="text-muted-foreground">
                Skan jeszcze trwa. Status odświeża się sam.
              </p>
            )}
          </div>
        )}
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose}>
            Zamknij
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
