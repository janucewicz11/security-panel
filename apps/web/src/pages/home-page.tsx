import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';
import { createTarget } from '@/api';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export function HomePage() {
  const navigate = useNavigate();
  const [baseUrl, setBaseUrl] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function onCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setFormError(null);

    try {
      const created = await createTarget({ baseUrl });
      setBaseUrl('');
      toast.success(`Dodano cel ${created.name}`);
      void navigate('/targets');
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : 'Nie udało się dodać celu',
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Dodaj cel</CardTitle>
        <CardDescription>
          Wystarczy adres. Nazwa weźmie się sama z domeny, notatkę dopiszesz
          później.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form className="grid gap-4" onSubmit={(event) => void onCreate(event)}>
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
  );
}
