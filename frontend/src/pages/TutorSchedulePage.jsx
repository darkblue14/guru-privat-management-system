import { useEffect, useState } from 'react';
import { CalendarDays, Clock } from 'lucide-react';
import axiosClient from '../api/axiosClient';
import { Empty, Notice, PageTitle, Panel, Skeleton, lokasiLabel } from '../components/ui';
import { errorMessage, rupiah } from '../utils/format';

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

  return (
    <div className="min-w-0">
      <PageTitle title="Jadwal Mengajar" description="Daftar jadwal aktif yang ditugaskan kepada Anda." />
      {error && <div className="mb-4"><Notice type="error">{error}</Notice></div>}
      {loading ? (
        <div className="grid gap-3 md:grid-cols-2">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-28" />)}</div>
      ) : !orderedSchedules.length ? (
        <Empty text="Belum ada jadwal aktif yang ditugaskan kepada Anda." />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {orderedSchedules.map((schedule) => (
            <Panel key={schedule.jadwal_id} className="!p-4 sm:!p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-800">
                    <CalendarDays size={14} />{schedule.hari}
                  </p>
                  <h2 className="mt-2.5 truncate font-bold text-slate-900">{schedule.siswa?.nama || 'Siswa'}</h2>
                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs text-slate-600">
                    <span>{schedule.siswa?.jenis_les || '-'}</span>
                    {schedule.siswa?.lokasi_les && <span>· {lokasiLabel(schedule.siswa.lokasi_les)}</span>}
                    {schedule.siswa?.tarif != null && <span className="font-semibold tabular-nums text-slate-800">· {rupiah(schedule.siswa.tarif)}</span>}
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1.5 rounded-full bg-canvas px-3 py-1.5 text-xs font-semibold text-slate-700">
                  <Clock size={14} />{schedule.jam_mulai || '--:--'}
                </div>
              </div>
            </Panel>
          ))}
        </div>
      )}
    </div>
  );
}
