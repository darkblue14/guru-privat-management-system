import { BrowserRouter, Routes, Route } from 'react-router-dom';
import AppLayout from './components/layout/AppLayout';
import DashboardPage from './pages/DashboardPage';
import AbsensiPage from './pages/AbsensiPage';
import PembayaranPage from './pages/PembayaranPage';
import RiwayatPage from './pages/RiwayatPage';
import MasterPage from './pages/MasterPage';
import PlaceholderPage from './pages/PlaceholderPage';
import EstimasiTarifPage from './pages/EstimasiTarifPage';
export default function App(){return <BrowserRouter><Routes><Route element={<AppLayout/>}><Route index element={<DashboardPage/>}/><Route path="absensi" element={<AbsensiPage/>}/><Route path="pembayaran" element={<PembayaranPage/>}/><Route path="riwayat" element={<RiwayatPage/>}/><Route path="master/:kind" element={<MasterPage/>}/><Route path="master" element={<MasterPage/>}/><Route path="estimasi-tarif" element={<EstimasiTarifPage/>}/><Route path="lainnya" element={<PlaceholderPage title="Menu Lainnya" description="Akses riwayat, master data, dan pengaturan aplikasi."/>}/></Route></Routes></BrowserRouter>}
