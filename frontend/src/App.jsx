import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import AppLayout from './components/layout/AppLayout';
import TutorLayout from './components/layout/TutorLayout';
import { AuthProvider } from './auth/AuthContext';
import RequireAuth from './auth/RequireAuth';
import AbsensiPage from './pages/AbsensiPage';
import DashboardPage from './pages/DashboardPage';
import EstimasiTarifPage from './pages/EstimasiTarifPage';
import LoginPage from './pages/LoginPage';
import MasterPage from './pages/MasterPage';
import PembayaranPage from './pages/PembayaranPage';
import PlaceholderPage from './pages/PlaceholderPage';
import RiwayatPage from './pages/RiwayatPage';
import TutorAttendancePage from './pages/TutorAttendancePage';
import TutorRegistrationPage from './pages/TutorRegistrationPage';
import TutorSchedulePage from './pages/TutorSchedulePage';

export default function App() {
  return <BrowserRouter>
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register/tutor" element={<TutorRegistrationPage />} />
        <Route element={<RequireAuth roles={['ADMIN']} />}>
          <Route element={<AppLayout />}>
            <Route index element={<DashboardPage />} />
            <Route path="absensi" element={<AbsensiPage />} />
            <Route path="pembayaran" element={<PembayaranPage />} />
            <Route path="riwayat" element={<RiwayatPage />} />
            <Route path="master/:kind" element={<MasterPage />} />
            <Route path="master" element={<MasterPage />} />
            <Route path="estimasi-tarif" element={<EstimasiTarifPage />} />
            <Route path="lainnya" element={<PlaceholderPage title="Menu Lainnya" description="Akses riwayat, master data, dan pengaturan aplikasi." />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Route>
        <Route element={<RequireAuth roles={['TUTOR']} />}>
          <Route element={<TutorLayout />}>
            <Route path="tutor" element={<Navigate to="/tutor/jadwal" replace />} />
            <Route path="tutor/jadwal" element={<TutorSchedulePage />} />
            <Route path="tutor/absensi" element={<TutorAttendancePage />} />
            <Route path="tutor/*" element={<Navigate to="/tutor/jadwal" replace />} />
          </Route>
        </Route>
      </Routes>
    </AuthProvider>
  </BrowserRouter>;
}
