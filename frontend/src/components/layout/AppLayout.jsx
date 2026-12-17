import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  CalendarDays,
  ClipboardCheck,
  FileBarChart2,
  GraduationCap,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  Tags,
  Calculator,
  UserCog,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAuth } from '../../auth/AuthContext';

// Sitemap admin: Ringkasan (Dashboard & Laporan) + Operasional + Data Master + Akun
const menuGroups = [
  {
    label: 'Ringkasan',
    items: [
      ['/', 'Dashboard', LayoutDashboard],
      ['/laporan', 'Laporan', FileBarChart2],
    ],
  },
  {
    label: 'Operasional',
    items: [
      ['/absensi', 'Absensi', ClipboardCheck],
      ['/pembayaran', 'Pembayaran', Wallet],
      ['/riwayat', 'Riwayat', History],
      ['/estimasi-tarif', 'Estimasi Tarif', Calculator],
    ],
  },
  {
    label: 'Data Master',
    items: [
      ['/master/tutor', 'Tutor', Users],
      ['/master/siswa', 'Siswa', GraduationCap],
      ['/master/tarif', 'Tarif', Tags],
      ['/master/jadwal', 'Jadwal', CalendarDays],
    ],
  },
  {
    label: 'Akun',
    items: [
      ['/profil', 'Pengaturan Profil', UserCog],
    ],
  },
];

const allItems = menuGroups.flatMap((group) => group.items);

export default function AppLayout() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const { user, logout } = useAuth();
  const title = allItems.find(([path]) => path === location.pathname)?.[1] || 'Guru Privat';
  const initial = (user?.name || 'A').charAt(0).toUpperCase();

  useEffect(() => { setOpen(false); }, [location.pathname]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => { if (event.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  async function handleLogout() {
    try {
      await logout();
    } catch (error) {
      window.alert(error.message || 'Tidak dapat logout. Periksa koneksi server lalu coba lagi.');
    }
  }

  const navClass = (isActive) => `flex min-h-11 items-center gap-3 rounded-xl px-3.5 text-sm font-medium transition-colors ${isActive ? 'bg-brand-700 font-semibold text-white' : 'text-slate-700 hover:bg-brand-100'}`;

  const renderNav = () => (
    <nav className="flex-1 space-y-4 overflow-y-auto p-3" aria-label="Menu utama">
      {menuGroups.map((group) => (
        <div key={group.label}>
          <p className="mb-1 px-3.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">{group.label}</p>
          <div className="space-y-0.5">
            {group.items.map(([path, label, Icon]) => (
              <NavLink key={path} to={path} end={path === '/'} className={({ isActive }) => navClass(isActive)}>
                <Icon size={18} className="shrink-0" />
                <span className="truncate">{label}</span>
              </NavLink>
            ))}
          </div>
        </div>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen text-slate-800">
      {/* Sidebar tetap untuk desktop (>= lg) */}
      <aside className="fixed inset-y-3 left-3 z-30 hidden w-[236px] flex-col rounded-2xl border border-white bg-white shadow-[0_1px_3px_rgba(16,35,26,0.05)] lg:flex">
        <div className="flex h-16 items-center gap-3 border-b border-slate-100 px-4">
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand-700 text-white"><GraduationCap size={19} /></div>
          <div className="min-w-0">
            <p className="truncate text-sm font-extrabold tracking-tight text-slate-900">Guru Privat</p>
            <p className="truncate text-[11px] text-slate-600">Panel Admin</p>
          </div>
        </div>
        {renderNav()}
        <div className="border-t border-slate-100 p-3">
          <NavLink
            to="/profil"
            className="mb-1.5 flex items-center gap-2.5 rounded-xl px-2.5 py-2 transition-colors hover:bg-brand-50"
            title="Buka Pengaturan Profil"
          >
            <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand-100 text-xs font-bold text-brand-800">{initial}</div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-slate-800">{user?.name || 'Administrator'}</p>
              <p className="truncate text-[11px] text-slate-500">{user?.email || 'Admin'}</p>
            </div>
          </NavLink>
          <button type="button" onClick={handleLogout} className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3.5 text-sm font-medium text-rose-700 transition-colors hover:bg-rose-50">
            <LogOut size={18} />Keluar
          </button>
        </div>
      </aside>

      <div className="lg:pl-[260px]">
        {/* Header mobile & tablet saja (< lg); di desktop disembunyikan karena sidebar sudah aktif */}
        <header className="sticky top-3 z-20 mx-3 mt-3 flex h-14 items-center justify-between rounded-2xl border border-white bg-white px-2.5 pr-3 shadow-[0_1px_2px_rgba(16,35,26,0.05)] md:mx-4 lg:hidden">
          <div className="flex min-w-0 items-center gap-2.5">
            <button className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-canvas text-slate-700 hover:bg-brand-100" onClick={() => setOpen(true)} aria-label="Buka menu" aria-expanded={open}>
              <Menu size={20} />
            </button>
            <div className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-brand-700 text-white"><GraduationCap size={17} /></div>
            <p className="truncate text-sm font-bold text-slate-900">{title}</p>
          </div>
          <NavLink to="/profil" aria-label="Pengaturan Profil" title="Pengaturan Profil" className="flex items-center gap-2 rounded-xl p-1 hover:bg-brand-50">
            <span className="hidden text-xs font-medium text-slate-600 sm:block">{user?.name || 'Administrator'}</span>
            <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand-100 text-xs font-bold text-brand-800">{initial}</div>
          </NavLink>
        </header>

        {/* Drawer hamburger untuk mobile & tablet (< lg) */}
        {open && (
          <div className="fixed inset-0 z-40 bg-slate-900/40 lg:hidden" onClick={() => setOpen(false)}>
            <aside className="m-2 flex h-[calc(100%-1rem)] w-[280px] max-w-[85vw] flex-col rounded-2xl bg-white shadow-xl" onClick={(event) => event.stopPropagation()} role="dialog" aria-label="Menu navigasi">
              <div className="flex h-16 items-center justify-between border-b border-slate-100 px-4">
                <div className="flex items-center gap-2.5">
                  <div className="grid h-9 w-9 place-items-center rounded-xl bg-brand-700 text-white"><GraduationCap size={19} /></div>
                  <div><p className="text-sm font-bold">Guru Privat</p><p className="text-[11px] text-slate-600">Panel Admin</p></div>
                </div>
                <button className="grid h-10 w-10 place-items-center rounded-xl hover:bg-slate-100" onClick={() => setOpen(false)} aria-label="Tutup menu"><X size={20} /></button>
              </div>
              {renderNav()}
              <div className="border-t border-slate-100 p-3">
                <p className="mb-2 truncate px-3.5 text-xs text-slate-600">{user?.name || 'Administrator'}</p>
                <button type="button" onClick={handleLogout} className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3.5 text-sm font-medium text-rose-700 hover:bg-rose-50">
                  <LogOut size={18} />Keluar
                </button>
              </div>
            </aside>
          </div>
        )}

        <main className="mx-auto max-w-[1440px] px-3 pb-10 pt-4 md:px-4 md:pt-5 lg:px-6 lg:pt-6"><Outlet /></main>
      </div>
    </div>
  );
}
