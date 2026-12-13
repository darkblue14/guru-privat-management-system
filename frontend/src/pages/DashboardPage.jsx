import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Wallet,
  TrendingUp,
  BookOpenCheck,
  Users,
  CalendarDays,
  AlertTriangle,
  RefreshCw,
  ClipboardCheck,
  PlusCircle,
  Calculator,
} from 'lucide-react';
import { Area, AreaChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import axiosClient from '../api/axiosClient';
import { rupiah, monthNow, errorMessage } from '../utils/format';
import { PageTitle, Panel, Button, Notice, Empty, Skeleton, inputClass } from '../components/ui';
import AiSummaryCard from '../components/AiSummaryCard';

const kpiIcons = [Wallet, TrendingUp, BookOpenCheck, Users];
const kpiTones = ['bg-blue-100 text-blue-800', 'bg-violet-100 text-violet-800', 'bg-emerald-100 text-emerald-800', 'bg-amber-100 text-amber-800'];
const donutColors = ['#1e40af', '#059669', '#d97706', '#7c3aed', '#e11d48'];

const formatAxis = (value) => (value >= 1000000 ? `${Number((value / 1000000).toFixed(1))}jt` : value >= 1000 ? `${Number((value / 1000).toFixed(1))}rb` : value);

function Donut({ data, nameKey, valueKey = 'jumlah', labelFor = (x) => x, empty = 'Belum ada data.' }) {
  const rows = (data || []).filter((item) => item[valueKey] > 0);
  const total = rows.reduce((sum, item) => sum + item[valueKey], 0);
  if (!rows.length) return <Empty text={empty} />;
  return (
    <div className="flex items-center gap-4">
      <div className="relative h-32 w-32 shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={rows} dataKey={valueKey} nameKey={nameKey} innerRadius={38} outerRadius={60} paddingAngle={2} strokeWidth={0} isAnimationActive={false}>
              {rows.map((item, index) => <Cell key={item[nameKey]} fill={donutColors[index % donutColors.length]} />)}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
          <div><p className="text-lg font-bold leading-none text-slate-900">{total}</p><p className="text-[10px] text-slate-600">total</p></div>
        </div>
      </div>
      <ul className="min-w-0 flex-1 space-y-1.5 text-xs">
        {rows.map((item, index) => (
          <li key={item[nameKey]} className="flex items-center justify-between gap-2">
            <span className="flex min-w-0 items-center gap-2 text-slate-700"><span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: donutColors[index % donutColors.length] }} /><span className="truncate">{labelFor(item[nameKey])}</span></span>
            <b className="text-slate-900">{Math.round((item[valueKey] / total) * 100)}%</b>
          </li>
        ))}
      </ul>
    </div>
  );
}

function DayHeat({ rows }) {
  const max = Math.max(1, ...rows.map((item) => item.jumlah));
  const busiest = rows.reduce((best, item) => (item.jumlah > best.jumlah ? item : best), rows[0]);
  return (
    <div>
      <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
        {rows.map((item) => {
          const level = item.jumlah / max;
          return (
            <div key={item.hari} className="text-center">
              <div
                className="grid h-20 place-items-center rounded-xl text-sm font-bold sm:h-24"
                style={{ backgroundColor: `rgba(30, 64, 175, ${0.08 + level * 0.85})`, color: level > 0.45 ? '#fff' : '#1e3a8a' }}
                title={`${item.hari}: ${item.jumlah} sesi`}
              >{item.jumlah}</div>
              <p className="mt-1.5 text-[11px] font-medium text-slate-700">{String(item.hari).slice(0, 3)}</p>
            </div>
          );
        })}
      </div>
      {busiest?.jumlah > 0 && <p className="mt-3 text-xs text-slate-600">Hari tersibuk: <b className="text-slate-900">{busiest.hari}</b> ({busiest.jumlah} sesi)</p>}
    </div>
  );
}

function BarList({ rows, labelKey, valueKey, format = (v) => v, color = 'bg-blue-700' }) {
  const max = Math.max(1, ...rows.map((item) => item[valueKey]));
  return rows.map((item) => (
    <div key={item[labelKey]} className="mb-3">
      <div className="mb-1 flex justify-between gap-2 text-xs"><span className="truncate text-slate-700">{item[labelKey]}</span><b className="text-slate-900">{format(item[valueKey])}</b></div>
      <div className="h-2 overflow-hidden rounded-full bg-slate-200"><div className={`h-full rounded-full ${color}`} style={{ width: `${Math.max(2, (item[valueKey] / max) * 100)}%` }} /></div>
    </div>
  ));
}

