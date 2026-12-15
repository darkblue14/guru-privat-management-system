import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowUpRight,
  CalendarDays,
  Calculator,
  ClipboardCheck,
  FileBarChart2,
  PlusCircle,
  RefreshCw,
} from 'lucide-react';
import { Cell, Pie, PieChart, ResponsiveContainer } from 'recharts';
import axiosClient from '../api/axiosClient';
import { rupiah, monthNow, errorMessage } from '../utils/format';
import { PageTitle, Panel, Button, Notice, Empty, Skeleton } from '../components/ui';
import AiSummaryCard from '../components/AiSummaryCard';

const donutColors = ['#1f7a4d', '#cbd5ce', '#7fcb9f', '#d97706'];

const formatMonthLabel = (monthStr) => {
  const [y, m] = monthStr.split('-').map(Number);
  return new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric', timeZone: 'UTC' })
    .format(new Date(Date.UTC(y, m - 1, 1)));
};

const compactRupiah = (value) => {
  const n = Number(value || 0);
  if (n >= 1000000) return `${(n / 1000000).toLocaleString('id-ID', { maximumFractionDigits: 1 })} jt`;
  if (n >= 1000) return `${Math.round(n / 1000).toLocaleString('id-ID')} rb`;
  return `Rp ${n.toLocaleString('id-ID')}`;
};

// Grafik pemasukan per minggu (W1-W5) dengan penanda "puncak" pada minggu tertinggi
function WeeklyIncomeBars({ rows }) {
  const max = Math.max(0, ...rows.map((item) => item.pemasukan));
  const peakWeek = max > 0 ? rows.find((item) => item.pemasukan === max)?.minggu : null;

  return (
    <div>
      <div className="flex h-52 items-end gap-2.5 pt-6 sm:gap-4">
        {rows.map((item) => {
          const isPeak = item.minggu === peakWeek && item.pemasukan > 0;
          const ratio = max > 0 ? item.pemasukan / max : 0;
          const heightPct = item.pemasukan > 0 ? Math.max(14, Math.round(ratio * 100)) : 8;
          return (
            <div key={item.minggu} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1.5" title={`${item.minggu}: ${rupiah(item.pemasukan)}`}>
              <span className={`text-[11px] font-bold leading-none ${isPeak ? 'rounded-full bg-brand-100 px-2 py-0.5 text-brand-900' : 'text-slate-600'}`}>
                {isPeak ? 'puncak' : item.pemasukan > 0 ? compactRupiah(item.pemasukan) : ''}
              </span>
              <div className="flex h-36 w-full items-end">
                <div
                  className={`w-full rounded-t-2xl transition-all ${
                    isPeak ? 'hero-card' : item.pemasukan > 0 ? 'bg-brand-500' : 'hatch border border-slate-300'
                  }`}
                  style={{ height: `${heightPct}%` }}
                />
              </div>
              <p className={`text-xs font-semibold ${isPeak ? 'text-brand-900' : 'text-slate-600'}`}>{item.minggu}</p>
            </div>
          );
        })}
      </div>
      {peakWeek && (
        <p className="mt-3 text-xs text-slate-600">
          Puncak pemasukan bulan ini di <b className="text-slate-900">{peakWeek}</b> ({rupiah(max)}).
        </p>
      )}
    </div>
  );
}

// Donut persentase utama di tengah + legend 2 baris seperti wireframe
function ShareDonut({ data, nameKey, labelFor = (x) => x, empty = 'Belum ada data bulan ini.' }) {
  const rows = (data || []).filter((item) => item.jumlah > 0).sort((a, b) => b.jumlah - a.jumlah);
  const total = rows.reduce((sum, item) => sum + item.jumlah, 0);
  if (!rows.length) return <Empty text={empty} />;
  const topPct = Math.round((rows[0].jumlah / total) * 100);

  return (
    <div className="flex flex-col items-center">
      <div className="relative h-36 w-36">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={rows} dataKey="jumlah" nameKey={nameKey} innerRadius={46} outerRadius={66} paddingAngle={3} cornerRadius={6} strokeWidth={0} isAnimationActive={false}>
              {rows.map((item, index) => <Cell key={item[nameKey]} fill={donutColors[index % donutColors.length]} />)}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
          <div>
            <p className="text-2xl font-extrabold leading-none text-slate-900">{topPct}%</p>
            <p className="mt-0.5 text-[10px] font-medium text-slate-600">{labelFor(rows[0][nameKey])}</p>
          </div>
        </div>
      </div>
      <ul className="mt-3 w-full space-y-1.5 text-xs">
        {rows.map((item, index) => (
          <li key={item[nameKey]} className="flex items-center justify-between gap-2">
            <span className="flex min-w-0 items-center gap-2 text-slate-700">
              <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: donutColors[index % donutColors.length] }} />
              <span className="truncate">{labelFor(item[nameKey])}</span>
            </span>
            <b className="shrink-0 tabular-nums text-slate-900">{Math.round((item.jumlah / total) * 100)}%</b>
          </li>
        ))}
      </ul>
    </div>
  );
}

