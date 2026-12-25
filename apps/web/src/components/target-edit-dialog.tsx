import { useState, type FormEvent } from 'react';
import type { TargetDto } from '@security-check/shared';
import {
  TARGET_DESCRIPTION_MAX_LENGTH,
  TARGET_TITLE_MAX_LENGTH,
} from '@security-check/shared';
import { toast } from 'sonner';
import { updateTarget } from '@/api';
import { validateTargetEdit } from '@/lib/target-form';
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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

export function TargetEditDialog({
  target,
  onClose,
  onSaved,
}: {
  target: TargetDto | null;
  onClose: () => void;
  onSaved: () => Promise<void> | void;
}) {
  return (
    <Dialog
      open={target !== null}
      onOpenChange={(open) => {
        if (!open) {
          onClose();
        }
      }}
    >
      {target && (
        <TargetEditForm
          key={target.id}
          target={target}
          onClose={onClose}
          onSaved={onSaved}
        />
      )}
    </Dialog>
  );
}

function TargetEditForm({
  target,
  onClose,
  onSaved,
}: {
  target: TargetDto;
  onClose: () => void;
  onSaved: () => Promise<void> | void;
}) {
  const [name, setName] = useState(target.name);
  const [baseUrl, setBaseUrl] = useState(target.baseUrl);
  const [notes, setNotes] = useState(target.notes ?? '');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function onSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const validationError = validateTargetEdit(name, notes);
    if (validationError) {
      setError(validationError);
      return;
    }

    setSaving(true);
    setError(null);

    try {
      await updateTarget(target.id, {
        name,
        baseUrl,
        notes,
      });
      toast.success('Zapisano zmiany celu');
      onClose();
      await onSaved();
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : 'Nie udało się zapisać zmian',
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <DialogContent className="sm:max-w-md">
      <DialogHeader>
        <DialogTitle>Edycja celu</DialogTitle>
        <DialogDescription>
          Możesz zmienić nazwę, adres i dopisać notatkę.
        </DialogDescription>
      </DialogHeader>
      <form className="grid gap-4" onSubmit={(event) => void onSave(event)}>
        <div className="grid gap-2">
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor="edit-name">Nazwa</Label>
            <span className="text-xs text-muted-foreground">
              {name.trim().length}/{TARGET_TITLE_MAX_LENGTH}
            </span>
          </div>
          <Input
            id="edit-name"
            required
            maxLength={TARGET_TITLE_MAX_LENGTH}
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="edit-url">Adres</Label>
          <Input
            id="edit-url"
            required
            value={baseUrl}
            onChange={(event) => setBaseUrl(event.target.value)}
          />
        </div>
        <div className="grid gap-2">
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor="edit-notes">Notatka</Label>
            <span className="text-xs text-muted-foreground">
              {notes.trim().length}/{TARGET_DESCRIPTION_MAX_LENGTH}
            </span>
          </div>
          <Textarea
            id="edit-notes"
            rows={3}
            maxLength={TARGET_DESCRIPTION_MAX_LENGTH}
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
          />
        </div>
        {error && (
          <Alert variant="destructive">
            <AlertTitle>Nie udało się zapisać zmian</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose}>
            Anuluj
          </Button>
          <Button type="submit" disabled={saving}>
            {saving ? 'Zapisuję…' : 'Zapisz'}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  );
}
