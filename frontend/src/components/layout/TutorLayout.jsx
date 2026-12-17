import { NavLink, Outlet } from 'react-router-dom';
import { CalendarDays, ClipboardCheck, GraduationCap, LogOut, UserCog, Wallet } from 'lucide-react';
import { useAuth } from '../../auth/AuthContext';

const links = [
  ['/tutor/jadwal', 'Jadwal', CalendarDays],
  ['/tutor/absensi', 'Absensi', ClipboardCheck],
  ['/tutor/pembayaran', 'Pembayaran', Wallet],
];

export default function TutorLayout() {
  const { user, logout } = useAuth();
  const initial = (user?.name || 'T').charAt(0).toUpperCase();

  async function handleLogout() {
    try {
      await logout();
    } catch (error) {
      window.alert(error.message || 'Tidak dapat logout. Periksa koneksi server lalu coba lagi.');
    }
  }

  return (
    <div className="min-h-screen text-slate-800">
      <header className="sticky top-3 z-20 mx-3 mt-3 max-w-5xl rounded-2xl border border-white bg-white px-3 py-2.5 shadow-[0_1px_2px_rgba(16,35,26,0.05)] sm:px-4 lg:mx-auto">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand-700 text-white">
              <GraduationCap size={19} />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold leading-tight text-slate-900">Guru Privat</p>
              <p className="truncate text-[11px] text-slate-600">Panel Tutor</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <NavLink
              to="/tutor/profil"
              aria-label="Pengaturan Profil"
              title="Pengaturan Profil"
              className={({ isActive }) => `inline-flex h-9 items-center gap-2 rounded-xl px-2.5 text-xs font-semibold transition-colors ${isActive ? 'bg-brand-700 text-white' : 'bg-canvas text-slate-700 hover:bg-brand-100'}`}
            >
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand-100 text-[11px] font-bold text-brand-800">{initial}</span>
              <UserCog size={15} className="shrink-0 sm:hidden" />
              <span className="hidden max-w-[140px] truncate sm:inline">{user?.name || 'Profil'}</span>
            </NavLink>
            <button
              type="button"
              onClick={handleLogout}
              aria-label="Keluar"
              title="Keluar"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-canvas px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-rose-50 hover:text-rose-700"
            >
              <LogOut size={15} /><span className="hidden sm:inline">Keluar</span>
            </button>
          </div>
        </div>

        <nav className="mt-2.5 grid grid-cols-3 gap-1.5 rounded-xl bg-canvas p-1" aria-label="Navigasi tutor">
          {links.map(([path, label, Icon]) => (
            <NavLink
              key={path}
              to={path}
              className={({ isActive }) => `inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl px-2 text-xs font-semibold transition-colors sm:text-sm ${isActive ? 'bg-brand-700 text-white shadow-sm' : 'text-slate-700 hover:bg-brand-100'}`}
            >
              <Icon size={16} className="shrink-0" />
              <span className="truncate">{label}</span>
            </NavLink>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-5xl px-3 pb-10 pt-4 sm:px-4 sm:pt-6">
        <Outlet />
      </main>
    </div>
  );
}