// Pil vertikal per hari (Sen-Min)
function DayPills({ rows }) {
  const max = Math.max(1, ...rows.map((item) => item.jumlah));
  const busiest = rows.reduce((best, item) => (item.jumlah > best.jumlah ? item : best), rows[0]);
  return (
    <div>
      <div className="flex h-40 items-end gap-2 sm:gap-2.5">
        {rows.map((item) => {
          const level = item.jumlah / max;
          const tone = level >= 0.99 && item.jumlah > 0 ? 'bg-brand-900' : level > 0.66 ? 'bg-brand-600' : level > 0.33 ? 'bg-brand-300' : 'hatch border border-slate-300';
          return (
            <div key={item.hari} className="flex h-full flex-1 flex-col items-center justify-end gap-1" title={`${item.hari}: ${item.jumlah} sesi`}>
              <span className="text-[11px] font-bold text-slate-700">{item.jumlah}</span>
              <div className={`w-full rounded-full ${tone}`} style={{ height: `${Math.max(14, level * 78)}%` }} />
            </div>
          );
        })}
      </div>
      <div className="mt-2 flex gap-2 sm:gap-2.5">
        {rows.map((item) => <p key={item.hari} className="flex-1 text-center text-[11px] font-medium text-slate-600">{String(item.hari).slice(0, 3)}</p>)}
      </div>
      {busiest?.jumlah > 0 && <p className="mt-3 text-xs text-slate-600">Hari tersibuk: <b className="text-slate-900">{busiest.hari}</b> ({busiest.jumlah} sesi)</p>}
    </div>
  );
}