export default function DashboardPage() {
  const [month, setMonth] = useState(monthNow());
  const [data, setData] = useState(null);
  const [tutors, setTutors] = useState([]);
  const [filter, setFilter] = useState({ tutor_id: '', jenis_les: '', area: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatedAt, setUpdatedAt] = useState(null);
  const firstLoad = useRef(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const summary = await axiosClient.get('/dashboard/summary', {
        params: { bulan: month, ...Object.fromEntries(Object.entries(filter).filter(([, value]) => value)) },
      });
      const summaryData = summary.data?.data;
      setData(summaryData);
      setUpdatedAt(new Date());
      if (firstLoad.current) {
        firstLoad.current = false;
        const latestMonth = summaryData?.meta?.bulan_terakhir_tersedia;
        if (!(summaryData?.kpi?.les_terlaksana || summaryData?.kpi?.pemasukan_bulan_ini) && month === monthNow() && latestMonth && latestMonth !== month) {
          setMonth(latestMonth);
        }
      }
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [month, filter]);

  useEffect(() => { load(); }, [month]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    axiosClient.get('/tutors', { params: { limit: 100, status: 'Aktif' } })
      .then((response) => setTutors(response.data?.data || []))
      .catch(() => setTutors([]));
  }, []);

  const kpi = data?.kpi || {};
  const hasData = Boolean(data);
  const selectedTutorName = tutors.find((tutor) => tutor.tutor_id === filter.tutor_id)?.nama || '';
  const summaryVersion = JSON.stringify({
    month,
    tutorId: filter.tutor_id,
    kpi,
    murid_aktif: data?.meta?.murid_aktif,
    tagihan_pending: data?.meta?.tagihan_pending,
    kategori: data?.breakdown?.per_jenis_les,
  });
  const cards = [
    ['Pemasukan Bulan Ini', rupiah(kpi.pemasukan_bulan_ini), kpi.delta_pemasukan_vs_bulan_lalu == null ? 'Belum ada pembanding' : `${kpi.delta_pemasukan_vs_bulan_lalu >= 0 ? '+' : ''}${kpi.delta_pemasukan_vs_bulan_lalu}% dari bulan lalu`],
    ['Estimasi Pemasukan', rupiah(kpi.estimasi_pemasukan), `Selisih ${rupiah(kpi.selisih_estimasi)}`],
    ['Les Terlaksana', `${kpi.les_terlaksana || 0} sesi`, 'Sesi berstatus Hadir'],
    ['Murid Minggu Ini', `${kpi.murid_minggu_ini || 0} murid`, 'Siswa unik dalam 7 hari'],
  ];
  const showSkeleton = loading && !hasData;
  const quickActions = [
    ['/absensi', ClipboardCheck, 'Catat Absensi', 'bg-blue-800 text-white hover:bg-blue-900'],
    ['/pembayaran', PlusCircle, 'Pembayaran Baru', 'bg-emerald-700 text-white hover:bg-emerald-800'],
    ['/estimasi-tarif', Calculator, 'Estimasi Tarif', 'border border-slate-300 bg-white text-slate-800 hover:bg-slate-50'],
  ];

  return (
    <div>
      <PageTitle
        title="Dashboard"
        description="Pantau aktivitas belajar dan kondisi keuangan."
        action={
          <div className="flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-3">
            <CalendarDays size={16} className="text-blue-800" />
            <input aria-label="Pilih bulan" type="month" value={month} onChange={(event) => setMonth(event.target.value)} className="h-11 border-0 bg-transparent text-sm outline-none" style={{ border: 0, boxShadow: 'none' }} />
          </div>
        }
      />

      <div className="mb-4 grid grid-cols-1 gap-2 sm:grid-cols-3" aria-label="Aksi cepat">
        {quickActions.map(([to, Icon, label, style]) => (
          <Link key={to} to={to} className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition-colors ${style}`}>
            <Icon size={18} /> {label}
          </Link>
        ))}
      </div>

      {error && <div className="mb-4"><Notice type="error">{error}</Notice></div>}
      {data?.meta?.tanggal_data_mulai && data?.meta?.data_parsial && (
        <div className="mb-4"><Notice type="info">Data periode ini tercatat {data.meta.tanggal_data_mulai} sampai {data.meta.tanggal_data_sampai}; bulan belum lengkap, jadi perbandingan dengan bulan lalu belum sebanding.</Notice></div>
      )}
      {!loading && data && !data.kpi?.les_terlaksana && !data.kpi?.pemasukan_bulan_ini && data.meta?.bulan_terakhir_tersedia && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <Notice type="info">Belum ada data untuk {month}.</Notice>
          <Button variant="secondary" onClick={() => setMonth(data.meta.bulan_terakhir_tersedia)}>Buka data terbaru ({data.meta.bulan_terakhir_tersedia})</Button>
        </div>
      )}

      <div className="mb-4 grid grid-cols-2 gap-3 xl:grid-cols-4">
        {cards.map(([label, value, sub], index) => {
          const Icon = kpiIcons[index];
          return showSkeleton ? <Skeleton key={label} className="h-28" /> : (
            <div key={label} className="rounded-2xl border border-slate-200 bg-white p-4 md:p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-700">{label}</span>
                <div className={`rounded-lg p-2 ${kpiTones[index]}`}><Icon size={17} /></div>
              </div>
              <p className="mt-3 text-xl font-bold tracking-tight text-slate-900 md:text-2xl">{value}</p>
              <p className="mt-1 text-[11px] text-slate-600">{sub}</p>
            </div>
          );
        })}
      </div>

      <AiSummaryCard month={month} tutorId={filter.tutor_id} tutorName={selectedTutorName} summaryVersion={summaryVersion} />

      <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Grafik Data</h2>
          {updatedAt && <p className="text-xs text-slate-600">Diperbarui {updatedAt.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</p>}
        </div>
        <Button variant="secondary" onClick={load} disabled={loading} aria-label="Refresh data">
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} /> Refresh
        </Button>
      </div>

      <Panel className="mb-4">
        <div className="grid gap-3 sm:grid-cols-4">
          <select aria-label="Filter tutor" className={inputClass} value={filter.tutor_id} onChange={(event) => setFilter({ ...filter, tutor_id: event.target.value })}>
            <option value="">Semua tutor</option>
            {tutors.map((tutor) => <option key={tutor.tutor_id} value={tutor.tutor_id}>{tutor.nama}</option>)}
          </select>
          <select aria-label="Filter jenis les" className={inputClass} value={filter.jenis_les} onChange={(event) => setFilter({ ...filter, jenis_les: event.target.value })}>
            <option value="">Semua jenis les</option>
            <option>Calistung</option>
            <option>Mapel</option>
          </select>
          <select aria-label="Filter area" className={inputClass} value={filter.area} onChange={(event) => setFilter({ ...filter, area: event.target.value })}>
            <option value="">Semua area</option>
            <option>Tegalglagah</option>
            <option>Luar</option>
          </select>
          <Button onClick={load}>Terapkan</Button>
        </div>
      </Panel>

      <div className="grid gap-4 xl:grid-cols-2">
        <Panel title="Tren Pemasukan" subtitle="Pembayaran per rentang minggu (W1–W5).">
          <div className="h-64">
            {showSkeleton ? <Skeleton className="h-full w-full" /> : data?.grafik?.pemasukan_per_minggu?.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.grafik.pemasukan_per_minggu} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="incomeFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#1e40af" stopOpacity={0.35} />
                      <stop offset="100%" stopColor="#1e40af" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#cbd5e1" />
                  <XAxis dataKey="minggu" tickLine={false} axisLine={false} tick={{ fill: '#475569', fontSize: 12 }} />
                  <YAxis tickFormatter={formatAxis} tickLine={false} axisLine={false} width={44} tick={{ fill: '#475569', fontSize: 12 }} />
                  <Tooltip formatter={(value) => rupiah(value)} />
                  <Area type="monotone" dataKey="pemasukan" stroke="#1e40af" strokeWidth={2.5} fill="url(#incomeFill)" dot={{ r: 3, fill: '#1e40af' }} isAnimationActive={false} />
                </AreaChart>
              </ResponsiveContainer>
            ) : <Empty text="Belum ada data pemasukan pada periode ini." />}
          </div>
        </Panel>
        <Panel title="Kepadatan Les per Hari" subtitle="Semakin pekat, semakin banyak sesi Hadir.">
          {showSkeleton ? <Skeleton className="h-40 w-full" /> : data?.grafik?.les_per_hari?.length ? <DayHeat rows={data.grafik.les_per_hari} /> : <Empty />}
        </Panel>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <Panel title="Jenis Les" subtitle="Proporsi sesi per kategori.">
          {showSkeleton ? <Skeleton className="h-32 w-full" /> : <Donut data={data?.breakdown?.per_jenis_les} nameKey="jenis_les" />}
        </Panel>
        <Panel title="Lokasi Les" subtitle="Di tempat vs privat rumah.">
          {showSkeleton ? <Skeleton className="h-32 w-full" /> : <Donut data={data?.breakdown?.per_lokasi} nameKey="lokasi_les" labelFor={(x) => (x === 'Rumah' ? 'Privat Rumah' : 'Di Tempat')} />}
        </Panel>
        <Panel title="Rasio Kehadiran" subtitle="Status dari seluruh sesi bulan ini.">
          {showSkeleton ? <Skeleton className="h-32 w-full" /> : <Donut data={data?.breakdown?.per_kehadiran} nameKey="status" />}
        </Panel>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <Panel title="Estimasi per Tutor" subtitle="Berdasarkan tarif sesi berstatus Hadir.">
          {showSkeleton ? <Skeleton className="h-32 w-full" /> : data?.breakdown?.per_tutor?.length ? <BarList rows={data.breakdown.per_tutor.map((t) => ({ ...t, label: t.nama }))} labelKey="label" valueKey="pemasukan" format={rupiah} /> : <Empty />}
        </Panel>
        <Panel title="Pemasukan per Area" subtitle="Dari transaksi pembayaran.">
          {showSkeleton ? <Skeleton className="h-32 w-full" /> : data?.breakdown?.per_area?.length ? <BarList rows={data.breakdown.per_area} labelKey="area" valueKey="pemasukan" format={rupiah} color="bg-emerald-600" /> : <Empty />}
        </Panel>
        <Panel title="Sesi per Slot Waktu" subtitle="Distribusi menurut jam jadwal.">
          {showSkeleton ? <Skeleton className="h-32 w-full" /> : data?.breakdown?.per_slot_waktu?.length ? <BarList rows={data.breakdown.per_slot_waktu} labelKey="slot_waktu" valueKey="jumlah" format={(v) => `${v} sesi`} color="bg-violet-600" /> : <Empty />}
        </Panel>
      </div>

      <Panel
        title="Perlu Dicek"
        subtitle="Peringatan anomali yang terdeteksi oleh sistem."
        className="mt-4"
        action={<span className="rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">{data?.meta?.total_peringatan || 0} peringatan</span>}
      >
        {showSkeleton ? <Skeleton className="h-16 w-full" /> : data?.peringatan?.length ? data.peringatan.map((alert, index) => (
          <div key={index} className="mb-2 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3">
            <AlertTriangle size={17} className="mt-0.5 shrink-0 text-amber-700" />
            <div>
              <p className="text-sm font-medium text-slate-900">{alert.message}</p>
              <p className="mt-1 text-[11px] text-slate-600">{alert.type === 'SELISIH_TAGIHAN' ? alert.status : alert.type === 'PEMBAYARAN_GANDA' ? 'Transaksi duplikat' : alert.type === 'JADWAL_TANPA_ABSENSI' ? 'Jadwal tanpa absensi' : 'Nominal di luar rentang tarif'}</p>
            </div>
          </div>
        )) : <p className="text-sm text-emerald-800">Tidak ada peringatan untuk periode ini.</p>}
        {data?.meta?.total_peringatan > (data?.peringatan?.length || 0) && <p className="mt-2 text-xs text-slate-600">Menampilkan {data.peringatan.length} dari {data.meta.total_peringatan} peringatan. Peringatan keuangan diprioritaskan.</p>}
      </Panel>
    </div>
  );
}
