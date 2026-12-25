import { useState } from 'react';
import type { TargetDto } from '@security-check/shared';
import { toast } from 'sonner';
import { deleteTarget } from '@/api';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

export function TargetDeleteDialog({
  target,
  onClose,
  onDeleted,
}: {
  target: TargetDto | null;
  onClose: () => void;
  onDeleted: () => Promise<void> | void;
}) {
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function confirmDelete() {
    if (!target) {
      return;
    }

    setDeleting(true);
    setError(null);

    try {
      await deleteTarget(target.id);
      toast.success(`Usunięto cel ${target.name} z listy`);
      onClose();
      await onDeleted();
    } catch (deleteError) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : 'Nie udało się usunąć celu',
      );
    } finally {
      setDeleting(false);
    }
  }

  return (
    <Dialog
      open={target !== null}
      onOpenChange={(open) => {
        if (!open) {
          onClose();
        }
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Usunąć cel z listy?</DialogTitle>
          <DialogDescription>
            {target
              ? `${target.name} zniknie z panelu. Rekord zostanie w bazie razem z historią skanów.`
              : 'Cel zniknie z panelu, ale zostanie w bazie.'}
          </DialogDescription>
        </DialogHeader>
        {error && <p className="text-sm text-destructive">{error}</p>}
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose}>
            Anuluj
          </Button>
          <Button
            type="button"
            variant="destructive"
            disabled={deleting}
            onClick={() => void confirmDelete()}
          >
            {deleting ? 'Usuwam…' : 'Usuń'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
