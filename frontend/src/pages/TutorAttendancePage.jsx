import { useEffect, useState } from 'react';
import { CalendarDays, Clock, Save } from 'lucide-react';
import axiosClient from '../api/axiosClient';
import { Button, Empty, Field, inputClass, Notice, PageTitle, Panel } from '../components/ui';
import { errorMessage, today } from '../utils/format';

const statuses = ['Hadir', 'Izin', 'Libur'];
const statusStyles = {
  Hadir: { selected: 'border-green-600 bg-green-600 text-white', idle: 'border-green-200 bg-green-50 text-green-700 hover:bg-green-100' },
  Izin: { selected: 'border-yellow-600 bg-yellow-600 text-white', idle: 'border-yellow-200 bg-yellow-50 text-yellow-700 hover:bg-yellow-100' },
  Libur: { selected: 'border-brand-600 bg-brand-600 text-white', idle: 'border-brand-200 bg-brand-50 text-brand-700 hover:bg-brand-100' },
};

export default function TutorAttendancePage() {
  const [date, setDate] = useState(today());
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    axiosClient.get('/tutor/attendance', { params: { tanggal: date } })
      .then((response) => {
        if (active) setRows(response.data?.data || []);
      })
      .catch((requestError) => {
        if (active) setError(errorMessage(requestError));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [date]);

  function changeRow(jadwalId, key, value) {
    setRows((current) => current.map((row) => row.jadwal_id === jadwalId ? { ...row, [key]: value } : row));
    setSuccess('');
  }

  async function saveAttendance() {
    const payload = rows.filter((row) => row.status).map((row) => ({
      jadwal_id: row.jadwal_id,
      tanggal: date,
      status: row.status,
      catatan: row.catatan || '',
    }));
    if (!payload.length) {
      setError('Pilih status absensi minimal satu jadwal.');
      return;
    }

    setSaving(true);
    setError('');
    setSuccess('');
    try {
      await axiosClient.post('/tutor/attendance', payload);
      setSuccess(`${payload.length} absensi berhasil disimpan.`);
      const response = await axiosClient.get('/tutor/attendance', { params: { tanggal: date } });
      setRows(response.data?.data || []);
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setSaving(false);
    }
  }

  return <div>
    <PageTitle title="Catat Absensi" description="Absensi hanya dapat dicatat untuk jadwal aktif milik Anda." />
    {error && <div className="mb-4"><Notice type="error">{error}</Notice></div>}
    {success && <div className="mb-4"><Notice type="success">{success}</Notice></div>}
    <Panel className="mb-4">
      <Field label="Tanggal absensi">
        <span className="relative block max-w-sm">
          <CalendarDays size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input type="date" value={date} onChange={(event) => setDate(event.target.value)} className={`${inputClass} pl-10`} />
        </span>
      </Field>
    </Panel>

    {loading ? <Panel><p className="py-8 text-center text-sm text-slate-500">Memuat jadwal...</p></Panel>
      : !rows.length ? <Empty text="Tidak ada jadwal aktif Anda pada tanggal ini." />
        : <div className="space-y-3">
          {rows.map((row) => <Panel key={row.jadwal_id} className="!p-4">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-1.5 text-xs text-slate-600"><Clock size={14} />{row.jam_mulai || '--:--'}</p>
                <h2 className="mt-1 font-semibold text-slate-900">{row.siswa_nama}</h2>
                <p className="mt-1 text-xs text-slate-600">{row.jenis_les} · {row.jadwal_id}</p>
              </div>
              <div className="grid grid-cols-3 gap-2 md:w-[330px]">
                {statuses.map((status) => <button
                  key={status}
                  type="button"
                  aria-pressed={row.status === status}
                  onClick={() => changeRow(row.jadwal_id, 'status', status)}
                  className={`min-h-11 rounded-xl border px-2 text-xs font-semibold transition ${statusStyles[status][row.status === status ? 'selected' : 'idle']}`}
                >{status}</button>)}
              </div>
            </div>
            <label className="mt-3 block">
              <span className="mb-1.5 block text-xs font-semibold text-slate-600">Catatan (opsional)</span>
              <input className={inputClass} maxLength={500} value={row.catatan || ''} onChange={(event) => changeRow(row.jadwal_id, 'catatan', event.target.value)} placeholder="Tambahkan catatan bila diperlukan" />
            </label>
            {row.sesi_id && <p className="mt-2 text-[11px] text-emerald-700">Absensi tersimpan · dapat diperbarui</p>}
          </Panel>)}
          <div className="flex justify-end">
            <Button onClick={saveAttendance} loading={saving}><Save size={16} /> Simpan Absensi</Button>
          </div>
        </div>}
  </div>;
}
