import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import type { TargetDto } from '@security-check/shared';
import { listTargetScans, listTargets } from '@/api';
import { TargetDeleteDialog } from '@/components/target-delete-dialog';
import { TargetEditDialog } from '@/components/target-edit-dialog';
import { formatDate } from '@/lib/format-date';
import { latestScan } from '@/lib/scan-status';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button, buttonVariants } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';

type TargetListItem = TargetDto & {
  lastScanAt: string | null;
};

export function TargetsPage() {
  const [targets, setTargets] = useState<TargetListItem[]>([]);
  const [listError, setListError] = useState<string | null>(null);
  const [editing, setEditing] = useState<TargetDto | null>(null);
  const [pendingDelete, setPendingDelete] = useState<TargetDto | null>(null);

  async function loadTargets() {
    try {
      const nextTargets = await listTargets();
      const withLastScan = await Promise.all(
        nextTargets.map(async (target) => {
          const scans = await listTargetScans(target.id);
          return {
            ...target,
            lastScanAt: latestScan(scans)?.createdAt ?? null,
          };
        }),
      );
      setTargets(withLastScan);
      setListError(null);
    } catch (error) {
      setListError(
        error instanceof Error ? error.message : 'Nie udało się wczytać celów',
      );
    }
  }

  useEffect(() => {
    void listTargets()
      .then(async (nextTargets) => {
        const withLastScan = await Promise.all(
          nextTargets.map(async (target) => {
            const scans = await listTargetScans(target.id);
            return {
              ...target,
              lastScanAt: latestScan(scans)?.createdAt ?? null,
            };
          }),
        );
        setTargets(withLastScan);
        setListError(null);
      })
      .catch((error: unknown) => {
        setListError(
          error instanceof Error
            ? error.message
            : 'Nie udało się wczytać celów',
        );
      });
  }, []);

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Wykonane skany</CardTitle>
          <CardDescription>
            Lista celów. Historię i raport zobaczysz po otwarciu konkretnego
            celu.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          {listError && (
            <Alert variant="destructive">
              <AlertTitle>Błąd listy</AlertTitle>
              <AlertDescription>{listError}</AlertDescription>
            </Alert>
          )}
          {targets.length === 0 && !listError && (
            <p className="text-sm text-muted-foreground">
              Nie ma jeszcze żadnego celu.
            </p>
          )}
          {targets.map((target, index) => (
            <div key={target.id} className="grid gap-4">
              {index > 0 && <Separator />}
              <div className="flex items-start justify-between gap-4">
                <div className="grid gap-1">
                  <p className="font-medium">{target.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {target.baseUrl}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Ostatni skan:{' '}
                    {target.lastScanAt ? formatDate(target.lastScanAt) : 'brak'}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Link
                    to={`/targets/${target.id}`}
                    className={buttonVariants()}
                  >
                    Open
                  </Link>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setEditing(target)}
                  >
                    Edit
                  </Button>
                  <Button
                    type="button"
                    variant="destructive"
                    onClick={() => setPendingDelete(target)}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <TargetEditDialog
        target={editing}
        onClose={() => setEditing(null)}
        onSaved={loadTargets}
      />
      <TargetDeleteDialog
        target={pendingDelete}
        onClose={() => setPendingDelete(null)}
        onDeleted={loadTargets}
      />
    </>
  );
}
