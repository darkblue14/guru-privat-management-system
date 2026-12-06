import { useEffect, useState } from 'react';
import { Plus, Save, CalendarDays, Clock } from 'lucide-react';
import axiosClient from '../api/axiosClient';
import { today, errorMessage } from '../utils/format';
import { PageTitle, Panel, Button, Field, inputClass, Notice, Empty } from '../components/ui';

const attendanceButtonStyles = {
  Hadir: {
    selected: 'border-green-600 bg-green-600 text-white shadow-sm',
    idle: 'border-green-200 bg-green-50 text-green-700 hover:bg-green-100',
  },
  Izin: {
    selected: 'border-yellow-600 bg-yellow-600 text-white shadow-sm',
    idle: 'border-yellow-200 bg-yellow-50 text-yellow-700 hover:bg-yellow-100',
  },
  Libur: {
    selected: 'border-blue-600 bg-blue-600 text-white shadow-sm',
    idle: 'border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100',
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
  const [extraOpen, setExtraOpen] = useState(false);
  const [students, setStudents] = useState([]);
  const [extra, setExtra] = useState({ siswa_id: '', tutor_id: '', status: 'Hadir', catatan: '' });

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
        jadwal_id: row.jadwal_id,
        siswa_id: row.siswa_id,
        tutor_id: row.tutor_id,
        tanggal: date,
        status: row.sesi?.status || '',
        sesi_id: row.sesi?.sesi_id,
        catatan: row.sesi?.catatan || '',
        ...row,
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

  const change = (id, key, value) => {
    setRows((currentRows) => currentRows.map((row) => (
      row.jadwal_id === id ? { ...row, [key]: value } : row
    )));
  };
  const pending = rows.filter((row) => row.status).length;

  const save = async () => {
    const payload = rows.filter((row) => row.status).map(({
      sesi_id, jadwal_id, siswa_id, tutor_id, tanggal, status, catatan,
    }) => ({
      ...(sesi_id ? { sesi_id } : {}),
      jadwal_id,
      siswa_id,
      tutor_id,
      tanggal,
      status,
      catatan,
    }));
    if (!payload.length) {
      setError('Pilih status absensi minimal satu siswa.');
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

  const saveExtra = async (event) => {
    event.preventDefault();
    const student = students.find((item) => item.siswa_id === extra.siswa_id);
    if (!student || !extra.tutor_id) {
      setError('Pilih siswa dan tutor terlebih dahulu.');
      return;
    }
    setSaving(true);
    try {
      await axiosClient.post('/absensi/extra', {
        siswa_id: extra.siswa_id,
        tutor_id: extra.tutor_id,
        tanggal: date,
        status: extra.status,
        catatan: extra.catatan,
        jadwal_id: null,
      });
      setExtraOpen(false);
      setSuccess('Sesi tambahan berhasil dicatat.');
      setExtra({ siswa_id: '', tutor_id: '', status: 'Hadir', catatan: '' });
      await load();
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageTitle
        title="Absensi Hari Ini"
        description="Catat kehadiran siswa sesuai jadwal tutor."
        action={<Button onClick={() => setExtraOpen(true)}><Plus size={16} /> Tambah Sesi</Button>}
      />
      {error && <div className="mb-4"><Notice type="error">{error}</Notice></div>}
      {success && <div className="mb-4"><Notice type="success">{success}</Notice></div>}

      <Panel>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Tanggal">
            <div className="relative">
              <CalendarDays className="absolute left-3 top-3 text-slate-400" size={17} />
              <input
                type="date"
                value={date}
                onChange={(event) => setDate(event.target.value)}
                className={`${inputClass} pl-10`}
              />
            </div>
          </Field>
          <Field label="Filter Tutor">
            <select value={tutor} onChange={(event) => setTutor(event.target.value)} className={inputClass}>
              <option value="">Semua tutor</option>
              {tutors.map((item) => (
                <option key={item.tutor_id} value={item.tutor_id}>{item.nama}</option>
              ))}
            </select>
          </Field>
        </div>
        <div className="mt-4 flex flex-wrap gap-2 text-xs">
          <span className="rounded-lg bg-slate-100 px-3 py-2 text-slate-600">{rows.length} jadwal</span>
          <span className="rounded-lg bg-emerald-50 px-3 py-2 text-emerald-700">
            {rows.filter((row) => row.status === 'Hadir').length} hadir
          </span>
          <span className="rounded-lg bg-amber-50 px-3 py-2 text-amber-700">
            {rows.filter((row) => row.status === 'Izin').length} izin
          </span>
          <span className="rounded-lg bg-slate-100 px-3 py-2 text-slate-600">
            {rows.filter((row) => row.status === 'Libur').length} libur
          </span>
        </div>
      </Panel>

      <div className="mt-4 space-y-3">
        {loading ? (
          <Panel><div className="py-8 text-center text-sm text-slate-400">Memuat jadwal...</div></Panel>
        ) : !rows.length ? (
          <Empty text="Tidak ada jadwal aktif untuk tanggal dan filter ini." />
        ) : rows.map((row) => (
          <Panel key={row.jadwal_id} className="!p-4">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <Clock size={14} />{row.jam_mulai || '--:--'} <span>·</span>{row.jadwal_id}
                </div>
                <h3 className="mt-1 font-semibold text-slate-900">{row.siswa_nama}</h3>
                <p className="mt-1 text-xs text-slate-500">
                  {row.siswa_id} · {row.jenis_les} · Tutor: {row.tutor_nama}
                </p>
              </div>
              <div className="grid grid-cols-3 gap-2 md:w-[330px]">
                {['Hadir', 'Izin', 'Libur'].map((status) => (
                  <button
                    key={status}
                    type="button"
                    aria-pressed={row.status === status}
                    onClick={() => change(row.jadwal_id, 'status', status)}
                    className={`min-h-11 rounded-xl border px-2 text-xs font-semibold transition ${
                      attendanceButtonStyles[status][row.status === status ? 'selected' : 'idle']
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>
            {row.sesi_id && (
              <p className="mt-2 text-[11px] text-emerald-700">
                Absensi sudah pernah disimpan · dapat diperbarui
              </p>
            )}
          </Panel>
        ))}
      </div>

      {rows.length > 0 && (
        <div className="fixed inset-x-0 bottom-[68px] z-20 border-t border-slate-200 bg-white/95 p-3 backdrop-blur lg:static lg:mt-4 lg:rounded-2xl lg:border lg:p-4">
          <div className="mx-auto flex max-w-[1500px] items-center justify-between gap-3">
            <p className="text-xs text-slate-500">{pending} dari {rows.length} status dipilih</p>
            <Button onClick={save} loading={saving}><Save size={16} /> Simpan Semua Sekaligus</Button>
          </div>
        </div>
      )}

      {extraOpen && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/40 p-4">
          <form onSubmit={saveExtra} className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-bold">Tambah Sesi di Luar Jadwal</h2>
              <button type="button" onClick={() => setExtraOpen(false)} className="text-slate-400">✕</button>
            </div>
            <div className="space-y-3">
              <Field label="Siswa" required>
                <select
                  required
                  className={inputClass}
                  value={extra.siswa_id}
                  onChange={(event) => setExtra({ ...extra, siswa_id: event.target.value })}
                >
                  <option value="">Pilih siswa</option>
                  {students.map((item) => (
                    <option key={item.siswa_id} value={item.siswa_id}>{item.siswa_id} - {item.nama}</option>
                  ))}
                </select>
              </Field>
              <Field label="Tutor" required>
                <select
                  required
                  className={inputClass}
                  value={extra.tutor_id}
                  onChange={(event) => setExtra({ ...extra, tutor_id: event.target.value })}
                >
                  <option value="">Pilih tutor</option>
                  {tutors.filter((item) => item.status === 'Aktif').map((item) => (
                    <option key={item.tutor_id} value={item.tutor_id}>{item.nama}</option>
                  ))}
                </select>
              </Field>
              <Field label="Status">
                <select
                  className={inputClass}
                  value={extra.status}
                  onChange={(event) => setExtra({ ...extra, status: event.target.value })}
                >
                  <option>Hadir</option>
                  <option>Izin</option>
                  <option>Libur</option>
                </select>
              </Field>
              <Field label="Catatan">
                <input
                  className={inputClass}
                  value={extra.catatan}
                  onChange={(event) => setExtra({ ...extra, catatan: event.target.value })}
                  placeholder="Opsional"
                />
              </Field>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <Button type="button" variant="secondary" onClick={() => setExtraOpen(false)}>Batal</Button>
              <Button loading={saving}>Simpan Sesi</Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
