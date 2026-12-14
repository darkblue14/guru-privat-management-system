import { useEffect, useState } from 'react';
import { Plus, Save, CalendarDays, Clock, Calculator, SlidersHorizontal, Lock } from 'lucide-react';
import axiosClient from '../api/axiosClient';
import { today, errorMessage, rupiah } from '../utils/format';
import {
  PageTitle, Panel, Button, Field, inputClass, Notice, Empty, Select, Segmented, Sheet, Skeleton, locationOptions, lokasiLabel,
} from '../components/ui';
import { FeeEstimatorSheet } from '../components/FeeEstimator';

const attendanceButtonStyles = {
  Hadir: {
    selected: 'border-brand-700 bg-brand-700 text-white shadow-sm',
    idle: 'border-brand-200 bg-brand-50 text-brand-800 hover:bg-brand-100',
  },
  Izin: {
    selected: 'border-amber-600 bg-amber-600 text-white shadow-sm',
    idle: 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100',
  },
  Libur: {
    selected: 'border-slate-700 bg-slate-700 text-white shadow-sm',
    idle: 'border-slate-200 bg-slate-100 text-slate-700 hover:bg-slate-200',
  },
};

export default function AbsensiPage() {
  const [date, setDate] = useState(today());
  const [tutor, setTutor] = useState('');
  const [rows, setRows] = useState([]);
  const [tutors, setTutors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [expanded, setExpanded] = useState({});
  const [extraOpen, setExtraOpen] = useState(false);
  const [students, setStudents] = useState([]);
  const [extra, setExtra] = useState({ siswa_id: '', tutor_id: '', status: 'Hadir', jenis_les: 'Calistung', lokasi_les: 'Tempat', tarif_dipakai: '', catatan: '' });
  const [estimator, setEstimator] = useState(null); // { mode: 'row', jadwal_id, jenis, lokasi } | { mode: 'extra', jenis, lokasi }

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const [attendanceResponse, tutorResponse, studentResponse] = await Promise.all([
        axiosClient.get('/absensi/today', { params: { tanggal: date, ...(tutor ? { tutor_id: tutor } : {}) } }),
        axiosClient.get('/tutors', { params: { limit: 100 } }),
        axiosClient.get('/siswa', { params: { limit: 100, status: 'Aktif' } }),
      ]);
      const data = attendanceResponse.data?.data || [];
      setRows(data.map((row) => ({
        ...row,
        tanggal: date,
        status: row.sesi?.status || '',
        sesi_id: row.sesi?.sesi_id || null,
        bayar_id: row.sesi?.bayar_id || null,
        jenis_les: row.sesi?.jenis_les || row.jenis_les,
        lokasi_les: row.sesi?.lokasi_les || row.lokasi_les,
        tarif_dipakai: row.sesi?.tarif_dipakai ?? row.tarif,
        catatan: row.sesi?.catatan || '',
      })));
      setTutors(tutorResponse.data?.data || []);
      setStudents(studentResponse.data?.data || []);
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [date, tutor]);

  const change = (id, patch) => {
    setRows((currentRows) => currentRows.map((row) => (
      row.jadwal_id === id ? { ...row, ...patch } : row
    )));
    setSuccess('');
  };

  const editableSelected = rows.filter((row) => row.status && !row.bayar_id);

  const save = async () => {
    const payload = editableSelected.map(({
      sesi_id, jadwal_id, siswa_id, tutor_id, tanggal, status, tarif_dipakai, jenis_les, lokasi_les, catatan,
    }) => ({
      ...(sesi_id ? { sesi_id } : {}),
      jadwal_id,
      siswa_id,
      tutor_id,
      tanggal,
      status,
      ...(Number(tarif_dipakai) >= 1000 ? { tarif_dipakai: Number(tarif_dipakai) } : {}),
      jenis_les,
      lokasi_les,
      catatan,
    }));
    if (!payload.length) {
      setError('Pilih status absensi minimal satu siswa yang belum dibayar.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await axiosClient.post('/absensi', payload);
      setSuccess(`${payload.length} absensi berhasil disimpan.`);
      await load();
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setSaving(false);
    }
  };

  const selectExtraStudent = (siswaId) => {
    const student = students.find((item) => item.siswa_id === siswaId);
    setExtra((current) => ({
      ...current,
      siswa_id: siswaId,
      tutor_id: student?.tutor_id || current.tutor_id,
      jenis_les: student?.jenis_les || current.jenis_les,
      lokasi_les: student?.lokasi_les || current.lokasi_les,
      tarif_dipakai: student ? String(student.tarif) : '',
    }));
  };

  const saveExtra = async (event) => {
    event.preventDefault();
    const student = students.find((item) => item.siswa_id === extra.siswa_id);
    if (!student || !extra.tutor_id) {
      setError('Pilih siswa dan tutor terlebih dahulu.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await axiosClient.post('/absensi/extra', {
        siswa_id: extra.siswa_id,
        tutor_id: extra.tutor_id,
        tanggal: date,
        status: extra.status,
        jenis_les: extra.jenis_les,
        lokasi_les: extra.lokasi_les,
        ...(Number(extra.tarif_dipakai) >= 1000 ? { tarif_dipakai: Number(extra.tarif_dipakai) } : {}),
        catatan: extra.catatan,
        jadwal_id: null,
      });
      setExtraOpen(false);
      setSuccess('Sesi tambahan berhasil dicatat.');
      setExtra({ siswa_id: '', tutor_id: '', status: 'Hadir', jenis_les: 'Calistung', lokasi_les: 'Tempat', tarif_dipakai: '', catatan: '' });
      await load();
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setSaving(false);
    }
  };

  const applyEstimate = (picked) => {
    if (estimator?.mode === 'row') {
      change(estimator.jadwal_id, {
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
  };

  return (
    <div className="min-w-0">
      <PageTitle
        title="Absensi Hari Ini"
        description="Catat kehadiran sekaligus tarif tiap sesi (dapat disesuaikan jika lokasi atau tipe belajar berbeda)."
        action={<Button className="w-full sm:w-auto" onClick={() => setExtraOpen(true)}><Plus size={16} /> Tambah Sesi</Button>}
      />
      {error && <div className="mb-4"><Notice type="error">{error}</Notice></div>}
      {success && <div className="mb-4"><Notice type="success">{success}</Notice></div>}

      <Panel>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Tanggal">
            <div className="relative">
              <CalendarDays className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" size={17} />
              <input
                type="date"
                value={date}
                onChange={(event) => setDate(event.target.value)}
                className={`${inputClass} pl-10`}
              />
            </div>
          </Field>
          <Field label="Filter Tutor">
            <Select value={tutor} onChange={(event) => setTutor(event.target.value)} className={inputClass}>
              <option value="">Semua tutor</option>
              {tutors.map((item) => (
                <option key={item.tutor_id} value={item.tutor_id}>{item.nama}</option>
              ))}
            </Select>
          </Field>
        </div>
        <div className="mt-4 flex flex-wrap gap-2 text-xs font-medium">
          <span className="rounded-full bg-slate-100 px-3 py-1.5 text-slate-700">{rows.length} jadwal</span>
          <span className="rounded-full bg-brand-50 px-3 py-1.5 text-brand-800">{rows.filter((row) => row.status === 'Hadir').length} hadir</span>
          <span className="rounded-full bg-amber-50 px-3 py-1.5 text-amber-800">{rows.filter((row) => row.status === 'Izin').length} izin</span>
          <span className="rounded-full bg-slate-100 px-3 py-1.5 text-slate-700">{rows.filter((row) => row.status === 'Libur').length} libur</span>
        </div>
      </Panel>

      <div className="mt-4 space-y-3">
        {loading ? (
          [0, 1, 2].map((i) => <Skeleton key={i} className="h-32" />)
        ) : !rows.length ? (
          <Empty text="Tidak ada jadwal aktif untuk tanggal dan filter ini." />
        ) : rows.map((row) => {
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
                  <h3 className="mt-1 font-bold text-slate-900">{row.siswa_nama}</h3>
                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs text-slate-600">
                    <span className="rounded-full bg-brand-50 px-2.5 py-0.5 font-medium text-brand-900">{row.jenis_les}</span>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5">{lokasiLabel(row.lokasi_les)}</span>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-semibold tabular-nums text-slate-900">{rupiah(row.tarif_dipakai)}</span>
                    <span>· {row.tutor_nama}</span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 md:w-[300px]">
                  {['Hadir', 'Izin', 'Libur'].map((status) => (
                    <button
                      key={status}
                      type="button"
                      disabled={locked}
                      aria-pressed={row.status === status}
                      onClick={() => change(row.jadwal_id, { status })}
                      className={`min-h-11 rounded-full border px-2 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${
                        attendanceButtonStyles[status][row.status === status ? 'selected' : 'idle']
                      }`}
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
                    <SlidersHorizontal size={14} /> {isOpen ? 'Tutup pengaturan tarif sesi' : 'Ubah tarif / lokasi / tipe sesi'}
                  </button>

                  {isOpen && (
                    <div className="mt-3 grid gap-3 rounded-2xl bg-canvas/70 p-3 sm:grid-cols-2">
                      <Field label="Tipe Pembelajaran" group>
                        <Segmented ariaLabel="Tipe Pembelajaran" value={row.jenis_les} onChange={(v) => change(row.jadwal_id, { jenis_les: v })} options={['Calistung', 'Mapel']} />
                      </Field>
                      <Field label="Tempat Belajar" group>
                        <Segmented ariaLabel="Tempat Belajar" value={row.lokasi_les} onChange={(v) => change(row.jadwal_id, { lokasi_les: v })} options={locationOptions} />
                      </Field>
                      <Field label="Tarif Sesi (Rp)">
                        <div className="flex gap-2">
                          <input
                            type="number"
                            min="1000"
                            step="1000"
                            className={`${inputClass} flex-1`}
                            value={row.tarif_dipakai}
                            onChange={(e) => change(row.jadwal_id, { tarif_dipakai: e.target.value })}
                          />
                          <Button
                            type="button"
                            variant="soft"
                            className="shrink-0 px-3 text-xs"
                            onClick={() => setEstimator({ mode: 'row', jadwal_id: row.jadwal_id, jenis: row.jenis_les, lokasi: row.lokasi_les })}
                          >
                            <Calculator size={15} /> Hitung AI
                          </Button>
                        </div>
                      </Field>
                      <Field label="Catatan">
                        <input
                          className={inputClass}
                          maxLength={500}
                          value={row.catatan || ''}
                          onChange={(e) => change(row.jadwal_id, { catatan: e.target.value })}
                          placeholder="Opsional"
                        />
                      </Field>
                    </div>
                  )}
                </div>
              )}

              {row.sesi_id && !locked && (
                <p className="mt-2 text-[11px] text-brand-700">
                  Absensi sudah tersimpan · masih bisa diperbarui sebelum dibayar
                </p>
              )}
            </Panel>
          );
        })}
      </div>

      {rows.length > 0 && (
        <div className="sticky bottom-2 z-10 mt-4 rounded-3xl border border-slate-200 bg-white p-3 shadow-md md:p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-600">{editableSelected.length} dari {rows.length} sesi siap disimpan</p>
            <Button className="w-full sm:w-auto" onClick={save} loading={saving} disabled={!editableSelected.length}>
              <Save size={16} /> Simpan Semua Sekaligus
            </Button>
          </div>
        </div>
      )}

      <Sheet
        open={extraOpen}
        onClose={() => setExtraOpen(false)}
        title="Tambah Sesi di Luar Jadwal"
        subtitle={`Tanggal ${date} · tarif otomatis mengikuti siswa dan bisa diubah.`}
      >
        <form onSubmit={saveExtra} className="flex-1 space-y-3 overflow-y-auto px-5 pb-6">
          <Field label="Siswa" required>
            <Select required className={inputClass} value={extra.siswa_id} onChange={(e) => selectExtraStudent(e.target.value)}>
              <option value="">Pilih siswa</option>
              {students.map((item) => (
                <option key={item.siswa_id} value={item.siswa_id}>{item.siswa_id} - {item.nama}</option>
              ))}
            </Select>
          </Field>
          <Field label="Tutor" required>
            <Select required className={inputClass} value={extra.tutor_id} onChange={(e) => setExtra({ ...extra, tutor_id: e.target.value })}>
              <option value="">Pilih tutor</option>
              {tutors.filter((item) => item.status === 'Aktif').map((item) => (
                <option key={item.tutor_id} value={item.tutor_id}>{item.nama}</option>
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
                <Calculator size={15} /> Hitung AI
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
        endpoint="/ai/predict-fee"
        initialJenis={estimator?.jenis || 'Calistung'}
        initialLokasi={estimator?.lokasi || 'Tempat'}
        onApply={applyEstimate}
      />
    </div>
  );
}
