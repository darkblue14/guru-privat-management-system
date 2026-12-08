import { NavLink, Outlet } from 'react-router-dom';
import { CalendarDays, ClipboardCheck, GraduationCap, LogOut } from 'lucide-react';
import { useAuth } from '../../auth/AuthContext';

const links = [
  ['/tutor/jadwal', 'Jadwal', CalendarDays],
  ['/tutor/absensi', 'Absensi', ClipboardCheck],
];

export default function TutorLayout() {
  const { user, logout } = useAuth();

  async function handleLogout() {
    try {
      await logout();
    } catch (error) {
      window.alert(error.message || 'Tidak dapat logout. Periksa koneksi server lalu coba lagi.');
    }
  }

  return <div className="min-h-screen text-slate-800">
    <header className="sticky top-0 z-20 border-b border-white/70 bg-white/75 shadow-sm backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white"><GraduationCap size={22} /></div>
          <div><p className="font-bold tracking-tight">Guru Privat</p><p className="text-[11px] text-slate-500">Panel Tutor</p></div>
        </div>
        <div className="flex items-center gap-3">
          <span className="hidden text-sm text-slate-600 sm:block">{user?.name}</span>
          <button type="button" onClick={handleLogout} className="inline-flex min-h-10 items-center gap-2 rounded-xl px-3 text-sm font-semibold text-slate-600 hover:bg-rose-50 hover:text-rose-700">
            <LogOut size={16} /><span className="hidden sm:inline">Keluar</span>
          </button>
        </div>
      </div>
      <nav className="mx-auto flex max-w-5xl gap-2 px-4 pb-3 sm:px-6" aria-label="Navigasi tutor">
        {links.map(([path, label, Icon]) => <NavLink
          key={path}
          to={path}
          className={({ isActive }) => `inline-flex min-h-10 items-center gap-2 rounded-xl px-4 text-sm font-semibold ${isActive ? 'bg-blue-700 text-white' : 'text-slate-600 hover:bg-blue-50'}`}
        >
          <Icon size={17} />{label}
        </NavLink>)}
      </nav>
    </header>
    <main className="mx-auto max-w-5xl px-4 py-6 pb-10 sm:px-6 sm:py-8"><Outlet /></main>
  </div>;
}
