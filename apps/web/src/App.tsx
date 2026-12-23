import { useEffect, useState, type FormEvent } from 'react';
import type { HealthResponse, TargetDto } from '@security-check/shared';
import {
  TARGET_DESCRIPTION_MAX_LENGTH,
  TARGET_TITLE_MAX_LENGTH,
} from '@security-check/shared';
import { toast } from 'sonner';
import { createTarget, deleteTarget, listTargets, updateTarget } from '@/api';
import { validateTargetEdit } from '@/lib/target-form';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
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
import { Separator } from '@/components/ui/separator';
import { Toaster } from '@/components/ui/sonner';
import { Textarea } from '@/components/ui/textarea';

function formatDate(value: string) {
  return new Date(value).toLocaleString('pl-PL');
}

function App() {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [healthError, setHealthError] = useState<string | null>(null);
  const [targets, setTargets] = useState<TargetDto[]>([]);
  const [listError, setListError] = useState<string | null>(null);
  const [baseUrl, setBaseUrl] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState<TargetDto | null>(null);
  const [editName, setEditName] = useState('');
  const [editUrl, setEditUrl] = useState('');
  const [editNotes, setEditNotes] = useState('');
  const [editError, setEditError] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<TargetDto | null>(null);
  const [deleting, setDeleting] = useState(false);

  async function refreshTargets() {
    try {
      const next = await listTargets();
      setTargets(next);
      setListError(null);
    } catch (error) {
      setListError(
        error instanceof Error ? error.message : 'Nie udało się wczytać celów',
      );
    }
  }

  useEffect(() => {
    void fetch('/api/health')
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        return (await response.json()) as HealthResponse;
      })
      .then(setHealth)
      .catch((err: unknown) => {
        setHealthError(err instanceof Error ? err.message : 'Unknown error');
      });

    void listTargets()
      .then((next) => {
        setTargets(next);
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

  async function onCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setFormError(null);

    try {
      const created = await createTarget({ baseUrl });
      setBaseUrl('');
      await refreshTargets();
      toast.success(`Dodano cel ${created.name}`);
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : 'Nie udało się dodać celu',
      );
    } finally {
      setSaving(false);
    }
  }

  function startEdit(target: TargetDto) {
    setEditing(target);
    setEditName(target.name);
    setEditUrl(target.baseUrl);
    setEditNotes(target.notes ?? '');
    setEditError(null);
  }

  async function onSaveEdit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing) {
      return;
    }

    const validationError = validateTargetEdit(editName, editNotes);
    if (validationError) {
      setEditError(validationError);
      return;
    }

    setSaving(true);
    setEditError(null);

    try {
      await updateTarget(editing.id, {
        name: editName,
        baseUrl: editUrl,
        notes: editNotes,
      });
      setEditing(null);
      await refreshTargets();
      toast.success('Zapisano zmiany celu');
    } catch (error) {
      setEditError(
        error instanceof Error ? error.message : 'Nie udało się zapisać zmian',
      );
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!pendingDelete) {
      return;
    }

    setDeleting(true);

    try {
      await deleteTarget(pendingDelete.id);
      if (editing?.id === pendingDelete.id) {
        setEditing(null);
      }
      toast.success(`Usunięto cel ${pendingDelete.name} z listy`);
      setPendingDelete(null);
      await refreshTargets();
    } catch (error) {
      setListError(
        error instanceof Error ? error.message : 'Nie udało się usunąć celu',
      );
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="min-h-svh bg-muted/40">
      <Toaster />
      <header className="border-b bg-background">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <div>
            <h1 className="font-heading text-xl font-medium">security-check</h1>
            <p className="text-sm text-muted-foreground">
              Panel celów do sprawdzenia
            </p>
          </div>
          <HealthBadge health={health} error={healthError} />
        </div>
      </header>

      <main className="mx-auto grid max-w-5xl gap-6 px-6 py-8">
        <Card>
          <CardHeader>
            <CardTitle>Dodaj cel</CardTitle>
            <CardDescription>
              Wystarczy adres. Nazwa weźmie się sama z domeny, notatkę dopiszesz
              później.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form
              className="grid gap-4"
              onSubmit={(event) => void onCreate(event)}
            >
              <div className="grid gap-2">
                <Label htmlFor="base-url">Adres</Label>
                <Input
                  id="base-url"
                  required
                  placeholder="https://sklep.example albo http://localhost:3000"
                  value={baseUrl}
                  onChange={(event) => setBaseUrl(event.target.value)}
                />
              </div>
              {formError && (
                <Alert variant="destructive">
                  <AlertTitle>Nie udało się dodać celu</AlertTitle>
                  <AlertDescription>{formError}</AlertDescription>
                </Alert>
              )}
              <div>
                <Button type="submit" disabled={saving}>
                  {saving ? 'Zapisuję…' : 'Dodaj'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Lista celów</CardTitle>
            <CardDescription>
              Zapisane aplikacje, które będziemy sprawdzać.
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
                    {target.notes && (
                      <p className="text-sm text-muted-foreground">
                        {target.notes}
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground">
                      Dodano: {formatDate(target.createdAt)}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => startEdit(target)}
                    >
                      Edytuj
                    </Button>
                    <Button
                      type="button"
                      variant="destructive"
                      onClick={() => setPendingDelete(target)}
                    >
                      Usuń
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </main>

      <Dialog
        open={editing !== null}
        onOpenChange={(open) => {
          if (!open) {
            setEditing(null);
          }
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edycja celu</DialogTitle>
            <DialogDescription>
              Możesz zmienić nazwę, adres i dopisać notatkę.
            </DialogDescription>
          </DialogHeader>
          <form
            className="grid gap-4"
            onSubmit={(event) => void onSaveEdit(event)}
          >
            <div className="grid gap-2">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="edit-name">Nazwa</Label>
                <span className="text-xs text-muted-foreground">
                  {editName.trim().length}/{TARGET_TITLE_MAX_LENGTH}
                </span>
              </div>
              <Input
                id="edit-name"
                required
                maxLength={TARGET_TITLE_MAX_LENGTH}
                value={editName}
                onChange={(event) => setEditName(event.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-url">Adres</Label>
              <Input
                id="edit-url"
                required
                value={editUrl}
                onChange={(event) => setEditUrl(event.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="edit-notes">Notatka</Label>
                <span className="text-xs text-muted-foreground">
                  {editNotes.trim().length}/{TARGET_DESCRIPTION_MAX_LENGTH}
                </span>
              </div>
              <Textarea
                id="edit-notes"
                rows={3}
                maxLength={TARGET_DESCRIPTION_MAX_LENGTH}
                value={editNotes}
                onChange={(event) => setEditNotes(event.target.value)}
              />
            </div>
            {editError && (
              <Alert variant="destructive">
                <AlertTitle>Nie udało się zapisać zmian</AlertTitle>
                <AlertDescription>{editError}</AlertDescription>
              </Alert>
            )}
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditing(null)}
              >
                Anuluj
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? 'Zapisuję…' : 'Zapisz'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog
        open={pendingDelete !== null}
        onOpenChange={(open) => {
          if (!open) {
            setPendingDelete(null);
          }
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Usunąć cel z listy?</DialogTitle>
            <DialogDescription>
              {pendingDelete
                ? `${pendingDelete.name} zniknie z panelu. Rekord zostanie w bazie razem z przyszłą historią skanów.`
                : 'Cel zniknie z panelu, ale zostanie w bazie.'}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setPendingDelete(null)}
            >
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
    </div>
  );
}

function HealthBadge({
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

export default App;
