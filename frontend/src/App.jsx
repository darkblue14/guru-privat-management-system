import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import AppLayout from './components/layout/AppLayout';
import TutorLayout from './components/layout/TutorLayout';
import { AuthProvider } from './auth/AuthContext';
import RequireAuth from './auth/RequireAuth';
import { PageSkeleton } from './components/ui';
import LoginPage from './pages/LoginPage';

// Halaman dimuat per kebutuhan (code-splitting) agar muatan awal lebih ringan di HP
const AbsensiPage = lazy(() => import('./pages/AbsensiPage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const LaporanPage = lazy(() => import('./pages/LaporanPage'));
const EstimasiTarifPage = lazy(() => import('./pages/EstimasiTarifPage'));
const MasterPage = lazy(() => import('./pages/MasterPage'));
const PembayaranPage = lazy(() => import('./pages/PembayaranPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const RiwayatPage = lazy(() => import('./pages/RiwayatPage'));
const TutorAttendancePage = lazy(() => import('./pages/TutorAttendancePage'));
const TutorRegistrationPage = lazy(() => import('./pages/TutorRegistrationPage'));
const TutorPaymentPage = lazy(() => import('./pages/TutorPaymentPage'));
const TutorSchedulePage = lazy(() => import('./pages/TutorSchedulePage'));

export default function App() {
  return <BrowserRouter>
    <AuthProvider>
      <Suspense fallback={<div className="mx-auto max-w-[1280px] p-4"><PageSkeleton /></div>}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register/tutor" element={<TutorRegistrationPage />} />
          <Route element={<RequireAuth roles={['ADMIN']} />}>
            <Route element={<AppLayout />}>
              <Route index element={<DashboardPage />} />
              <Route path="laporan" element={<LaporanPage />} />
              <Route path="absensi" element={<AbsensiPage />} />
              <Route path="pembayaran" element={<PembayaranPage />} />
              <Route path="riwayat" element={<RiwayatPage />} />
              <Route path="master/:kind" element={<MasterPage />} />
              <Route path="master" element={<MasterPage />} />
              <Route path="estimasi-tarif" element={<EstimasiTarifPage />} />
              <Route path="profil" element={<ProfilePage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Route>
          <Route element={<RequireAuth roles={['TUTOR']} />}>
            <Route element={<TutorLayout />}>
              <Route path="tutor" element={<Navigate to="/tutor/jadwal" replace />} />
              <Route path="tutor/jadwal" element={<TutorSchedulePage />} />
              <Route path="tutor/absensi" element={<TutorAttendancePage />} />
              <Route path="tutor/pembayaran" element={<TutorPaymentPage />} />
              <Route path="tutor/profil" element={<ProfilePage />} />
              <Route path="tutor/*" element={<Navigate to="/tutor/jadwal" replace />} />
            </Route>
          </Route>
        </Routes>
      </Suspense>
    </AuthProvider>
  </BrowserRouter>;
}
