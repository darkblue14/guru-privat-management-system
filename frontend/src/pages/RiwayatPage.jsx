import { useEffect, useState } from 'react';
import { Download, Search, History, ChevronLeft, ChevronRight } from 'lucide-react';
import axiosClient from '../api/axiosClient';
import { rupiah, errorMessage } from '../utils/format';
import { PageTitle, Panel, Button, Field, inputClass, Notice, Empty, Select, Skeleton, lokasiLabel } from '../components/ui';

const sessionStatusClass = (status) => {
  const colors = {
    Hadir: 'bg-brand-100 text-brand-900',
    Izin: 'bg-amber-100 text-amber-800',
    Libur: 'bg-slate-200 text-slate-700',
  };
  return `inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${colors[status] || 'bg-slate-100 text-slate-600'}`;
};

export default function RiwayatPage() {
  const [tab, setTab] = useState('sesi');
  const [data, setData] = useState([]);
  const [meta, setMeta] = useState({ page: 1, limit: 20, total: 0 });
  const [filters, setFilters] = useState({
    search: '',
    mulai: '',
    selesai: '',
    status: '',
    metode: '',
    jenis_les: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const load = async (page = 1) => {
    setLoading(true);
    setError('');
    try {
      const params = {
        page,
        limit: 20,
        ...Object.fromEntries(Object.entries(filters).filter(([, value]) => value)),
      };
      const response = await axiosClient.get(`/riwayat/${tab === 'sesi' ? 'sesi' : 'pembayaran'}`, { params });
      setData(response.data?.data || []);
      setMeta(response.data?.meta || { page, limit: 20, total: 0 });
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(1); }, [tab]);

  const exportCsv = async () => {
    try {
      const params = {
        type: tab === 'sesi' ? 'sesi' : 'pembayaran',
        ...Object.fromEntries(Object.entries(filters).filter(([, value]) => value)),
      };
      const response = await axiosClient.get('/riwayat/export', { params, responseType: 'blob' });
      const url = URL.createObjectURL(response.data);
      const link = document.createElement('a');
      link.href = url;
      link.download = `riwayat-${params.type}.csv`;
      link.click();
      URL.revokeObjectURL(url);
    } catch {
      setError('File CSV belum dapat diunduh. Periksa koneksi server.');
    }
  };

  const pages = Math.max(1, Math.ceil(meta.total / meta.limit));

  return (
    <div>
      <PageTitle
        title="Riwayat Transaksi"
        description="Telusuri catatan absensi dan pembayaran yang sudah tersimpan."
        action={<Button variant="secondary" onClick={exportCsv}><Download size={16} /> Export CSV</Button>}
      />
      {error && <div className="mb-4"><Notice type="error">{error}</Notice></div>}

      <Panel>
        <div className="mb-4 flex gap-2 rounded-xl bg-slate-100 p-1">
          <button
            onClick={() => setTab('sesi')}
            className={`flex-1 rounded-lg py-2.5 text-sm font-semibold ${tab === 'sesi' ? 'bg-white text-brand-800 shadow-sm' : 'text-slate-600'}`}
          >
            Sesi / Absensi
          </button>
          <button
            onClick={() => setTab('pembayaran')}
            className={`flex-1 rounded-lg py-2.5 text-sm font-semibold ${tab === 'pembayaran' ? 'bg-white text-brand-800 shadow-sm' : 'text-slate-600'}`}
          >
            Pembayaran
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Cari Nama Siswa">
            <div className="relative">
              <Search size={16} className="absolute left-3 top-3 text-slate-500" />
              <input
                className={`${inputClass} pl-9`}
                placeholder="Ketik nama siswa"
                value={filters.search}
                onChange={(event) => setFilters({ ...filters, search: event.target.value })}
              />
            </div>
          </Field>
          <Field label="Dari Tanggal">
            <input
              type="date"
              className={inputClass}
              value={filters.mulai}
              onChange={(event) => setFilters({ ...filters, mulai: event.target.value })}
            />
          </Field>
          <Field label="Sampai Tanggal">
            <input
              type="date"
              className={inputClass}
              value={filters.selesai}
              onChange={(event) => setFilters({ ...filters, selesai: event.target.value })}
            />
          </Field>
          {tab === 'sesi' ? (
            <Field label="Status">
              <Select
                className={inputClass}
                value={filters.status}
                onChange={(event) => setFilters({ ...filters, status: event.target.value })}
              >
                <option value="">Semua status</option>
                <option>Hadir</option>
                <option>Izin</option>
                <option>Libur</option>
              </Select>
            </Field>
          ) : (
            <Field label="Metode">
              <Select
                className={inputClass}
                value={filters.metode}
                onChange={(event) => setFilters({ ...filters, metode: event.target.value })}
              >
                <option value="">Semua metode</option>
                <option>Transfer</option>
                <option>Cash</option>
              </Select>
            </Field>
          )}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Select
            aria-label="Jenis les"
            className={`${inputClass} max-w-[170px]`}
            value={filters.jenis_les}
            onChange={(event) => setFilters({ ...filters, jenis_les: event.target.value })}
          >
            <option value="">Semua jenis les</option>
            <option>Calistung</option>
            <option>Mapel</option>
          </Select>
          <Button onClick={() => load(1)}><Search size={16} /> Terapkan Filter</Button>
          <Button
            variant="secondary"
            onClick={() => {
              setFilters({ search: '', mulai: '', selesai: '', status: '', metode: '', jenis_les: '' });
              setTimeout(() => load(1), 0);
            }}
          >
            Reset
          </Button>
        </div>
      </Panel>

      <Panel className="mt-4 !p-0">
        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-4 md:px-5">
          <div>
            <h2 className="font-semibold">{tab === 'sesi' ? 'Riwayat Absensi' : 'Riwayat Pembayaran'}</h2>
            <p className="mt-1 text-xs text-slate-600">{meta.total} catatan ditemukan</p>
          </div>
          <History size={19} className="text-slate-500" />
        </div>

        {loading ? (
          <div className="space-y-2 p-4">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-14" />)}</div>
        ) : !data.length ? (
          <div className="p-4"><Empty /></div>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs text-slate-600">
                  <tr>
                    {(tab === 'sesi'
                      ? ['Tanggal', 'Siswa', 'Tutor', 'Detail Sesi', 'Status', 'Tarif', 'Pembayaran']
                      : ['Tanggal Bayar', 'Siswa', 'Cakupan', 'Metode', 'Nominal', 'Dicatat Oleh']
                    ).map((column) => <th key={column} className="px-5 py-3 font-semibold">{column}</th>)}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.map((row, index) => (
                    <tr key={row.sesi_id || row.bayar_id || index} className="text-slate-700">
                      {tab === 'sesi' ? (
                        <>
                          <td className="px-5 py-3">{new Date(row.tanggal).toLocaleDateString('id-ID')}</td>
                          <td className="px-5 py-3">
                            <b>{row.siswa?.nama || row.siswa_id}</b>
                            <p className="text-xs text-slate-500">{row.siswa_id}</p>
                          </td>
                          <td className="px-5 py-3">{row.tutor?.nama || row.tutor_id}</td>
                          <td className="px-5 py-3">
                            <span>{row.jenis_les || row.siswa?.jenis_les || '-'}</span>
                            <p className="text-xs text-slate-500">{lokasiLabel(row.lokasi_les || row.siswa?.lokasi_les || '-')}</p>
                          </td>
                          <td className="px-5 py-3"><span className={sessionStatusClass(row.status)}>{row.status}</span></td>
                          <td className="px-5 py-3 tabular-nums">{rupiah(row.tarif_dipakai)}</td>
                          <td className="px-5 py-3">
                            {row.status !== 'Hadir' ? (
                              <span className="text-xs text-slate-500">-</span>
                            ) : row.bayar_id ? (
                              <span className="inline-flex rounded-full bg-brand-100 px-2.5 py-0.5 text-xs font-semibold text-brand-900">Lunas</span>
                            ) : (
                              <span className="inline-flex rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">Belum bayar</span>
                            )}
                          </td>
                        </>
                      ) : (
                        <>
                          <td className="px-5 py-3">{new Date(row.tanggal_bayar).toLocaleDateString('id-ID')}</td>
                          <td className="px-5 py-3">
                            <b>{row.siswa?.nama || row.siswa_id}</b>
                            <p className="text-xs text-slate-500">{row.siswa_id}</p>
                          </td>
                          <td className="px-5 py-3">{row._count?.sesi ? `${row._count.sesi} sesi` : row.periode}</td>
                          <td className="px-5 py-3">{row.metode}</td>
                          <td className="px-5 py-3 font-semibold tabular-nums">{rupiah(row.nominal)}</td>
                          <td className="px-5 py-3">{row.dicatat_oleh}</td>
                        </>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="space-y-2 p-3 md:hidden">
              {data.map((row, index) => (
                <div key={row.sesi_id || row.bayar_id || index} className="rounded-xl border border-slate-200 p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-slate-900">{row.siswa?.nama || row.siswa_id}</p>
                      <p className="mt-0.5 text-xs text-slate-600">
                        {new Date(tab === 'sesi' ? row.tanggal : row.tanggal_bayar).toLocaleDateString('id-ID')}
                      </p>
                    </div>
                    {tab === 'sesi' ? (
                      <div className="flex shrink-0 items-center gap-1.5">
                        <span className={sessionStatusClass(row.status)}>{row.status}</span>
                        {row.status === 'Hadir' && (
                          <span className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ${row.bayar_id ? 'bg-brand-100 text-brand-900' : 'bg-amber-100 text-amber-800'}`}>
                            {row.bayar_id ? 'Lunas' : 'Belum'}
                          </span>
                        )}
                      </div>
                    ) : (
                      <b className="shrink-0 text-sm tabular-nums text-slate-900">{rupiah(row.nominal)}</b>
                    )}
                  </div>
                  <p className="mt-2 text-xs text-slate-600">
                    {tab === 'sesi'
                      ? `${row.jenis_les || row.siswa?.jenis_les || '-'} · ${lokasiLabel(row.lokasi_les || row.siswa?.lokasi_les || '-')} · ${rupiah(row.tarif_dipakai)} · ${row.tutor?.nama || row.tutor_id}`
                      : `${row._count?.sesi ? `${row._count.sesi} sesi` : row.periode} · ${row.metode}`}
                  </p>
                </div>
              ))}
            </div>
          </>
        )}

        <div className="flex flex-col gap-3 border-t border-slate-100 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <span className="text-xs text-slate-600">Halaman {meta.page} dari {pages}</span>
          <div className="flex flex-wrap justify-end gap-2">
            <Button variant="secondary" disabled={meta.page <= 1} onClick={() => load(meta.page - 1)}>
              <ChevronLeft size={16} /> Sebelumnya
            </Button>
            <Button variant="secondary" disabled={meta.page >= pages} onClick={() => load(meta.page + 1)}>
              Berikutnya <ChevronRight size={16} />
            </Button>
          </div>
        </div>
      </Panel>
    </div>
  );
}
