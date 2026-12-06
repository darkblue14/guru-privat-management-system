import { useEffect, useRef, useState } from 'react';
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
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import axiosClient from '../api/axiosClient';
import { rupiah, monthNow, errorMessage } from '../utils/format';
import { PageTitle, Panel, Button, Notice, Empty, inputClass } from '../components/ui';
import AiSummaryCard from '../components/AiSummaryCard';

const icons = [Wallet, TrendingUp, BookOpenCheck, Users];
const cardStyles = [
  ['border-blue-100 bg-gradient-to-br from-white via-blue-50/80 to-sky-100/70', 'bg-gradient-to-br from-blue-500 to-sky-500'],
  ['border-violet-100 bg-gradient-to-br from-white via-violet-50/80 to-fuchsia-100/70', 'bg-gradient-to-br from-violet-500 to-fuchsia-500'],
  ['border-emerald-100 bg-gradient-to-br from-white via-emerald-50/80 to-teal-100/70', 'bg-gradient-to-br from-teal-700 to-teal-500'],
  ['border-amber-100 bg-gradient-to-br from-white via-amber-50/80 to-orange-100/70', 'bg-gradient-to-br from-orange-700 to-orange-500'],
];

export default function DashboardPage() {
  const [month, setMonth] = useState(monthNow());
  const [data, setData] = useState(null);
  const [tutors, setTutors] = useState([]);
  const [filter, setFilter] = useState({ tutor_id: '', jenis_les: '', area: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [health, setHealth] = useState('Memeriksa koneksi...');
  const firstLoad = useRef(true);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const [summary, tutorList] = await Promise.all([
        axiosClient.get('/dashboard/summary', {
          params: {
            bulan: month,
            ...Object.fromEntries(Object.entries(filter).filter(([, value]) => value)),
          },
        }),
        axiosClient.get('/tutors', { params: { limit: 100, status: 'Aktif' } }),
      ]);
      const summaryData = summary.data?.data;
      setData(summaryData);
      setTutors(tutorList.data?.data || []);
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
  };

  useEffect(() => {
    load();
  }, [month]);

  useEffect(() => {
    axiosClient.get('/health')
      .then(() => setHealth('Backend dan database terhubung'))
      .catch(() => setHealth('Backend belum terhubung'));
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
    ['Pemasukan Bulan Ini', rupiah(kpi.pemasukan_bulan_ini), kpi.delta_pemasukan_vs_bulan_lalu == null ? 'Belum ada pembanding' : `${kpi.delta_pemasukan_vs_bulan_lalu >= 0 ? '+' : ''}${kpi.delta_pemasukan_vs_bulan_lalu}% dari bulan lalu`],
    ['Estimasi Pemasukan', rupiah(kpi.estimasi_pemasukan), `Selisih ${rupiah(kpi.selisih_estimasi)}`],
    ['Les Terlaksana', `${kpi.les_terlaksana || 0} sesi`, 'Sesi berstatus Hadir'],
    ['Murid Minggu Ini', `${kpi.murid_minggu_ini || 0} murid`, 'Siswa unik dalam 7 hari'],
  ];

  return (
    <div>
      <PageTitle
        title="Dashboard Guru Privat"
        description="Pantau aktivitas belajar dan kondisi keuangan dalam satu tampilan."
        action={
          <div className="flex items-center gap-2 rounded-xl border border-white/80 bg-white/70 px-3 shadow-sm backdrop-blur">
            <CalendarDays size={16} className="text-blue-600" />
            <input
              aria-label="Pilih bulan"
              type="month"
              value={month}
              onChange={(event) => setMonth(event.target.value)}
              className="h-11 bg-transparent text-sm outline-none"
            />
          </div>
        }
      />

      <Panel className="mb-4" title="Filter Dashboard">
        <div className="grid gap-3 sm:grid-cols-3">
          <select className={inputClass} value={filter.tutor_id} onChange={(event) => setFilter({ ...filter, tutor_id: event.target.value })}>
            <option value="">Semua tutor</option>
            {tutors.map((tutor) => <option key={tutor.tutor_id} value={tutor.tutor_id}>{tutor.nama}</option>)}
          </select>
          <select className={inputClass} value={filter.jenis_les} onChange={(event) => setFilter({ ...filter, jenis_les: event.target.value })}>
            <option value="">Semua jenis les</option>
            <option>Calistung</option>
            <option>Mapel</option>
          </select>
          <div className="flex gap-2">
            <select className={`${inputClass} flex-1`} value={filter.area} onChange={(event) => setFilter({ ...filter, area: event.target.value })}>
              <option value="">Semua area</option>
              <option>Tegalglagah</option>
              <option>Luar</option>
            </select>
            <Button onClick={load}>Terapkan</Button>
          </div>
        </div>
      </Panel>

      {error && <div className="mb-4"><Notice type="error">{error}</Notice></div>}

      {data?.meta?.tanggal_data_mulai && data?.meta?.data_parsial && (
        <div className="mb-4">
          <Notice type="info">
            Data periode ini tercatat {data.meta.tanggal_data_mulai} sampai {data.meta.tanggal_data_sampai}; bulan belum lengkap, jadi perbandingan dengan bulan lalu belum sebanding.
          </Notice>
        </div>
      )}
      {!loading && data && !data.kpi?.les_terlaksana && !data.kpi?.pemasukan_bulan_ini && data.meta?.bulan_terakhir_tersedia && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <Notice type="info">Belum ada data untuk {month}.</Notice>
          <Button variant="secondary" onClick={() => setMonth(data.meta.bulan_terakhir_tersedia)}>Buka data terbaru ({data.meta.bulan_terakhir_tersedia})</Button>
        </div>
      )}

      <AiSummaryCard month={month} tutorId={filter.tutor_id} tutorName={selectedTutorName} summaryVersion={summaryVersion} />

      <div className="mb-4 grid grid-cols-2 gap-3 xl:grid-cols-4">
        {cards.map(([label, value, sub], index) => {
          const Icon = icons[index];
          const [cardStyle, iconStyle] = cardStyles[index];
          return (
            <div key={label} className={`group rounded-2xl border p-4 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-lg md:p-5 ${cardStyle}`}>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-600">{label}</span>
                <div className={`rounded-xl p-2 text-white shadow-md ${iconStyle}`}><Icon size={17} /></div>
              </div>
              <p className="mt-4 text-xl font-bold tracking-tight text-slate-900 md:text-2xl">{loading ? '—' : value}</p>
              <p className="mt-1 text-[11px] text-slate-500">{sub}</p>
            </div>
          );
        })}
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Panel title="Pemasukan per Minggu" subtitle="Distribusi pembayaran dalam lima rentang tanggal (W1–W5).">
          <div className="h-64">
            {data?.grafik?.pemasukan_per_minggu?.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.grafik.pemasukan_per_minggu} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="minggu" tickLine={false} axisLine={false} />
                  <YAxis tickFormatter={(value) => value >= 1000000 ? `${Number((value / 1000000).toFixed(1))}jt` : value >= 1000 ? `${Number((value / 1000).toFixed(1))}rb` : value} tickLine={false} axisLine={false} width={48} />
                  <Tooltip formatter={(value) => rupiah(value)} />
                  <Bar dataKey="pemasukan" fill="#4f46e5" radius={[7, 7, 0, 0]} maxBarSize={48} />
                </BarChart>
              </ResponsiveContainer>
            ) : <Empty text="Belum ada data pemasukan pada periode ini." />}
          </div>
        </Panel>
        <Panel title="Jumlah Les per Hari" subtitle="Jumlah sesi Hadir berdasarkan hari.">
          <div className="h-64">
            {data?.grafik?.les_per_hari?.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.grafik.les_per_hari} layout="vertical" margin={{ top: 5, right: 12, left: 8, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                  <XAxis type="number" allowDecimals={false} tickLine={false} axisLine={false} />
                  <YAxis type="category" dataKey="hari" width={65} tickLine={false} axisLine={false} />
                  <Tooltip />
                  <Bar dataKey="jumlah" fill="#0d9488" radius={[0, 7, 7, 0]} maxBarSize={20} />
                </BarChart>
              </ResponsiveContainer>
            ) : <Empty />}
          </div>
        </Panel>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <Panel title="Estimasi per Tutor" subtitle="Nilai estimasi berdasarkan tarif sesi berstatus Hadir.">
          {data?.breakdown?.per_tutor?.length ? data.breakdown.per_tutor.map((tutor) => (
            <div key={tutor.tutor_id} className="mb-3">
              <div className="mb-1 flex justify-between gap-2 text-xs">
                <span className="truncate text-slate-600">{tutor.nama}</span>
                <b>{rupiah(tutor.pemasukan)}</b>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                <div className="h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-500" style={{ width: `${Math.max(2, (tutor.pemasukan / Math.max(1, ...data.breakdown.per_tutor.map((item) => item.pemasukan))) * 100)}%` }} />
              </div>
            </div>
          )) : <Empty />}
        </Panel>
        <Panel title="Jenis Les" subtitle="Jumlah sesi per kategori.">
          {(data?.breakdown?.per_jenis_les || []).map((item) => (
            <div key={item.jenis_les} className="mb-3 flex items-center justify-between rounded-xl border border-violet-100/70 bg-gradient-to-r from-violet-50/70 to-fuchsia-50/50 p-3">
              <span className="text-sm text-slate-600">{item.jenis_les}</span>
              <b>{item.jumlah} sesi</b>
            </div>
          ))}
        </Panel>
        <Panel title="Lokasi Les" subtitle="Distribusi tempat pelaksanaan.">
          {(data?.breakdown?.per_lokasi || []).map((item) => (
            <div key={item.lokasi_les} className="mb-3 flex items-center justify-between rounded-xl border border-teal-100/70 bg-gradient-to-r from-teal-50/70 to-emerald-50/50 p-3">
              <span className="text-sm text-slate-600">{item.lokasi_les === 'Rumah' ? 'Privat Rumah' : 'Di Tempat'}</span>
              <b>{item.jumlah} sesi</b>
            </div>
          ))}
        </Panel>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <Panel title="Pemasukan per Area" subtitle="Pemasukan aktual dari transaksi pembayaran.">
          {(data?.breakdown?.per_area || []).map((item) => {
            const max = Math.max(1, ...(data?.breakdown?.per_area || []).map((area) => area.pemasukan));
            return <div key={item.area} className="mb-3">
              <div className="mb-1 flex justify-between gap-2 text-xs"><span className="text-slate-600">{item.area}</span><b>{rupiah(item.pemasukan)}</b></div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-500" style={{ width: `${(item.pemasukan / max) * 100}%` }} /></div>
            </div>;
          })}
        </Panel>
        <Panel title="Rasio Kehadiran" subtitle="Proporsi status dari seluruh sesi pada bulan terpilih.">
          {(data?.breakdown?.per_kehadiran || []).map((item) => (
            <div key={item.status} className="mb-3">
              <div className="mb-1 flex justify-between gap-2 text-xs"><span className="text-slate-600">{item.status}</span><b>{item.persentase}% ({item.jumlah})</b></div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500" style={{ width: `${item.persentase}%` }} /></div>
            </div>
          ))}
        </Panel>
        <Panel title="Sesi per Slot Waktu" subtitle="Distribusi sesi menurut waktu jadwal.">
          {(data?.breakdown?.per_slot_waktu || []).map((item) => {
            const max = Math.max(1, ...(data?.breakdown?.per_slot_waktu || []).map((slot) => slot.jumlah));
            return <div key={item.slot_waktu} className="mb-3">
              <div className="mb-1 flex justify-between gap-2 text-xs"><span className="text-slate-600">{item.slot_waktu}</span><b>{item.jumlah} sesi</b></div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500" style={{ width: `${(item.jumlah / max) * 100}%` }} /></div>
            </div>;
          })}
        </Panel>
      </div>

      <Panel
        title="Perlu Dicek"
        subtitle="Peringatan anomali yang terdeteksi oleh sistem."
        className="mt-4"
        action={<span className="rounded-full border border-amber-200/80 bg-gradient-to-r from-amber-50 to-orange-50 px-3 py-1 text-xs font-semibold text-amber-700">{data?.meta?.total_peringatan || 0} peringatan</span>}
      >
        {data?.peringatan?.length ? data.peringatan.map((alert, index) => (
          <div key={index} className="mb-2 flex items-start gap-3 rounded-xl border border-amber-100 bg-gradient-to-r from-amber-50/80 to-orange-50/60 p-3">
            <AlertTriangle size={17} className="mt-0.5 shrink-0 text-amber-600" />
            <div>
              <p className="text-sm font-medium text-slate-800">{alert.message}</p>
              <p className="mt-1 text-[11px] text-slate-500">{alert.type === 'SELISIH_TAGIHAN' ? alert.status : alert.type === 'PEMBAYARAN_GANDA' ? 'Transaksi duplikat' : alert.type === 'JADWAL_TANPA_ABSENSI' ? 'Jadwal tanpa absensi' : 'Nominal di luar rentang tarif'}</p>
            </div>
          </div>
        )) : <p className="text-sm text-emerald-700">Tidak ada peringatan untuk periode ini.</p>}
        {data?.meta?.total_peringatan > (data?.peringatan?.length || 0) && <p className="mt-2 text-xs text-slate-500">Menampilkan {data.peringatan.length} dari {data.meta.total_peringatan} peringatan. Peringatan keuangan diprioritaskan.</p>}
      </Panel>

      <div className="mt-4 flex flex-col gap-3 rounded-2xl bg-gradient-to-r from-blue-700 via-indigo-700 to-violet-700 p-5 text-white shadow-lg shadow-indigo-900/15 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-semibold">Aksi Cepat</p>
          <p className="mt-1 text-xs text-blue-100">Catat aktivitas operasional tanpa berpindah jauh.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a href="/absensi" className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/30 bg-white/95 px-4 text-sm font-semibold text-blue-800 shadow-sm transition hover:-translate-y-0.5 hover:bg-white">
            <ClipboardCheck size={16} /> Catat Absensi
          </a>
          <a href="/pembayaran" className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/30 bg-blue-900/20 px-4 text-sm font-semibold text-white transition hover:bg-blue-900/35">
            <PlusCircle size={16} /> Pembayaran Baru
          </a>
        </div>
      </div>

      <p className="mt-4 flex items-center gap-2 text-xs text-slate-500">
        <span className="h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_0_3px_rgba(16,185,129,0.12)]" />
        {health}
        <button onClick={load} className="ml-auto inline-flex items-center gap-1 font-medium text-blue-700 transition hover:text-indigo-700">
          <RefreshCw size={13} /> Perbarui
        </button>
      </p>
    </div>
  );
}
