import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import { AppShell } from '@/components/app-shell';
import { HomePage } from '@/pages/home-page';
import { TargetDetailPage } from '@/pages/target-detail-page';
import { TargetsPage } from '@/pages/targets-page';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppShell />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/targets" element={<TargetsPage />} />
          <Route path="/targets/:id" element={<TargetDetailPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
