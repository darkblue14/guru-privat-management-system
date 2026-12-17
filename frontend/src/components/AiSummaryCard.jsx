import { useEffect, useRef, useState } from 'react';
import { Bot, History, RefreshCw, X, Clock3, Sparkles } from 'lucide-react';
import axiosClient from '../api/axiosClient';
import { errorMessage, monthNow, rupiah } from '../utils/format';
import { Button, Notice, Panel, Empty } from './ui';

const formatPeriod = (month) => {
  const [year, monthNumber] = (month || monthNow()).split('-').map(Number);
  return new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric', timeZone: 'UTC' })
    .format(new Date(Date.UTC(year, monthNumber - 1, 1)));
};

const providerLabel = (status) => ({
  success: 'Ringkasan Otomatis',
  fallback: 'Ringkasan Data Sistem',
  mock: 'Mode Uji Coba',
}[status] || 'Mode Uji Coba');

export default function AiSummaryCard({ month, tutorId = '', tutorName = '', summaryVersion = '' }) {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [slowLoading, setSlowLoading] = useState(false);
  const [error, setError] = useState('');
  const [historyOpen, setHistoryOpen] = useState(false);
  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const requestId = useRef(0);
  const period = month || monthNow();
  const currentTutor = tutorId ? (tutorName || 'Tutor terpilih') : 'Semua Tutor';

  useEffect(() => {
    requestId.current += 1;
    setResult(null);
    setError('');
    setLoading(false);
  }, [month, tutorId, summaryVersion]);

  useEffect(() => {
    if (!loading) {
      setSlowLoading(false);
      return undefined;
    }
    const timer = window.setTimeout(() => setSlowLoading(true), 5000);
    return () => window.clearTimeout(timer);
  }, [loading]);

  const generate = async () => {
    const activeRequestId = requestId.current;
    setLoading(true);
    setError('');
    try {
      const response = await axiosClient.post('/ai/summary', {
        periode_bulan: period,
        ...(tutorId ? { tutor_id: tutorId } : {}),
      });
      const data = response.data?.data;
      if (activeRequestId === requestId.current) {
        setResult(data ? { ...data, summaryVersion } : null);
      }
    } catch (requestError) {
      if (activeRequestId === requestId.current) setError(errorMessage(requestError));
    } finally {
      if (activeRequestId === requestId.current) setLoading(false);
    }
  };

  const openHistory = async () => {
    setHistoryOpen(true);
    setHistoryLoading(true);
    setError('');
    try {
      const response = await axiosClient.get('/ai/summary/history', {
        params: { periode_bulan: period, ...(tutorId ? { tutor_id: tutorId } : {}) },
      });
      setHistory(response.data?.data || []);
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setHistoryLoading(false);
    }
  };

  const isCurrent = Boolean(result) && result.summaryVersion === summaryVersion;

  return (
    <>
      <Panel
        className="mb-4 border-brand-200 bg-brand-50"
        title={<span className="flex items-center gap-2"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-brand-800 text-white"><Bot size={17} /></span>Ringkasan Bisnis AI</span>}
        subtitle={`${formatPeriod(period)} • ${currentTutor}`}
        action={<span className="rounded-full bg-brand-100 px-2.5 py-1 text-[11px] font-semibold text-brand-800">Ringkasan Bulanan</span>}
      >
        {result ? (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-brand-100 px-2.5 py-1 text-[11px] font-semibold text-brand-800">{providerLabel(result.provider_status)}</span>
              <span className="text-xs text-slate-500">{result.metrics?.sesi_hadir ?? 0} sesi · {rupiah(result.metrics?.total_pemasukan)}</span>
            </div>
            <p className="text-sm leading-7 text-slate-700">{result.summary_text}</p>
            <div className="flex flex-wrap gap-2">
              <Button onClick={generate} loading={loading} disabled={isCurrent}>
                <RefreshCw size={15} /> Buat Ringkasan Lagi
              </Button>
              <Button variant="secondary" onClick={openHistory}><History size={15} /> Lihat Riwayat AI</Button>
            </div>
            {isCurrent && (
              <p className="text-xs text-slate-600">
                Ringkasan sudah sesuai catatan terbaru. Tombol aktif lagi otomatis saat ada absensi atau pembayaran baru.
              </p>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-slate-700">Buat ringkasan otomatis dari pemasukan, sesi hadir, kategori les, dan tagihan yang perlu ditindaklanjuti.</p>
            <Button onClick={generate} loading={loading}><Sparkles size={16} /> Buat Ringkasan AI Sekarang</Button>
          </div>
        )}
        {slowLoading && <p role="status" className="mt-3 text-sm text-slate-600">Sedang menyusun ringkasan keuangan... mohon tunggu sebentar.</p>}
        {error && <div className="mt-3"><Notice type="error">{error}</Notice></div>}
      </Panel>

      {historyOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-3" onClick={() => setHistoryOpen(false)}>
          <div className="max-h-[85vh] w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-xl" onClick={(event) => event.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-slate-100 p-4">
              <div>
                <h3 className="font-semibold">Riwayat Ringkasan AI</h3>
                <p className="text-xs text-slate-600">{formatPeriod(period)} • {currentTutor}</p>
              </div>
              <button onClick={() => setHistoryOpen(false)} className="grid h-10 w-10 place-items-center rounded-xl bg-canvas text-slate-700 hover:bg-brand-100" aria-label="Tutup"><X size={18} /></button>
            </div>
            <div className="max-h-[65vh] space-y-3 overflow-y-auto p-4">
              {historyLoading ? (
                <p className="py-8 text-center text-sm text-slate-600">Memuat riwayat...</p>
              ) : history.length ? history.map((item) => (
                <article key={item.id} className="rounded-xl border border-slate-200 p-3">
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-brand-800">{providerLabel(item.provider_status)}</span>
                    <span className="flex items-center gap-1 text-[11px] text-slate-500"><Clock3 size={12} />{new Date(item.created_at).toLocaleString('id-ID')}</span>
                  </div>
                  <p className="text-sm leading-6 text-slate-700">{item.summary_text}</p>
                </article>
              )) : <Empty text="Belum ada riwayat ringkasan pada periode ini." />}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
