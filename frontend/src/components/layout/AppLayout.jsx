import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  CalendarDays,
  ClipboardCheck,
  GraduationCap,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  MoreHorizontal,
  Tags,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../../auth/AuthContext';

const mainNav = [
  ['/', 'Dashboard', LayoutDashboard],
  ['/absensi', 'Absen', ClipboardCheck],
  ['/pembayaran', 'Bayar', Wallet],
  ['/estimasi-tarif', 'Tarif', Tags],
  ['/lainnya', 'Lainnya', MoreHorizontal],
];

const sideNav = [
  ['/', 'Dashboard', LayoutDashboard],
  ['/absensi', 'Absensi', ClipboardCheck],
  ['/pembayaran', 'Pembayaran', Wallet],
  ['/riwayat', 'Riwayat', History],
  ['/estimasi-tarif', 'Estimasi Tarif', Tags],
  ['/master/tutor', 'Tutor', Users],
  ['/master/siswa', 'Siswa', GraduationCap],
  ['/master/tarif', 'Master Tarif', Tags],
  ['/master/jadwal', 'Jadwal', CalendarDays],
];

export default function AppLayout() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const { user, logout } = useAuth();
  const title = sideNav.find(([path]) => path === location.pathname)?.[1] || 'Guru Privat';
  const initial = (user?.name || 'A').charAt(0).toUpperCase();

  async function handleLogout() {
    try {
      await logout();
    } catch (error) {
      window.alert(error.message || 'Tidak dapat logout. Periksa koneksi server lalu coba lagi.');
    }
  }

  const navClass = (isActive, mobile = false) => mobile
    ? `mb-1 flex items-center gap-3 rounded-xl px-3 py-3 text-sm ${isActive ? 'bg-gradient-to-r from-blue-600 to-indigo-600 font-semibold text-white' : 'text-slate-600 hover:bg-blue-50'}`
    : `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 ${isActive ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-900/15' : 'text-slate-600 hover:bg-white/80 hover:text-blue-800'}`;

  return <div className="min-h-screen text-slate-800">
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-[220px] border-r border-white/70 bg-white/70 shadow-[8px_0_30px_rgba(30,41,59,0.04)] backdrop-blur-xl lg:flex lg:flex-col">
      <div className="flex h-[76px] items-center gap-3 border-b border-blue-100/60 px-5">
        <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white shadow-lg shadow-blue-900/20"><GraduationCap size={22} /></div>
        <div><p className="font-bold tracking-tight">Guru Privat</p><p className="text-[11px] text-slate-500">Management System</p></div>
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5">
        {sideNav.map(([path, label, Icon]) => <NavLink key={path} to={path} end={path === '/'} className={({ isActive }) => navClass(isActive)}>
          <Icon size={18} />{label}
        </NavLink>)}
      </nav>
      <div className="border-t border-blue-100/60 p-4">
        <div className="rounded-xl border border-blue-100/70 bg-gradient-to-br from-blue-50/90 to-indigo-50/70 p-3">
          <p className="text-xs font-semibold">Panel Administrasi</p>
          <p className="mt-1 text-[11px] text-slate-500">Kelola aktivitas dan keuangan les.</p>
        </div>
      </div>
    </aside>

    <div className="lg:pl-[220px]">
      <header className="sticky top-0 z-20 flex h-[68px] items-center justify-between border-b border-white/70 bg-white/65 px-4 shadow-sm shadow-slate-900/[0.03] backdrop-blur-xl md:px-7">
        <div className="flex items-center gap-3">
          <button className="rounded-lg p-2 text-slate-500 transition hover:bg-blue-50 hover:text-blue-700 lg:hidden" onClick={() => setOpen(!open)} aria-label="Buka menu">
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
          <div className="grid h-9 w-9 place-items-center rounded-lg bg-gradient-to-br from-blue-600 to-indigo-700 text-white shadow-md shadow-blue-900/15 lg:hidden"><GraduationCap size={19} /></div>
          <div><p className="text-xs text-slate-400">Guru Privat / {title}</p><p className="text-sm font-semibold text-slate-800">Panel Operasional</p></div>
        </div>
        <div className="flex items-center gap-3">
          <span className="hidden text-xs text-slate-500 sm:block">{user?.name || 'Administrator'}</span>
          <div className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-sky-100 to-indigo-100 text-sm font-bold text-blue-800 ring-2 ring-white">{initial}</div>
          <button type="button" onClick={handleLogout} className="inline-flex items-center gap-1.5 rounded-lg px-2 py-2 text-xs font-semibold text-slate-600 transition hover:bg-rose-50 hover:text-rose-700" aria-label="Keluar" title="Keluar">
            <LogOut size={16} /><span className="hidden sm:inline">Keluar</span>
          </button>
        </div>
      </header>

      {open && <div className="fixed inset-0 z-40 bg-slate-900/30 backdrop-blur-sm lg:hidden" onClick={() => setOpen(false)}>
        <div className="h-full w-[280px] border-r border-white/60 bg-white/90 p-4 shadow-2xl backdrop-blur-xl" onClick={(event) => event.stopPropagation()}>
          <div className="mb-5 flex items-center justify-between"><b>Menu Navigasi</b><button onClick={() => setOpen(false)} aria-label="Tutup menu"><X size={20} /></button></div>
          {sideNav.map(([path, label, Icon]) => <NavLink onClick={() => setOpen(false)} key={path} to={path} end={path === '/'} className={({ isActive }) => navClass(isActive, true)}>
            <Icon size={18} />{label}
          </NavLink>)}
        </div>
      </div>}

      <main className="mx-auto max-w-[1500px] px-4 pb-28 pt-6 md:px-7 md:pt-7 lg:pb-10"><Outlet /></main>
    </div>

    <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-white/80 bg-white/75 px-1 pb-[env(safe-area-inset-bottom)] pt-2 shadow-[0_-8px_28px_rgba(30,41,59,0.06)] backdrop-blur-xl lg:hidden">
      {mainNav.map(([path, label, Icon]) => <NavLink key={path} to={path} end={path === '/'} className={({ isActive }) => `flex min-h-14 flex-col items-center justify-center gap-1 text-[10px] font-medium transition ${isActive ? 'text-blue-700' : 'text-slate-400'}`}>
        <Icon size={20} />{label}
      </NavLink>)}
    </nav>
  </div>;
}
