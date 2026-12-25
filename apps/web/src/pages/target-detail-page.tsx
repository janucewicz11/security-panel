import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router';
import type { ScanDto, TargetDto } from '@security-check/shared';
import { toast } from 'sonner';
import { createScan, getScan, getTarget, listTargetScans } from '@/api';
import { ScanResultDialog } from '@/components/scan-result-dialog';
import { ScanStatusBadge, TargetScanHistory } from '@/components/target-scans';
import { formatDate } from '@/lib/format-date';
import { isScanActive, latestScan } from '@/lib/scan-status';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button, buttonVariants } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

export function TargetDetailPage() {
  const { id } = useParams();
  const [target, setTarget] = useState<TargetDto | null>(null);
  const [scans, setScans] = useState<ScanDto[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);
  const [selectedScan, setSelectedScan] = useState<ScanDto | null>(null);
  const pollTimers = useRef<Record<string, number>>({});
  const watchedScans = useRef(new Set<string>());

  function upsertScan(scan: ScanDto) {
    setScans((current) => {
      const next = [scan, ...current.filter((item) => item.id !== scan.id)];
      next.sort((left, right) => right.createdAt.localeCompare(left.createdAt));
      return next;
    });
    setSelectedScan((current) => (current?.id === scan.id ? scan : current));
  }

  function stopWatching(scanId: string) {
    const timer = pollTimers.current[scanId];
    if (timer) {
      window.clearTimeout(timer);
      delete pollTimers.current[scanId];
    }
    watchedScans.current.delete(scanId);
  }

  async function watchScan(scanId: string, openWhenDone: boolean) {
    if (watchedScans.current.has(scanId) && !openWhenDone) {
      return;
    }

    watchedScans.current.add(scanId);

    try {
      const scan = await getScan(scanId);
      upsertScan(scan);

      if (isScanActive(scan.status)) {
        pollTimers.current[scanId] = window.setTimeout(() => {
          watchedScans.current.delete(scanId);
          void watchScan(scanId, openWhenDone);
        }, 300);
        return;
      }

      stopWatching(scanId);
      if (openWhenDone) {
        setSelectedScan(scan);
      }
    } catch (watchError) {
      stopWatching(scanId);
      setError(
        watchError instanceof Error
          ? watchError.message
          : 'Nie udało się odczytać statusu skanu',
      );
    }
  }

  useEffect(() => {
    const timers = pollTimers.current;

    if (!id) {
      return;
    }

    void Promise.all([getTarget(id), listTargetScans(id)])
      .then(([nextTarget, nextScans]) => {
        setTarget(nextTarget);
        setScans(nextScans);
        setError(null);

        for (const scan of nextScans) {
          if (isScanActive(scan.status)) {
            void watchScan(scan.id, false);
          }
        }
      })
      .catch((loadError: unknown) => {
        setError(
          loadError instanceof Error
            ? loadError.message
            : 'Nie udało się wczytać celu',
        );
      });

    return () => {
      for (const timer of Object.values(timers)) {
        window.clearTimeout(timer);
      }
    };
    // Load when the target id in the URL changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function onStartScan() {
    if (!target) {
      return;
    }

    setStarting(true);
    setError(null);

    try {
      const scan = await createScan(target.id);
      upsertScan(scan);
      toast.success(`Zlecono skan celu ${target.name}`);
      void watchScan(scan.id, true);
    } catch (scanError) {
      setError(
        scanError instanceof Error
          ? scanError.message
          : 'Nie udało się zlecić skanu',
      );
    } finally {
      setStarting(false);
    }
  }

  const currentScan = latestScan(scans);
  const scanBusy =
    starting || (currentScan !== null && isScanActive(currentScan.status));

  if (error && !target) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Nie udało się otworzyć celu</AlertTitle>
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }

  if (!target) {
    return <p className="text-sm text-muted-foreground">Wczytuję cel…</p>;
  }

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between gap-4">
            <div className="grid gap-1">
              <div className="flex items-center gap-2">
                <CardTitle>{target.name}</CardTitle>
                {currentScan && <ScanStatusBadge status={currentScan.status} />}
              </div>
              <CardDescription>{target.baseUrl}</CardDescription>
              {target.notes && (
                <p className="text-sm text-muted-foreground">{target.notes}</p>
              )}
              <p className="text-xs text-muted-foreground">
                Dodano: {formatDate(target.createdAt)}
              </p>
            </div>
            <div className="flex gap-2">
              <Link
                to="/targets"
                className={buttonVariants({ variant: 'outline' })}
              >
                Wróć do listy
              </Link>
              <Button
                type="button"
                disabled={scanBusy}
                onClick={() => void onStartScan()}
              >
                {scanBusy ? 'Skanuję…' : 'Skanuj'}
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="grid gap-4">
          {error && (
            <Alert variant="destructive">
              <AlertTitle>Błąd celu</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          <TargetScanHistory
            scans={scans}
            onOpen={(scan) => setSelectedScan(scan)}
          />
        </CardContent>
      </Card>

      <ScanResultDialog
        scan={selectedScan}
        onClose={() => setSelectedScan(null)}
      />
    </>
  );
}
