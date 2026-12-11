import { Navigate, Route, Routes } from 'react-router-dom';
import { AuthPage, ProfilePage } from '../../features/auth';
import { DashboardPage } from '../../features/dashboard';
import { ExamPage } from '../../features/exam';
import { HistoryPage } from '../../features/history';
import { SimulationPage } from '../../features/packages';
import { PracticePage } from '../../features/practice';
import { ResultPage } from '../../features/results';
import { ExamLayout } from '../layouts/ExamLayout';
import { MainLayout } from '../layouts/MainLayout';

export function AppRouter() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/latihan" element={<PracticePage />} />
        <Route path="/simulasi" element={<SimulationPage />} />
        <Route path="/riwayat" element={<HistoryPage />} />
        <Route path="/profil" element={<ProfilePage />} />
        <Route path="/masuk" element={<AuthPage />} />
        <Route path="/hasil/:id" element={<ResultPage />} />
        <Route path="/pembahasan/:id" element={<ResultPage />} />
      </Route>

      <Route element={<ExamLayout />}>
        <Route path="/ujian/:id" element={<ExamPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
