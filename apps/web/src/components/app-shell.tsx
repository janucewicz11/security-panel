import { useEffect, useState } from 'react';
import { NavLink, Outlet } from 'react-router';
import type { HealthResponse } from '@security-check/shared';
import { HealthBadge } from '@/components/health-badge';
import { buttonVariants } from '@/components/ui/button';
import { Toaster } from '@/components/ui/sonner';
import { cn } from 'cn';

export function AppShell() {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [healthError, setHealthError] = useState<string | null>(null);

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
  }, []);

  return (
    <div className="min-h-svh bg-muted/40">
      <Toaster />
      <header className="border-b bg-background">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-6 py-4">
          <div className="flex items-center gap-4">
            <h1 className="font-heading text-xl font-medium">security-check</h1>
            <nav className="flex items-center gap-2">
              <NavLink
                to="/"
                end
                className={({ isActive }) =>
                  cn(
                    buttonVariants({
                      variant: isActive ? 'default' : 'outline',
                    }),
                  )
                }
              >
                Scan
              </NavLink>
              <NavLink
                to="/targets"
                className={({ isActive }) =>
                  cn(
                    buttonVariants({
                      variant: isActive ? 'default' : 'outline',
                    }),
                  )
                }
              >
                Wykonane skany
              </NavLink>
            </nav>
          </div>
          <HealthBadge health={health} error={healthError} />
        </div>
      </header>
      <main className="mx-auto grid max-w-5xl gap-6 px-6 py-8">
        <Outlet />
      </main>
    </div>
  );
}
