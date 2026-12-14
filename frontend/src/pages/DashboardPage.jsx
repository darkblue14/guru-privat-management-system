import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowUpRight,
  CalendarDays,
  Calculator,
  ClipboardCheck,
  PlusCircle,
  RefreshCw,
} from 'lucide-react';
import { Area, AreaChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import axiosClient from '../api/axiosClient';
import { rupiah, monthNow, errorMessage } from '../utils/format';
import { PageTitle, Panel, Button, Notice, Empty, Skeleton, inputClass, Select } from '../components/ui';
import AiSummaryCard from '../components/AiSummaryCard';

const donutColors = ['#14532d', '#2a9460', '#7fcb9f', '#d97706', '#9aa8a0'];
const statusColors = { Hadir: '#1f7a4d', Izin: '#7fcb9f', Libur: '#c3cfc7' };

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
            <Pie data={rows} dataKey={valueKey} nameKey={nameKey} innerRadius={40} outerRadius={60} paddingAngle={3} cornerRadius={6} strokeWidth={0} isAnimationActive={false}>
              {rows.map((item, index) => <Cell key={item[nameKey]} fill={donutColors[index % donutColors.length]} />)}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
          <div><p className="text-lg font-extrabold leading-none text-slate-900">{total}</p><p className="text-[10px] text-slate-600">total</p></div>
        </div>
      </div>
      <ul className="min-w-0 flex-1 space-y-2 text-xs">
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

// Pil vertikal per hari; nilai rendah/kosong diarsir
function DayPills({ rows }) {
  const max = Math.max(1, ...rows.map((item) => item.jumlah));
  const busiest = rows.reduce((best, item) => (item.jumlah > best.jumlah ? item : best), rows[0]);
  return (
    <div>
      <div className="flex h-44 items-end gap-2 sm:gap-3">
        {rows.map((item) => {
          const level = item.jumlah / max;
          const tone = level >= 0.99 ? 'bg-brand-900' : level > 0.66 ? 'bg-brand-600' : level > 0.33 ? 'bg-brand-300' : 'hatch border border-slate-300';
          return (
            <div key={item.hari} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5" title={`${item.hari}: ${item.jumlah} sesi`}>
              <span className="text-[11px] font-bold text-slate-700">{item.jumlah}</span>
              <div className={`w-full rounded-full ${tone}`} style={{ height: `${Math.max(14, level * 78)}%` }} />
            </div>
          );
        })}
      </div>
      <div className="mt-2 flex gap-2 sm:gap-3">
        {rows.map((item) => <p key={item.hari} className="flex-1 text-center text-[11px] font-medium text-slate-600">{String(item.hari).slice(0, 3)}</p>)}
      </div>
      {busiest?.jumlah > 0 && <p className="mt-3 text-xs text-slate-600">Hari tersibuk: <b className="text-slate-900">{busiest.hari}</b> ({busiest.jumlah} sesi)</p>}
    </div>
  );
}

// Gauge setengah lingkaran: persentase sesi Hadir
function AttendanceGauge({ data }) {
  const rows = (data || []).filter((item) => item.jumlah > 0);
  if (!rows.length) return <Empty text="Belum ada data kehadiran." />;
  const hadir = rows.find((item) => item.status === 'Hadir');
  const total = rows.reduce((sum, item) => sum + item.jumlah, 0);
  const pct = Math.round(((hadir?.jumlah || 0) / total) * 100);
  return (
    <div>
      <div className="relative mx-auto h-40 w-full max-w-[280px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={rows} dataKey="jumlah" nameKey="status" startAngle={180} endAngle={0} cx="50%" cy="88%" innerRadius="95%" outerRadius="130%" paddingAngle={2} cornerRadius={8} strokeWidth={0} isAnimationActive={false}>
              {rows.map((item) => <Cell key={item.status} fill={statusColors[item.status] || '#9aa8a0'} />)}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-x-0 bottom-1 text-center">
          <p className="text-4xl font-extrabold leading-none text-slate-900">{pct}%</p>
          <p className="mt-1 text-xs text-slate-600">Sesi Hadir</p>
        </div>
      </div>
      <ul className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-slate-700">
        {rows.map((item) => <li key={item.status} className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full" style={{ background: statusColors[item.status] || '#9aa8a0' }} />{item.status} ({item.jumlah})</li>)}
      </ul>
    </div>
  );
}

function BarList({ rows, labelKey, valueKey, format = (v) => v, color = 'bg-brand-600' }) {
  const max = Math.max(1, ...rows.map((item) => item[valueKey]));
  return rows.map((item) => (
    <div key={item[labelKey]} className="mb-3 last:mb-0">
      <div className="mb-1 flex justify-between gap-2 text-xs"><span className="truncate text-slate-700">{item[labelKey]}</span><b className="text-slate-900">{format(item[valueKey])}</b></div>
      <div className="h-2.5 overflow-hidden rounded-full bg-brand-50"><div className={`h-full rounded-full ${color}`} style={{ width: `${Math.max(3, (item[valueKey] / max) * 100)}%` }} /></div>
    </div>
  ));
}

function KpiCard({ label, value, sub, to, hero, loading }) {
  if (loading) return <Skeleton className="h-36" />;
  return (
    <div className={`relative min-w-0 overflow-hidden rounded-3xl p-4 md:p-5 ${hero ? 'hero-card text-white' : 'border border-white bg-white text-slate-900'}`}>
      <div className="flex items-start justify-between gap-2">
        <span className={`text-xs font-semibold md:text-sm ${hero ? 'text-brand-100' : 'text-slate-700'}`}>{label}</span>
        <Link to={to} aria-label={`Buka ${label}`} className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border ${hero ? 'border-white bg-white text-brand-800' : 'border-slate-300 text-slate-700 hover:bg-brand-50'}`}>
          <ArrowUpRight size={16} />
        </Link>
      </div>
      <p className="mt-3 whitespace-nowrap text-[clamp(1rem,4.6vw,1.5rem)] font-extrabold leading-tight tracking-tight md:text-2xl xl:text-[1.65rem]">{value}</p>
      <p className={`mt-2 text-[11px] font-medium ${hero ? 'text-brand-200' : 'text-brand-700'}`}>{sub}</p>
    </div>
  );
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
    ['Pemasukan Bulan Ini', rupiah(kpi.pemasukan_bulan_ini), kpi.delta_pemasukan_vs_bulan_lalu == null ? 'Belum ada pembanding' : `${kpi.delta_pemasukan_vs_bulan_lalu >= 0 ? '+' : ''}${kpi.delta_pemasukan_vs_bulan_lalu}% dari bulan lalu`, '/riwayat'],
    ['Estimasi Pemasukan', rupiah(kpi.estimasi_pemasukan), `Selisih ${rupiah(kpi.selisih_estimasi)}`, '/riwayat'],
    ['Les Terlaksana', `${kpi.les_terlaksana || 0} sesi`, 'Sesi berstatus Hadir', '/absensi'],
    ['Murid Minggu Ini', `${kpi.murid_minggu_ini || 0} murid`, 'Siswa unik dalam 7 hari', '/master/siswa'],
  ];
  const showSkeleton = loading && !data;

  return (
    <div>
      <PageTitle
        title="Dashboard"
        description="Pantau aktivitas belajar dan keuangan dengan mudah."
        action={
          <div className="flex w-full items-center gap-2 rounded-full border border-white bg-white px-4 sm:w-auto">
            <CalendarDays size={16} className="text-brand-700" />
            <input aria-label="Pilih bulan" type="month" value={month} onChange={(event) => setMonth(event.target.value)} className="h-11 flex-1 bg-transparent text-sm outline-none" style={{ border: 0, boxShadow: 'none', background: 'transparent' }} />
          </div>
        }
      />

      <div className="-mx-3 mb-4 flex gap-2 overflow-x-auto px-3 pb-1 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0" aria-label="Aksi cepat">
        <Link to="/absensi" className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-brand-700 px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-800"><ClipboardCheck size={18} /> Catat Absensi</Link>
        <Link to="/pembayaran" className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-full border border-brand-700 bg-white px-5 text-sm font-semibold text-brand-800 transition-colors hover:bg-brand-50"><PlusCircle size={18} /> Pembayaran Baru</Link>
        <Link to="/estimasi-tarif" className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-full border border-brand-700 bg-white px-5 text-sm font-semibold text-brand-800 transition-colors hover:bg-brand-50"><Calculator size={18} /> Estimasi Tarif</Link>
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
        {cards.map(([label, value, sub, to], index) => <KpiCard key={label} label={label} value={value} sub={sub} to={to} hero={index === 0} loading={showSkeleton} />)}
      </div>

      <AiSummaryCard month={month} tutorId={filter.tutor_id} tutorName={selectedTutorName} summaryVersion={summaryVersion} />

      <div className="mb-3 mt-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900">Grafik Data</h2>
          {updatedAt && <p className="text-xs text-slate-600">Diperbarui {updatedAt.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</p>}
        </div>
        <Button variant="secondary" onClick={load} disabled={loading} aria-label="Refresh data">
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} /> Refresh
        </Button>
      </div>

      <Panel className="mb-4">
        <div className="grid gap-3 sm:grid-cols-4">
          <Select aria-label="Filter tutor" className={inputClass} value={filter.tutor_id} onChange={(event) => setFilter({ ...filter, tutor_id: event.target.value })}>
            <option value="">Semua tutor</option>
            {tutors.map((tutor) => <option key={tutor.tutor_id} value={tutor.tutor_id}>{tutor.nama}</option>)}
          </Select>
          <Select aria-label="Filter jenis les" className={inputClass} value={filter.jenis_les} onChange={(event) => setFilter({ ...filter, jenis_les: event.target.value })}>
            <option value="">Semua jenis les</option>
            <option>Calistung</option>
            <option>Mapel</option>
          </Select>
          <Select aria-label="Filter area" className={inputClass} value={filter.area} onChange={(event) => setFilter({ ...filter, area: event.target.value })}>
            <option value="">Semua area</option>
            <option>Tegalglagah</option>
            <option>Luar</option>
          </Select>
          <Button onClick={load}>Terapkan</Button>
        </div>
      </Panel>

      <div className="grid gap-4 xl:grid-cols-2">
        <Panel title="Kepadatan Les per Hari" subtitle="Semakin pekat, semakin banyak sesi Hadir.">
          {showSkeleton ? <Skeleton className="h-44 w-full" /> : data?.grafik?.les_per_hari?.length ? <DayPills rows={data.grafik.les_per_hari} /> : <Empty />}
        </Panel>
        <Panel title="Tren Pemasukan" subtitle="Pembayaran per rentang minggu (W1–W5).">
          <div className="h-56">
            {showSkeleton ? <Skeleton className="h-full w-full" /> : data?.grafik?.pemasukan_per_minggu?.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.grafik.pemasukan_per_minggu} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="incomeFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#1f7a4d" stopOpacity={0.35} />
                      <stop offset="100%" stopColor="#1f7a4d" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#d5ded8" />
                  <XAxis dataKey="minggu" tickLine={false} axisLine={false} tick={{ fill: '#47594f', fontSize: 12 }} />
                  <YAxis tickFormatter={formatAxis} tickLine={false} axisLine={false} width={44} tick={{ fill: '#47594f', fontSize: 12 }} />
                  <Tooltip formatter={(value) => rupiah(value)} />
                  <Area type="monotone" dataKey="pemasukan" stroke="#1f7a4d" strokeWidth={3} fill="url(#incomeFill)" dot={{ r: 3.5, fill: '#14532d', strokeWidth: 0 }} isAnimationActive={false} />
                </AreaChart>
              </ResponsiveContainer>
            ) : <Empty text="Belum ada data pemasukan pada periode ini." />}
          </div>
        </Panel>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <Panel title="Rasio Kehadiran" subtitle="Status dari seluruh sesi bulan ini.">
          {showSkeleton ? <Skeleton className="h-40 w-full" /> : <AttendanceGauge data={data?.breakdown?.per_kehadiran} />}
        </Panel>
        <Panel title="Jenis Les" subtitle="Proporsi sesi per kategori.">
          {showSkeleton ? <Skeleton className="h-32 w-full" /> : <Donut data={data?.breakdown?.per_jenis_les} nameKey="jenis_les" />}
        </Panel>
        <Panel title="Tempat Belajar" subtitle="Di tempat les vs di tempat pelajar.">
          {showSkeleton ? <Skeleton className="h-32 w-full" /> : <Donut data={data?.breakdown?.per_lokasi} nameKey="lokasi_les" labelFor={(x) => (x === 'Rumah' ? 'Di Tempat Pelajar' : 'Di Tempat Les')} />}
        </Panel>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <Panel title="Estimasi per Tutor" subtitle="Berdasarkan tarif sesi berstatus Hadir.">
          {showSkeleton ? <Skeleton className="h-32 w-full" /> : data?.breakdown?.per_tutor?.length ? <BarList rows={data.breakdown.per_tutor.map((t) => ({ ...t, label: t.nama }))} labelKey="label" valueKey="pemasukan" format={rupiah} /> : <Empty />}
        </Panel>
        <Panel title="Pemasukan per Area" subtitle="Dari transaksi pembayaran.">
          {showSkeleton ? <Skeleton className="h-32 w-full" /> : data?.breakdown?.per_area?.length ? <BarList rows={data.breakdown.per_area} labelKey="area" valueKey="pemasukan" format={rupiah} color="bg-brand-800" /> : <Empty />}
        </Panel>
        <Panel title="Sesi per Slot Waktu" subtitle="Distribusi menurut jam jadwal.">
          {showSkeleton ? <Skeleton className="h-32 w-full" /> : data?.breakdown?.per_slot_waktu?.length ? <BarList rows={data.breakdown.per_slot_waktu} labelKey="slot_waktu" valueKey="jumlah" format={(v) => `${v} sesi`} color="bg-brand-400" /> : <Empty />}
        </Panel>
      </div>

      <Panel
        title="Perlu Dicek"
        subtitle="Peringatan anomali yang terdeteksi oleh sistem."
        className="mt-4"
        action={<span className="shrink-0 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">{data?.meta?.total_peringatan || 0} peringatan</span>}
      >
        {showSkeleton ? <Skeleton className="h-16 w-full" /> : data?.peringatan?.length ? data.peringatan.map((alert, index) => (
          <div key={index} className="mb-2 flex items-start gap-3 rounded-2xl bg-amber-50 p-3">
            <AlertTriangle size={17} className="mt-0.5 shrink-0 text-amber-700" />
            <div>
              <p className="text-sm font-medium text-slate-900">{alert.message}</p>
              <p className="mt-1 text-[11px] text-slate-600">{alert.type === 'SELISIH_TAGIHAN' ? alert.status : alert.type === 'PEMBAYARAN_GANDA' ? 'Transaksi duplikat' : alert.type === 'JADWAL_TANPA_ABSENSI' ? 'Jadwal tanpa absensi' : 'Nominal di luar rentang tarif'}</p>
            </div>
          </div>
        )) : <p className="text-sm font-medium text-brand-800">Tidak ada peringatan untuk periode ini.</p>}
        {data?.meta?.total_peringatan > (data?.peringatan?.length || 0) && <p className="mt-2 text-xs text-slate-600">Menampilkan {data.peringatan.length} dari {data.meta.total_peringatan} peringatan. Peringatan keuangan diprioritaskan.</p>}
      </Panel>
    </div>
  );
}
