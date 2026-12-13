import { useEffect, useState } from 'react';
import { CalendarDays, Clock } from 'lucide-react';
import axiosClient from '../api/axiosClient';
import { Empty, Notice, PageTitle, Panel } from '../components/ui';
import { errorMessage } from '../utils/format';

const weekdayOrder = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];

export default function TutorSchedulePage() {
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    axiosClient.get('/tutor/schedules')
      .then((response) => {
        if (active) setSchedules(response.data?.data || []);
      })
      .catch((requestError) => {
        if (active) setError(errorMessage(requestError));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  const orderedSchedules = [...schedules].sort((a, b) => weekdayOrder.indexOf(a.hari) - weekdayOrder.indexOf(b.hari));

  return <div>
    <PageTitle title="Jadwal Mengajar" description="Daftar jadwal aktif yang ditugaskan kepada Anda." />
    {error && <div className="mb-4"><Notice type="error">{error}</Notice></div>}
    {loading ? <Panel><p className="py-8 text-center text-sm text-slate-500">Memuat jadwal...</p></Panel>
      : !orderedSchedules.length ? <Empty text="Belum ada jadwal aktif yang ditugaskan kepada Anda." />
        : <div className="grid gap-3 md:grid-cols-2">
          {orderedSchedules.map((schedule) => <Panel key={schedule.jadwal_id} className="!p-4 sm:!p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="inline-flex items-center gap-1.5 rounded-lg bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-700"><CalendarDays size={14} />{schedule.hari}</p>
                <h2 className="mt-3 font-semibold text-slate-900">{schedule.siswa?.nama || 'Siswa'}</h2>
                <p className="mt-1 text-sm text-slate-600">{schedule.siswa?.jenis_les || 'Jenis les tidak tersedia'}</p>
              </div>
              <div className="flex shrink-0 items-center gap-1.5 rounded-lg bg-slate-50 px-2.5 py-2 text-sm font-semibold text-slate-700"><Clock size={15} />{schedule.jam_mulai || '--:--'}</div>
            </div>
          </Panel>)}
        </div>}
  </div>;
}
