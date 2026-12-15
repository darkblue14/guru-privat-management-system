import { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Download, RefreshCw, RotateCcw } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import axiosClient from '../api/axiosClient';
import { errorMessage, monthNow, rupiah } from '../utils/format';
import { Button, Empty, Field, Notice, PageTitle, Panel, Select, Skeleton, inputClass, lokasiLabel } from '../components/ui';

const statusBadge = (status) => {
  const styles = {
    Hadir: 'bg-brand-100 text-brand-900',
    Izin: 'bg-amber-100 text-amber-800',
    Libur: 'bg-slate-200 text-slate-700',
  };
  return `inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${styles[status] || 'bg-slate-100 text-slate-600'}`;
};

const formatAxis = (value) => (
  value >= 1000000 ? `${Number((value / 1000000).toFixed(1))}jt`
    : value >= 1000 ? `${Math.round(value / 1000)}rb` : value
);

const defaultFilters = () => ({
  periode: '6m',
  bulan: monthNow(),
  tutor_id: '',
  jenis_les: '',
  lokasi_les: '',
  status: '',
});

function buildPageNumbers(current, total) {
  if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1);
  const set = new Set([1, total, current - 1, current, current + 1].filter((p) => p >= 1 && p <= total));
  return [...set].sort((a, b) => a - b);
}

