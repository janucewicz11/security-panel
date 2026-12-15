import { useEffect, useState } from 'react';
import type { HealthResponse } from '@security-check/shared';
import './App.css';

function App() {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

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
        setError(err instanceof Error ? err.message : 'Unknown error');
      });
  }, []);

  return (
    <main className="page">
      <h1>security-check</h1>
      <p>Panel skanera (init)</p>

      <section className="card">
        <h2>API health</h2>
        {error && <p className="error">API offline: {error}</p>}
        {!error && !health && <p>Sprawdzam…</p>}
        {health && (
          <pre>{JSON.stringify(health, null, 2)}</pre>
        )}
      </section>
    </main>
  );
}

export default App;