function KpiCard({ label, value, sub, to, hero, loading }) {
  if (loading) return <Skeleton className="h-32" />;
  return (
    <div className={`relative min-w-0 overflow-hidden rounded-3xl p-4 md:p-5 ${hero ? 'hero-card text-white' : 'border border-white bg-white text-slate-900'}`}>
      <div className="flex items-start justify-between gap-2">
        <span className={`text-xs font-semibold md:text-sm ${hero ? 'text-brand-100' : 'text-slate-700'}`}>{label}</span>
        <Link to={to} aria-label={`Buka ${label}`} className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border ${hero ? 'border-white bg-white text-brand-800' : 'border-slate-300 text-slate-700 hover:bg-brand-50'}`}>
          <ArrowUpRight size={16} />
        </Link>
      </div>
      <p className="mt-3 whitespace-nowrap text-[clamp(1rem,4.6vw,1.5rem)] font-extrabold leading-tight tracking-tight tabular-nums md:text-2xl xl:text-[1.65rem]">{value}</p>
      <p className={`mt-2 truncate text-[11px] font-medium ${hero ? 'text-brand-200' : 'text-brand-700'}`}>{sub}</p>
    </div>
  );
}

export default function DashboardPage() {
  const month = monthNow();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatedAt, setUpdatedAt] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const summary = await axiosClient.get('/dashboard/summary', { params: { bulan: month } });
      setData(summary.data?.data || null);
      setUpdatedAt(new Date());
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }, [month]);

  useEffect(() => { load(); }, [load]);

  const kpi = data?.kpi || {};
  const attendanceRows = data?.breakdown?.per_kehadiran || [];
  const hadirRow = attendanceRows.find((r) => r.status === 'Hadir');
  const totalSesiBulan = attendanceRows.reduce((sum, r) => sum + r.jumlah, 0);
  const kehadiranPersen = hadirRow?.persentase ?? 0;

  const summaryVersion = JSON.stringify({
    month,
    kpi,
    murid_aktif: data?.meta?.murid_aktif,
    tagihan_pending: data?.meta?.tagihan_pending,
    kategori: data?.breakdown?.per_jenis_les,
  });

  const cards = [
    [
      'Pemasukan',
      rupiah(kpi.pemasukan_bulan_ini),
      kpi.estimasi_pemasukan
        ? `Estimasi sesi ${rupiah(kpi.estimasi_pemasukan)}`
        : kpi.delta_pemasukan_vs_bulan_lalu == null
          ? 'Pemasukan bulan ini'
          : `${kpi.delta_pemasukan_vs_bulan_lalu >= 0 ? '+' : ''}${kpi.delta_pemasukan_vs_bulan_lalu}% dari bulan lalu`,
      '/laporan',
    ],
    ['Sesi terlaksana', `${kpi.les_terlaksana || 0} sesi`, 'Sesi berstatus Hadir', '/absensi'],
    ['Kehadiran', `${kehadiranPersen}%`, totalSesiBulan ? `${hadirRow?.jumlah || 0} dari ${totalSesiBulan} sesi` : 'Belum ada sesi', '/laporan'],
    ['Murid aktif', `${data?.meta?.murid_aktif || 0} murid`, `${kpi.murid_minggu_ini || 0} murid hadir minggu ini`, '/master/siswa'],
  ];

  const topTutors = (data?.breakdown?.per_tutor || []).slice(0, 6);
  const maxTutorIncome = Math.max(1, ...topTutors.map((t) => t.pemasukan));
  const showSkeleton = loading && !data;

  return (
    <div className="min-w-0">
      <PageTitle
        title="Dashboard"
        description="Ringkasan operasional dan keuangan bulan berjalan."
        action={
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white bg-white px-4 text-sm font-semibold text-slate-800">
              <CalendarDays size={16} className="text-brand-700" />
              {formatMonthLabel(month)}
            </span>
            <Link to="/laporan" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-brand-700 bg-white px-4 text-sm font-semibold text-brand-800 transition-colors hover:bg-brand-50">
              <FileBarChart2 size={16} /> Laporan &amp; Filter
            </Link>
          </div>
        }
      />

      {/* Aksi cepat di paling awal halaman */}
      <div className="-mx-3 mb-4 flex gap-2 overflow-x-auto px-3 pb-1 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0" aria-label="Aksi cepat">
        <Link to="/absensi" className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-brand-700 px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-800">
          <ClipboardCheck size={18} /> Catat Absensi
        </Link>
        <Link to="/pembayaran" className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-full border border-brand-700 bg-white px-5 text-sm font-semibold text-brand-800 transition-colors hover:bg-brand-50">
          <PlusCircle size={18} /> Pembayaran Baru
        </Link>
        <Link to="/estimasi-tarif" className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-full border border-brand-700 bg-white px-5 text-sm font-semibold text-brand-800 transition-colors hover:bg-brand-50">
          <Calculator size={18} /> Estimasi Tarif
        </Link>
      </div>

      {error && <div className="mb-4"><Notice type="error">{error}</Notice></div>}

      {/* Baris KPI: 2x2 di mobile, 4 kolom horizontal di desktop */}
      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map(([label, value, sub, to], index) => (
          <KpiCard key={label} label={label} value={value} sub={sub} to={to} hero={index === 0} loading={showSkeleton} />
        ))}
      </div>

      {/* Baris 2 (Desktop horizontal 2 kolom, mobile stacking): Pemasukan per minggu + Perlu Dicek (Warning) */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.45fr_1fr]">
        <Panel
          title="Pemasukan per Minggu"
          subtitle={updatedAt ? `Rentang W1–W5 · diperbarui ${updatedAt.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}` : 'Distribusi pemasukan bulan ini (W1–W5).'}
          action={
            <Button variant="secondary" className="min-h-9 px-3 py-1.5 text-xs" onClick={load} disabled={loading} aria-label="Refresh data">
              <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh
            </Button>
          }
        >
          {showSkeleton ? <Skeleton className="h-52 w-full" /> : data?.grafik?.pemasukan_per_minggu?.length ? (
            <WeeklyIncomeBars rows={data.grafik.pemasukan_per_minggu} />
          ) : <Empty text="Belum ada pemasukan pada bulan ini." />}
        </Panel>

        <Panel
          title="Perlu Dicek"
          subtitle="Peringatan anomali bulan ini."
          action={
            <span className="shrink-0 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
              {data?.meta?.total_peringatan || 0} peringatan
            </span>
          }
        >
          {showSkeleton ? (
            <div className="space-y-2">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-14" />)}</div>
          ) : data?.peringatan?.length ? (
            <div className="max-h-60 space-y-2 overflow-y-auto pr-1">
              {data.peringatan.map((alert, index) => (
                <div key={index} className="flex items-start gap-2.5 rounded-2xl bg-amber-50 p-3">
                  <AlertTriangle size={16} className="mt-0.5 shrink-0 text-amber-700" />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold leading-5 text-slate-900 sm:text-sm">{alert.message}</p>
                    <p className="mt-0.5 text-[11px] text-slate-600">
                      {alert.type === 'SELISIH_TAGIHAN' ? alert.status : alert.type === 'PEMBAYARAN_GANDA' ? 'Transaksi duplikat' : alert.type === 'JADWAL_TANPA_ABSENSI' ? 'Jadwal tanpa absensi' : 'Nominal di luar rentang tarif'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="rounded-2xl bg-brand-50 p-4 text-sm font-medium text-brand-800">Tidak ada peringatan untuk bulan ini.</p>
          )}
          {data?.meta?.total_peringatan > (data?.peringatan?.length || 0) && (
            <p className="mt-2.5 text-xs text-slate-600">
              Menampilkan {data.peringatan.length} dari {data.meta.total_peringatan} peringatan.
            </p>
          )}
        </Panel>
      </div>

      {/* Baris 3 (Desktop horizontal 3 kolom persis referensi, mobile stacking): Tutor teratas + Jenis les + Tempat belajar */}
      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr]">
        <Panel title="Tutor Teratas" subtitle="Estimasi pemasukan dari sesi Hadir bulan ini." className="md:col-span-2 lg:col-span-1">
          {showSkeleton ? (
            <div className="space-y-3">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-7" />)}</div>
          ) : topTutors.length ? (
            <div className="space-y-3">
              {topTutors.map((tutor) => (
                <div key={tutor.tutor_id} title={`${tutor.nama}: ${rupiah(tutor.pemasukan)}`}>
                  <div className="mb-1 flex items-center justify-between gap-2 text-xs">
                    <span className="truncate font-medium text-slate-700">{tutor.nama}</span>
                    <b className="shrink-0 tabular-nums text-slate-900">{compactRupiah(tutor.pemasukan)}</b>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-brand-50">
                    <div className="h-full rounded-full bg-brand-600" style={{ width: `${Math.max(tutor.pemasukan > 0 ? 6 : 0, (tutor.pemasukan / maxTutorIncome) * 100)}%` }} />
                  </div>
                </div>
              ))}
            </div>
          ) : <Empty text="Belum ada sesi tutor bulan ini." />}
        </Panel>

        <Panel title="Jenis Les" subtitle="Proporsi sesi bulan ini.">
          {showSkeleton ? <Skeleton className="h-44 w-full" /> : <ShareDonut data={data?.breakdown?.per_jenis_les} nameKey="jenis_les" />}
        </Panel>

        <Panel title="Tempat Belajar" subtitle="Di tempat les vs tempat pelajar.">
          {showSkeleton ? <Skeleton className="h-44 w-full" /> : (
            <ShareDonut
              data={data?.breakdown?.per_lokasi}
              nameKey="lokasi_les"
              labelFor={(x) => (x === 'Rumah' ? 'Di Tempat Pelajar' : 'Di Tempat Les')}
            />
          )}
        </Panel>
      </div>

      {/* Baris 4 (Desktop horizontal 2 kolom, mobile stacking): Ringkasan AI + Kepadatan per hari */}
      <div className="mt-4 grid grid-cols-1 items-start gap-4 lg:grid-cols-[1.35fr_1fr]">
        <AiSummaryCard month={month} tutorId="" tutorName="" summaryVersion={summaryVersion} />
        <Panel title="Kepadatan Les per Hari" subtitle="Jumlah sesi Hadir per hari pada bulan ini.">
          {showSkeleton ? <Skeleton className="h-44 w-full" /> : data?.grafik?.les_per_hari?.length ? <DayPills rows={data.grafik.les_per_hari} /> : <Empty />}
        </Panel>
      </div>
    </div>
  );
}
