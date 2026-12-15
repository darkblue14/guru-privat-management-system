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
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAuth } from '../../auth/AuthContext';

// Sitemap admin: Ringkasan (Dashboard & Laporan) + Operasional + Data Master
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

  const navClass = (isActive) => `flex min-h-11 items-center gap-3 rounded-2xl px-4 text-sm font-medium transition-colors ${isActive ? 'bg-brand-700 font-semibold text-white' : 'text-slate-700 hover:bg-brand-100'}`;

  const renderNav = () => (
    <nav className="flex-1 space-y-4 overflow-y-auto p-3" aria-label="Menu utama">
      {menuGroups.map((group) => (
        <div key={group.label}>
          <p className="mb-1 px-4 text-[11px] font-semibold uppercase tracking-wider text-slate-500">{group.label}</p>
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
      {/* Sidebar tetap untuk desktop (>= lg) agar ruang horizontal termanfaatkan */}
      <aside className="fixed inset-y-3 left-3 z-30 hidden w-[236px] flex-col rounded-4xl border border-white bg-white shadow-[0_1px_3px_rgba(16,35,26,0.05)] lg:flex">
        <div className="flex h-16 items-center gap-3 px-5">
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-700 text-white"><GraduationCap size={19} /></div>
          <div className="min-w-0">
            <p className="truncate text-sm font-extrabold tracking-tight text-slate-900">Guru Privat</p>
            <p className="truncate text-[11px] text-slate-600">Panel Admin</p>
          </div>
        </div>
        {renderNav()}
        <div className="border-t border-slate-100 p-3">
          <div className="mb-2 flex items-center gap-2.5 px-3 py-1">
            <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand-100 text-xs font-bold text-brand-800">{initial}</div>
            <p className="min-w-0 truncate text-xs font-semibold text-slate-700">{user?.name || 'Administrator'}</p>
          </div>
          <button type="button" onClick={handleLogout} className="flex min-h-11 w-full items-center gap-3 rounded-2xl px-4 text-sm font-medium text-rose-700 transition-colors hover:bg-rose-50">
            <LogOut size={18} />Keluar
          </button>
        </div>
      </aside>

      <div className="lg:pl-[260px]">
        {/* Header melayang: di mobile/tablet pakai tombol hamburger, di desktop ringkas */}
        <header className="sticky top-3 z-20 mx-3 mt-3 flex h-16 max-w-[1440px] items-center justify-between rounded-full border border-white bg-white px-2.5 pr-3.5 shadow-[0_1px_2px_rgba(16,35,26,0.04)] md:mx-4 lg:mx-6 lg:px-5">
          <div className="flex min-w-0 items-center gap-3">
            <button className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-canvas text-slate-700 hover:bg-brand-100 lg:hidden" onClick={() => setOpen(true)} aria-label="Buka menu" aria-expanded={open}>
              <Menu size={22} />
            </button>
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-700 text-white lg:hidden"><GraduationCap size={19} /></div>
            <p className="truncate text-sm font-bold text-slate-900 lg:text-base">{title}</p>
          </div>
          <div className="flex items-center gap-2.5">
            <span className="hidden text-xs font-medium text-slate-600 sm:block">{user?.name || 'Administrator'}</span>
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-100 text-sm font-bold text-brand-800">{initial}</div>
          </div>
        </header>

        {/* Drawer hamburger untuk mobile & tablet (< lg) */}
        {open && (
          <div className="fixed inset-0 z-40 bg-slate-900/40 lg:hidden" onClick={() => setOpen(false)}>
            <aside className="m-2 flex h-[calc(100%-1rem)] w-[290px] max-w-[85vw] flex-col rounded-4xl bg-white shadow-xl" onClick={(event) => event.stopPropagation()} role="dialog" aria-label="Menu navigasi">
              <div className="flex h-16 items-center justify-between px-5">
                <div className="flex items-center gap-3">
                  <div className="grid h-9 w-9 place-items-center rounded-full bg-brand-700 text-white"><GraduationCap size={19} /></div>
                  <div><p className="text-sm font-bold">Guru Privat</p><p className="text-[11px] text-slate-600">Panel Admin</p></div>
                </div>
                <button className="grid h-11 w-11 place-items-center rounded-full hover:bg-slate-100" onClick={() => setOpen(false)} aria-label="Tutup menu"><X size={20} /></button>
              </div>
              {renderNav()}
              <div className="border-t border-slate-100 p-3">
                <p className="mb-2 truncate px-4 text-xs text-slate-600">{user?.name || 'Administrator'}</p>
                <button type="button" onClick={handleLogout} className="flex min-h-11 w-full items-center gap-3 rounded-2xl px-4 text-sm font-medium text-rose-700 hover:bg-rose-50">
                  <LogOut size={18} />Keluar
                </button>
              </div>
            </aside>
          </div>
        )}

        <main className="mx-auto max-w-[1440px] px-3 pb-10 pt-4 md:px-4 md:pt-5 lg:px-6"><Outlet /></main>
      </div>
    </div>
  );
}