export default function LaporanPage() {
  const [draft, setDraft] = useState(defaultFilters);
  const [applied, setApplied] = useState(defaultFilters);
  const [tutors, setTutors] = useState([]);
  const [report, setReport] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    axiosClient.get('/tutors', { params: { limit: 100 } })
      .then((res) => setTutors(res.data?.data || []))
      .catch(() => setTutors([]));
  }, []);

  const buildParams = (f, pageNum) => ({
    periode: f.periode,
    ...(f.periode === 'bulan' && f.bulan ? { bulan: f.bulan } : {}),
    ...(f.tutor_id ? { tutor_id: f.tutor_id } : {}),
    ...(f.jenis_les ? { jenis_les: f.jenis_les } : {}),
    ...(f.lokasi_les ? { lokasi_les: f.lokasi_les } : {}),
    ...(f.status ? { status: f.status } : {}),
    ...(pageNum ? { page: pageNum, limit: 15 } : {}),
  });

  const load = useCallback(async (activeFilters, targetPage = 1) => {
    setLoading(true);
    setError('');
    try {
      const res = await axiosClient.get('/laporan', { params: buildParams(activeFilters, targetPage) });
      setReport(res.data?.data || null);
      setPage(targetPage);
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(applied, 1); }, [applied, load]);

  const applyFilters = () => {
    setApplied({ ...draft });
  };

  const resetFilters = () => {
    const clean = defaultFilters();
    setDraft(clean);
    setApplied(clean);
  };

  const handleBarClick = (barData) => {
    if (!barData?.bulan) return;
    const next = { ...applied, periode: 'bulan', bulan: barData.bulan };
    setDraft(next);
    setApplied(next);
  };

  const exportCsv = async () => {
    setExporting(true);
    setError('');
    try {
      const res = await axiosClient.get('/laporan/export', {
        params: buildParams(applied),
        responseType: 'blob',
      });
      const url = URL.createObjectURL(res.data);
      const link = document.createElement('a');
      link.href = url;
      link.download = `laporan-sesi-${applied.periode === 'bulan' ? applied.bulan : applied.periode}.csv`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setExporting(false);
    }
  };

  const kpi = report?.kpi || {};
  const chartRows = report?.grafik_bulanan || [];
  const detailRows = report?.detail_sesi || [];
  const meta = report?.meta || { page: 1, total: 0, total_pages: 1 };
  const maxMonthIncome = Math.max(0, ...chartRows.map((r) => r.pemasukan));
  const showSkeleton = loading && !report;
  const hasActiveFilter = Boolean(
    applied.periode !== '6m' || applied.tutor_id || applied.jenis_les || applied.lokasi_les || applied.status
  );
  const pageNumbers = buildPageNumbers(meta.page, meta.total_pages);

  return (
    <div className="min-w-0">
      <PageTitle
        title="Laporan"
        description="Analisis pemasukan bulanan dan detail sesi dengan filter lengkap."
        action={
          <Button variant="secondary" className="w-full sm:w-auto" onClick={() => load(applied, page)} disabled={loading}>
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} /> Refresh
          </Button>
        }
      />

      {/* Filter Bar horizontal di desktop, rapi di mobile */}
      <Panel className="mb-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <Field label="Periode">
            <Select className={inputClass} value={draft.periode} onChange={(e) => setDraft({ ...draft, periode: e.target.value })}>
              <option value="6m">6 Bulan Terakhir</option>
              <option value="3m">3 Bulan Terakhir</option>
              <option value="12m">12 Bulan Terakhir</option>
              <option value="bulan">Bulan Tertentu</option>
            </Select>
          </Field>

          {draft.periode === 'bulan' && (
            <Field label="Pilih Bulan">
              <input
                type="month"
                className={inputClass}
                value={draft.bulan}
                onChange={(e) => setDraft({ ...draft, bulan: e.target.value })}
              />
            </Field>
          )}

          <Field label="Tutor">
            <Select className={inputClass} value={draft.tutor_id} onChange={(e) => setDraft({ ...draft, tutor_id: e.target.value })}>
              <option value="">Semua tutor</option>
              {tutors.map((t) => <option key={t.tutor_id} value={t.tutor_id}>{t.nama}</option>)}
            </Select>
          </Field>

          <Field label="Jenis Les">
            <Select className={inputClass} value={draft.jenis_les} onChange={(e) => setDraft({ ...draft, jenis_les: e.target.value })}>
              <option value="">Semua jenis</option>
              <option value="Calistung">Calistung</option>
              <option value="Mapel">Mapel</option>
            </Select>
          </Field>

          <Field label="Lokasi">
            <Select className={inputClass} value={draft.lokasi_les} onChange={(e) => setDraft({ ...draft, lokasi_les: e.target.value })}>
              <option value="">Semua lokasi</option>
              <option value="Tempat">Di Tempat Les</option>
              <option value="Rumah">Di Tempat Pelajar</option>
            </Select>
          </Field>

          <Field label="Status">
            <Select className={inputClass} value={draft.status} onChange={(e) => setDraft({ ...draft, status: e.target.value })}>
              <option value="">Semua status</option>
              <option value="Hadir">Hadir</option>
              <option value="Izin">Izin</option>
              <option value="Libur">Libur</option>
            </Select>
          </Field>

          <div className={`flex items-end gap-2 ${draft.periode === 'bulan' ? 'sm:col-span-2 lg:col-span-6 lg:justify-end' : ''}`}>
            <Button type="button" className="min-w-0 flex-1 lg:flex-none" onClick={applyFilters} loading={loading}>
              Terapkan
            </Button>
            {hasActiveFilter && (
              <Button type="button" variant="secondary" className="shrink-0 px-3" onClick={resetFilters} aria-label="Reset filter" title="Reset filter">
                <RotateCcw size={16} />
              </Button>
            )}
          </div>
        </div>

        {report?.periode && (
          <p className="mt-3 text-xs text-slate-600">
            Menampilkan data periode <b className="text-slate-900">{report.periode.mulai}</b> s/d <b className="text-slate-900">{report.periode.selesai}</b>.
          </p>
        )}
      </Panel>

      {error && <div className="mb-4"><Notice type="error">{error}</Notice></div>}

      {/* 3 KPI Cards persis wireframe Laporan */}
      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {showSkeleton ? [0, 1, 2].map((i) => <Skeleton key={i} className="h-28" />) : (
          <>
            <div className="hero-card min-w-0 overflow-hidden rounded-3xl p-4 text-white md:p-5">
              <p className="text-xs font-semibold text-brand-100 md:text-sm">Total pemasukan</p>
              <p className="mt-2 whitespace-nowrap text-[clamp(1.25rem,5vw,1.75rem)] font-extrabold leading-tight tracking-tight tabular-nums">
                {rupiah(kpi.total_pemasukan)}
              </p>
              <p className="mt-1.5 text-[11px] text-brand-200">Estimasi sesi {rupiah(kpi.estimasi_sesi)}</p>
            </div>
            <div className="min-w-0 rounded-3xl border border-white bg-white p-4 md:p-5">
              <p className="text-xs font-semibold text-slate-700 md:text-sm">Total sesi</p>
              <p className="mt-2 text-2xl font-extrabold tracking-tight tabular-nums text-slate-900 md:text-3xl">
                {(kpi.total_sesi || 0).toLocaleString('id-ID')}
              </p>
              <p className="mt-1.5 text-[11px] text-slate-600">
                {kpi.sesi_hadir || 0} hadir · {kpi.sesi_izin || 0} izin · {kpi.sesi_libur || 0} libur
              </p>
            </div>
            <div className="min-w-0 rounded-3xl border border-white bg-white p-4 md:p-5">
              <p className="text-xs font-semibold text-slate-700 md:text-sm">Kehadiran</p>
              <p className="mt-2 text-2xl font-extrabold tracking-tight tabular-nums text-brand-800 md:text-3xl">
                {kpi.kehadiran_persen ?? 0}%
              </p>
              <p className="mt-1.5 text-[11px] text-slate-600">Rasio sesi berstatus Hadir</p>
            </div>
          </>
        )}
      </div>

      {/* Grafik Pemasukan per bulan */}
      <Panel
        title="Pemasukan per bulan"
        subtitle="Klik salah satu bulan pada grafik untuk memfilter detail ke bulan tersebut."
        className="mb-4"
      >
        <div className="h-64">
          {showSkeleton ? <Skeleton className="h-full w-full" /> : chartRows.length ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartRows} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#d5ded8" />
                <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: '#475569', fontSize: 12 }} />
                <YAxis tickFormatter={formatAxis} tickLine={false} axisLine={false} width={48} tick={{ fill: '#475569', fontSize: 12 }} />
                <Tooltip
                  cursor={{ fill: '#effaf3' }}
                  formatter={(value) => [rupiah(value), 'Pemasukan']}
                  labelFormatter={(_, payload) => payload?.[0]?.payload?.bulan || ''}
                />
                <Bar dataKey="pemasukan" radius={[10, 10, 0, 0]} maxBarSize={52} isAnimationActive={false} onClick={(entry) => handleBarClick(entry)} className="cursor-pointer">
                  {chartRows.map((item) => {
                    const highlight = item.selected || (applied.periode !== 'bulan' && maxMonthIncome > 0 && item.pemasukan === maxMonthIncome);
                    return <Cell key={item.bulan} fill={highlight ? '#145032' : '#2a9460'} />;
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : <Empty text="Belum ada data pemasukan untuk filter ini." />}
        </div>
      </Panel>

      {/* Detail sesi + Export CSV + Paginasi */}
      <Panel className="!p-0">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-4 md:px-5">
          <div>
            <h2 className="font-semibold text-slate-900">Detail sesi</h2>
            <p className="mt-0.5 text-xs text-slate-600">{meta.total.toLocaleString('id-ID')} sesi ditemukan</p>
          </div>
          <Button variant="secondary" className="min-h-10 px-4 text-xs sm:text-sm" onClick={exportCsv} loading={exporting}>
            <Download size={16} /> Export CSV
          </Button>
        </div>

        {loading ? (
          <div className="space-y-2 p-4">{[0, 1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-12" />)}</div>
        ) : !detailRows.length ? (
          <div className="p-4"><Empty text="Tidak ada sesi yang cocok dengan filter ini." /></div>
        ) : (
          <>
            {/* Tabel Desktop (>= md) */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs text-slate-600">
                  <tr>
                    {['Tanggal', 'Murid', 'Tutor', 'Jenis', 'Lokasi', 'Status', 'Pemasukan'].map((col) => (
                      <th key={col} className={`whitespace-nowrap px-5 py-3 font-semibold ${col === 'Pemasukan' ? 'text-right' : ''}`}>
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {detailRows.map((row) => (
                    <tr key={row.sesi_id} className="text-slate-700 hover:bg-brand-50/40">
                      <td className="whitespace-nowrap px-5 py-3">{new Date(row.tanggal).toLocaleDateString('id-ID')}</td>
                      <td className="px-5 py-3 font-semibold text-slate-900">{row.nama_siswa}</td>
                      <td className="px-5 py-3">{row.nama_tutor}</td>
                      <td className="px-5 py-3">{row.jenis_les}</td>
                      <td className="whitespace-nowrap px-5 py-3">{lokasiLabel(row.lokasi_les)}</td>
                      <td className="px-5 py-3"><span className={statusBadge(row.status)}>{row.status}</span></td>
                      <td className="whitespace-nowrap px-5 py-3 text-right font-semibold tabular-nums text-slate-900">
                        {rupiah(row.pemasukan)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Kartu Mobile (< md) */}
            <div className="space-y-2 p-3 md:hidden">
              {detailRows.map((row) => (
                <article key={row.sesi_id} className="rounded-2xl border border-slate-200 p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-slate-900">{row.nama_siswa}</p>
                      <p className="mt-0.5 text-xs text-slate-600">{new Date(row.tanggal).toLocaleDateString('id-ID')} · {row.nama_tutor}</p>
                    </div>
                    <b className="shrink-0 text-sm tabular-nums text-slate-900">{rupiah(row.pemasukan)}</b>
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs">
                    <span className={statusBadge(row.status)}>{row.status}</span>
                    <span className="rounded-full bg-brand-50 px-2.5 py-0.5 font-medium text-brand-900">{row.jenis_les}</span>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-slate-700">{lokasiLabel(row.lokasi_les)}</span>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}

        {/* Paginasi bernomor ‹ 1 2 3 › */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-4 py-3 md:px-5">
          <span className="text-xs text-slate-600">Halaman {meta.page} dari {meta.total_pages}</span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={meta.page <= 1 || loading}
              onClick={() => load(applied, meta.page - 1)}
              aria-label="Halaman sebelumnya"
              className="grid h-10 w-10 place-items-center rounded-full border border-slate-200 bg-white text-slate-700 hover:bg-brand-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={16} />
            </button>
            {pageNumbers.map((num, idx) => (
              <span key={num} className="flex items-center gap-1">
                {idx > 0 && num - pageNumbers[idx - 1] > 1 && <span className="px-1 text-xs text-slate-400">…</span>}
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => load(applied, num)}
                  className={`grid h-10 min-w-10 place-items-center rounded-full px-2 text-xs font-semibold transition-colors ${
                    num === meta.page ? 'bg-brand-700 text-white' : 'text-slate-700 hover:bg-brand-100'
                  }`}
                >
                  {num}
                </button>
              </span>
            ))}
            <button
              type="button"
              disabled={meta.page >= meta.total_pages || loading}
              onClick={() => load(applied, meta.page + 1)}
              aria-label="Halaman berikutnya"
              className="grid h-10 w-10 place-items-center rounded-full border border-slate-200 bg-white text-slate-700 hover:bg-brand-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </Panel>
    </div>
  );
}
