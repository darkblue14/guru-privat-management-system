import { useCallback, useEffect, useState } from 'react';
import { Calculator, CalendarDays, Clock, Lock, Plus, Save, SlidersHorizontal } from 'lucide-react';
import axiosClient from '../api/axiosClient';
import {
  Button, Empty, Field, inputClass, Notice, PageTitle, Panel, Segmented, Select, Sheet, Skeleton, locationOptions, lokasiLabel,
} from '../components/ui';
import { FeeEstimatorSheet } from '../components/FeeEstimator';
import { errorMessage, rupiah, today } from '../utils/format';

const statuses = ['Hadir', 'Izin', 'Libur'];
const statusStyles = {
  Hadir: { selected: 'border-brand-700 bg-brand-700 text-white shadow-sm', idle: 'border-brand-200 bg-brand-50 text-brand-800 hover:bg-brand-100' },
  Izin: { selected: 'border-amber-600 bg-amber-600 text-white shadow-sm', idle: 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100' },
  Libur: { selected: 'border-slate-700 bg-slate-700 text-white shadow-sm', idle: 'border-slate-200 bg-slate-100 text-slate-700 hover:bg-slate-200' },
};

export default function TutorAttendancePage() {
  const [date, setDate] = useState(today());
  const [rows, setRows] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [expanded, setExpanded] = useState({});
  const [extraOpen, setExtraOpen] = useState(false);
  const [extra, setExtra] = useState({ siswa_id: '', status: 'Hadir', jenis_les: 'Calistung', lokasi_les: 'Tempat', tarif_dipakai: '', catatan: '' });
  const [estimator, setEstimator] = useState(null); // { mode: 'row' | 'extra' | 'standalone', jadwal_id?, jenis, lokasi }

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await axiosClient.get('/tutor/attendance', { params: { tanggal: date } });
      setRows((response.data?.data || []).map((row) => ({
        ...row,
        tarif_dipakai: row.tarif,
      })));
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }, [date]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    axiosClient.get('/tutor/students')
      .then((response) => setStudents(response.data?.data || []))
      .catch(() => setStudents([]));
  }, []);

  function changeRow(jadwalId, patch) {
    setRows((current) => current.map((row) => (row.jadwal_id === jadwalId ? { ...row, ...patch } : row)));
    setSuccess('');
  }

  const editableSelected = rows.filter((row) => row.status && !row.bayar_id);

  async function saveAttendance() {
    const payload = editableSelected.map((row) => ({
      jadwal_id: row.jadwal_id,
      tanggal: date,
      status: row.status,
      ...(Number(row.tarif_dipakai) >= 1000 ? { tarif_dipakai: Number(row.tarif_dipakai) } : {}),
      jenis_les: row.jenis_les,
      lokasi_les: row.lokasi_les,
      catatan: row.catatan || '',
    }));
    if (!payload.length) {
      setError('Pilih status absensi minimal satu jadwal yang belum dibayar.');
      return;
    }

    setSaving(true);
    setError('');
    setSuccess('');
    try {
      await axiosClient.post('/tutor/attendance', payload);
      setSuccess(`${payload.length} absensi berhasil disimpan.`);
      await load();
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setSaving(false);
    }
  }

  function selectExtraStudent(siswaId) {
    const student = students.find((item) => item.siswa_id === siswaId);
    setExtra((current) => ({
      ...current,
      siswa_id: siswaId,
      jenis_les: student?.jenis_les || current.jenis_les,
      lokasi_les: student?.lokasi_les || current.lokasi_les,
      tarif_dipakai: student ? String(student.tarif) : '',
    }));
  }

  async function saveExtra(event) {
    event.preventDefault();
    if (!extra.siswa_id) {
      setError('Pilih siswa terlebih dahulu.');
      return;
    }
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      await axiosClient.post('/tutor/attendance/extra', {
        siswa_id: extra.siswa_id,
        tanggal: date,
        status: extra.status,
        jenis_les: extra.jenis_les,
        lokasi_les: extra.lokasi_les,
        ...(Number(extra.tarif_dipakai) >= 1000 ? { tarif_dipakai: Number(extra.tarif_dipakai) } : {}),
        catatan: extra.catatan || '',
      });
      setExtraOpen(false);
      setExtra({ siswa_id: '', status: 'Hadir', jenis_les: 'Calistung', lokasi_les: 'Tempat', tarif_dipakai: '', catatan: '' });
      setSuccess('Sesi tambahan berhasil dicatat.');
      await load();
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setSaving(false);
    }
  }

  function applyEstimate(picked) {
    if (estimator?.mode === 'row') {
      changeRow(estimator.jadwal_id, {
        tarif_dipakai: picked.tarif_dipakai,
        jenis_les: picked.jenis_les,
        lokasi_les: picked.lokasi_les,
      });
    } else if (estimator?.mode === 'extra') {
      setExtra((current) => ({
        ...current,
        tarif_dipakai: String(picked.tarif_dipakai),
        jenis_les: picked.jenis_les,
        lokasi_les: picked.lokasi_les,
      }));
    }
    setEstimator(null);
  }

  return (
    <div className="min-w-0">
      <PageTitle
        title="Catat Absensi"
        description="Catat kehadiran & tarif tiap sesi. Tarif sesi bisa langsung dihitung dengan Estimasi AI."
        action={
          <div className="grid grid-cols-2 gap-2 sm:flex">
            <Button type="button" variant="secondary" className="px-3 text-xs sm:px-4 sm:text-sm" onClick={() => setEstimator({ mode: 'standalone', jenis: 'Calistung', lokasi: 'Tempat' })}>
              <Calculator size={16} /> Cek Tarif
            </Button>
            <Button type="button" className="px-3 text-xs sm:px-4 sm:text-sm" onClick={() => setExtraOpen(true)}>
              <Plus size={16} /> Tambah Sesi
            </Button>
          </div>
        }
      />
      {error && <div className="mb-4"><Notice type="error">{error}</Notice></div>}
      {success && <div className="mb-4"><Notice type="success">{success}</Notice></div>}

      <Panel className="mb-4">
        <Field label="Tanggal absensi">
          <span className="relative block max-w-sm">
            <CalendarDays size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
            <input type="date" value={date} onChange={(event) => setDate(event.target.value)} className={`${inputClass} pl-10`} />
          </span>
        </Field>
      </Panel>

      {loading ? (
        <div className="space-y-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-32" />)}</div>
      ) : !rows.length ? (
        <Empty text="Tidak ada jadwal aktif Anda pada tanggal ini. Gunakan Tambah Sesi bila ada sesi di luar jadwal." />
      ) : (
        <div className="space-y-3">
          {rows.map((row) => {
            const locked = Boolean(row.bayar_id);
            const isOpen = Boolean(expanded[row.jadwal_id]);
            return (
              <Panel key={row.jadwal_id} className="!p-4">
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                      <span className="inline-flex items-center gap-1 font-medium"><Clock size={14} />{row.jam_mulai || '--:--'}</span>
                      <span>·</span>
                      <span>{row.jadwal_id}</span>
                      {locked && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-brand-100 px-2.5 py-0.5 text-[11px] font-semibold text-brand-900">
                          <Lock size={11} /> Sudah Dibayar
                        </span>
                      )}
                    </div>
                    <h2 className="mt-1 font-bold text-slate-900">{row.siswa_nama}</h2>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs text-slate-600">
                      <span className="rounded-full bg-brand-50 px-2.5 py-0.5 font-medium text-brand-900">{row.jenis_les}</span>
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5">{lokasiLabel(row.lokasi_les)}</span>
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-semibold tabular-nums text-slate-900">{rupiah(row.tarif_dipakai)}</span>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-2 md:w-[300px]">
                    {statuses.map((status) => (
                      <button
                        key={status}
                        type="button"
                        disabled={locked}
                        aria-pressed={row.status === status}
                        onClick={() => changeRow(row.jadwal_id, { status })}
                        className={`min-h-11 rounded-full border px-2 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${statusStyles[status][row.status === status ? 'selected' : 'idle']}`}
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                </div>

                {!locked && (
                  <div className="mt-3 border-t border-slate-100 pt-2.5">
                    <button
                      type="button"
                      onClick={() => setExpanded((cur) => ({ ...cur, [row.jadwal_id]: !cur[row.jadwal_id] }))}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-800 hover:text-brand-900"
                    >
                      <SlidersHorizontal size={14} /> {isOpen ? 'Tutup detail & tarif sesi' : 'Atur tarif / lokasi / catatan sesi'}
                    </button>

                    {isOpen && (
                      <div className="mt-3 grid gap-3 rounded-2xl bg-canvas/70 p-3 sm:grid-cols-2">
                        <Field label="Tipe Pembelajaran" group>
                          <Segmented ariaLabel="Tipe Pembelajaran" value={row.jenis_les} onChange={(v) => changeRow(row.jadwal_id, { jenis_les: v })} options={['Calistung', 'Mapel']} />
                        </Field>
                        <Field label="Tempat Belajar" group>
                          <Segmented ariaLabel="Tempat Belajar" value={row.lokasi_les} onChange={(v) => changeRow(row.jadwal_id, { lokasi_les: v })} options={locationOptions} />
                        </Field>
                        <Field label="Tarif Sesi (Rp)">
                          <div className="flex gap-2">
                            <input
                              type="number"
                              min="1000"
                              step="1000"
                              className={`${inputClass} flex-1`}
                              value={row.tarif_dipakai}
                              onChange={(event) => changeRow(row.jadwal_id, { tarif_dipakai: event.target.value })}
                            />
                            <Button
                              type="button"
                              variant="soft"
                              className="shrink-0 px-3 text-xs"
                              onClick={() => setEstimator({ mode: 'row', jadwal_id: row.jadwal_id, jenis: row.jenis_les, lokasi: row.lokasi_les })}
                            >
                              <Calculator size={15} /> Estimasi
                            </Button>
                          </div>
                        </Field>
                        <Field label="Catatan (opsional)">
                          <input
                            className={inputClass}
                            maxLength={500}
                            value={row.catatan || ''}
                            onChange={(event) => changeRow(row.jadwal_id, { catatan: event.target.value })}
                            placeholder="Tambahkan catatan bila perlu"
                          />
                        </Field>
                      </div>
                    )}
                  </div>
                )}

                {row.sesi_id && !locked && (
                  <p className="mt-2 text-[11px] text-brand-700">Absensi tersimpan · masih bisa diperbarui sebelum dibayar</p>
                )}
              </Panel>
            );
          })}

          <div className="sticky bottom-2 z-10 rounded-3xl border border-slate-200 bg-white p-3 shadow-md md:p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-slate-600">{editableSelected.length} dari {rows.length} sesi siap disimpan</p>
              <Button className="w-full sm:w-auto" onClick={saveAttendance} loading={saving} disabled={!editableSelected.length}>
                <Save size={16} /> Simpan Absensi
              </Button>
            </div>
          </div>
        </div>
      )}

      <Sheet
        open={extraOpen}
        onClose={() => setExtraOpen(false)}
        title="Tambah Sesi di Luar Jadwal"
        subtitle={`Tanggal ${date} · khusus siswa binaan Anda.`}
      >
        <form onSubmit={saveExtra} className="flex-1 space-y-3 overflow-y-auto px-5 pb-6">
          <Field label="Siswa" required>
            <Select required className={inputClass} value={extra.siswa_id} onChange={(e) => selectExtraStudent(e.target.value)}>
              <option value="">Pilih siswa binaan</option>
              {students.map((item) => (
                <option key={item.siswa_id} value={item.siswa_id}>{item.nama} · {item.jenis_les}</option>
              ))}
            </Select>
          </Field>
          <Field label="Tipe Pembelajaran" group>
            <Segmented ariaLabel="Tipe Pembelajaran" value={extra.jenis_les} onChange={(v) => setExtra({ ...extra, jenis_les: v })} options={['Calistung', 'Mapel']} />
          </Field>
          <Field label="Tempat Belajar" group>
            <Segmented ariaLabel="Tempat Belajar" value={extra.lokasi_les} onChange={(v) => setExtra({ ...extra, lokasi_les: v })} options={locationOptions} />
          </Field>
          <Field label="Tarif Sesi (Rp)" required>
            <div className="flex gap-2">
              <input
                required
                type="number"
                min="1000"
                step="1000"
                className={`${inputClass} flex-1`}
                value={extra.tarif_dipakai}
                onChange={(e) => setExtra({ ...extra, tarif_dipakai: e.target.value })}
                placeholder="Contoh: 25000"
              />
              <Button
                type="button"
                variant="soft"
                className="shrink-0 px-3 text-xs"
                onClick={() => setEstimator({ mode: 'extra', jenis: extra.jenis_les, lokasi: extra.lokasi_les })}
              >
                <Calculator size={15} /> Estimasi
              </Button>
            </div>
          </Field>
          <Field label="Status">
            <Select className={inputClass} value={extra.status} onChange={(e) => setExtra({ ...extra, status: e.target.value })}>
              <option>Hadir</option>
              <option>Izin</option>
              <option>Libur</option>
            </Select>
          </Field>
          <Field label="Catatan">
            <input className={inputClass} value={extra.catatan} onChange={(e) => setExtra({ ...extra, catatan: e.target.value })} placeholder="Opsional" />
          </Field>
          <div className="flex gap-2 pt-2">
            <Button type="button" variant="secondary" className="flex-1" onClick={() => setExtraOpen(false)}>Batal</Button>
            <Button className="flex-1" loading={saving}>Simpan Sesi</Button>
          </div>
        </form>
      </Sheet>

      <FeeEstimatorSheet
        open={Boolean(estimator)}
        onClose={() => setEstimator(null)}
        endpoint="/tutor/predict-fee"
        initialJenis={estimator?.jenis || 'Calistung'}
        initialLokasi={estimator?.lokasi || 'Tempat'}
        title={estimator?.mode === 'standalone' ? 'Cek Estimasi Tarif' : 'Hitung Estimasi Tarif Sesi'}
        subtitle={estimator?.mode === 'standalone' ? 'Simulasi cepat tarif per pertemuan.' : 'Hitung saran tarif lalu langsung pasang ke sesi.'}
        onApply={estimator?.mode === 'standalone' ? undefined : applyEstimate}
      />
    </div>
  );
}
