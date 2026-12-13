import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  CalendarDays,
  ClipboardCheck,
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

// Sitemap admin: 3 kelompok operasional + 1 kelompok data master
const menuGroups = [
  { label: 'Ringkasan', items: [['/', 'Dashboard', LayoutDashboard]] },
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

  const navClass = (isActive) => `flex min-h-11 items-center gap-3 rounded-2xl px-4 text-sm font-medium ${isActive ? 'bg-brand-50 font-semibold text-brand-800 shadow-[inset_4px_0_0_#1f7a4d]' : 'text-slate-600 hover:bg-slate-100'}`;

  return <div className="min-h-screen text-slate-800">
    <header className="sticky top-3 z-20 mx-3 mt-3 flex h-16 max-w-[1280px] items-center justify-between rounded-full border border-white bg-white px-2 pr-3 md:mx-4 md:px-3 md:pr-4 min-[1312px]:mx-auto">
      <div className="flex items-center gap-3">
        <button className="grid h-11 w-11 place-items-center rounded-full bg-canvas text-slate-700 hover:bg-brand-100" onClick={() => setOpen(true)} aria-label="Buka menu" aria-expanded={open}>
          <Menu size={22} />
        </button>
        <div className="grid h-9 w-9 place-items-center rounded-full bg-brand-700 text-white"><GraduationCap size={19} /></div>
        <p className="text-sm font-semibold text-slate-900">{title}</p>
      </div>
      <div className="flex items-center gap-2">
        <span className="hidden text-xs text-slate-600 sm:block">{user?.name || 'Administrator'}</span>
        <div className="grid h-9 w-9 place-items-center rounded-full bg-brand-100 text-sm font-bold text-brand-800">{initial}</div>
      </div>
    </header>

    {open && <div className="fixed inset-0 z-40 bg-slate-900/40" onClick={() => setOpen(false)}>
      <aside className="m-2 flex h-[calc(100%-1rem)] w-[290px] max-w-[85vw] flex-col rounded-4xl bg-white shadow-xl" onClick={(event) => event.stopPropagation()} role="dialog" aria-label="Menu navigasi">
        <div className="flex h-16 items-center justify-between px-5">
          <div className="flex items-center gap-3">
            <div className="grid h-9 w-9 place-items-center rounded-full bg-brand-700 text-white"><GraduationCap size={19} /></div>
            <div><p className="text-sm font-bold">Guru Privat</p><p className="text-[11px] text-slate-600">Panel Admin</p></div>
          </div>
          <button className="grid h-11 w-11 place-items-center rounded-full hover:bg-slate-100" onClick={() => setOpen(false)} aria-label="Tutup menu"><X size={20} /></button>
        </div>
        <nav className="flex-1 space-y-4 overflow-y-auto p-3">
          {menuGroups.map((group) => <div key={group.label}>
            <p className="mb-1 px-4 text-[11px] font-semibold uppercase tracking-wider text-slate-600">{group.label}</p>
            {group.items.map(([path, label, Icon]) => <NavLink key={path} to={path} end={path === '/'} className={({ isActive }) => navClass(isActive)}>
              <Icon size={18} />{label}
            </NavLink>)}
          </div>)}
        </nav>
        <div className="p-3">
          <p className="mb-2 truncate px-3 text-xs text-slate-600">{user?.name || 'Administrator'}</p>
          <button type="button" onClick={handleLogout} className="flex min-h-11 w-full items-center gap-3 rounded-2xl px-4 text-sm font-medium text-rose-700 hover:bg-rose-50">
            <LogOut size={18} />Keluar
          </button>
        </div>
      </aside>
    </div>}

    <main className="mx-auto max-w-[1280px] px-3 pb-10 pt-4 md:px-4 md:pt-5"><Outlet /></main>
  </div>;
}
