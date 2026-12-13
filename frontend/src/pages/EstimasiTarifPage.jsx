import { useEffect, useMemo, useState } from 'react';
import { Calculator, Clock3, Info, MapPin } from 'lucide-react';
import axiosClient from '../api/axiosClient';
import { rupiah, errorMessage } from '../utils/format';
import { PageTitle, Panel, Button, Field, Notice, inputClass } from '../components/ui';

const jenisOptions = [
  { value: 'Calistung', label: 'Calistung - Baca, Tulis, Hitung (PAUD / TK / SD Kelas 1-2)' },
  { value: 'Mapel', label: 'Mapel - Mata Pelajaran Sekolah / PR (SD / SMP)' },
];

const travelOptions = [
  { label: 'Dekat - kurang 10 menit, sekitar 2 km', value: 2 },
  { label: 'Sedang - 10-20 menit, sekitar 5,5 km', value: 5.5 },
  { label: 'Jauh - 20-30 menit, sekitar 11 km', value: 11 },
  { label: 'Sangat jauh - lebih 30 menit, sekitar 16 km', value: 16 },
];

const durationOptions = {
  Calistung: [
    { label: '30 menit (standar - biasa)', value: 30 },
    { label: '45 menit (tambah waktu)', value: 45 },
  ],
  Mapel: [
    { label: '45 menit (standar - biasa)', value: 45 },
    { label: '60 menit (1 jam - paling umum)', value: 60 },
    { label: '90 menit (1,5 jam - anak SMP / lebih lama)', value: 90 },
  ],
};

const defaultDuration = (jenisLes) => jenisLes === 'Calistung' ? 30 : 60;

export default function EstimasiTarifPage() {
  const [form, setForm] = useState({
    jenis_les: 'Calistung',
    lokasi_les: 'Tempat',
    durasi_menit: 30,
    jarak_km: 0,
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [slowLoading, setSlowLoading] = useState(false);
  const [error, setError] = useState('');
  const durations = useMemo(() => durationOptions[form.jenis_les], [form.jenis_les]);

  useEffect(() => {
    if (!loading) {
      setSlowLoading(false);
      return undefined;
    }
    const timer = window.setTimeout(() => setSlowLoading(true), 5000);
    return () => window.clearTimeout(timer);
  }, [loading]);

  const updateJenis = (jenis_les) => {
    setForm((current) => {
      const validDurations = durationOptions[jenis_les].map((option) => option.value);
      return {
        ...current,
        jenis_les,
        durasi_menit: current.lokasi_les === 'Tempat'
          ? defaultDuration(jenis_les)
          : validDurations.includes(current.durasi_menit) ? current.durasi_menit : defaultDuration(jenis_les),
      };
    });
    setResult(null);
    setError('');
  };

  const updateLocation = (lokasi_les) => {
    setForm((current) => ({
      ...current,
      lokasi_les,
      durasi_menit: lokasi_les === 'Tempat' ? defaultDuration(current.jenis_les) : current.durasi_menit,
      jarak_km: lokasi_les === 'Tempat' ? 0 : current.jarak_km || travelOptions[0].value,
    }));
    setResult(null);
    setError('');
  };

  const updateValue = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
    setResult(null);
    setError('');
  };

  const calculate = async () => {
    setLoading(true);
    setError('');
    try {
      const payload = {
        jenis_les: form.jenis_les,
        lokasi_les: form.lokasi_les,
        durasi_menit: form.lokasi_les === 'Tempat' ? defaultDuration(form.jenis_les) : Number(form.durasi_menit),
        jarak_km: form.lokasi_les === 'Tempat' ? 0 : Number(form.jarak_km),
      };
      const response = await axiosClient.post('/ai/predict-fee', payload);
      setResult(response.data?.data || null);
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setLoading(false);
    }
  };

  const fixedLocation = form.lokasi_les === 'Tempat';
  const durationLabel = form.jenis_les === 'Calistung' ? '30-45 menit' : '45-90 menit';

  return (
    <div>
      <PageTitle
        title="Estimasi Tarif Les (Alat Hitung Cepat)"
        description="Simulasi tarif per pertemuan, tanpa mengubah tagihan siswa."
      />
      <div className="grid items-start gap-4 xl:grid-cols-[1.05fr_.95fr]">
        <Panel title="Detail Les" subtitle="Lengkapi pilihan untuk melihat saran tarif.">
          <div className="space-y-4">
            <Field label="Jenis Les" required>
              <select className={inputClass} value={form.jenis_les} onChange={(event) => updateJenis(event.target.value)}>
                {jenisOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
              </select>
            </Field>

            <div>
              <p id="location-label" className="mb-1.5 block text-xs font-semibold text-slate-600">
                Tempat Belajar<span className="text-rose-500"> *</span>
              </p>
              <div role="group" aria-labelledby="location-label" className="grid gap-2">
                {[
                  { value: 'Tempat', title: 'Siswa datang ke tempat les', detail: 'Rumah tutor · tarif tetap Rp 15.000' },
                  { value: 'Rumah', title: 'Tutor datang ke rumah siswa', detail: 'Privat ke rumah' },
                ].map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={form.lokasi_les === option.value}
                    onClick={() => updateLocation(option.value)}
                    className={`min-h-12 rounded-xl border px-3 py-2 text-left transition ${form.lokasi_les === option.value ? 'border-brand-700 bg-brand-50 text-brand-900' : 'border-slate-200 bg-white/70 text-slate-700'}`}
                  >
                    <span className="block text-sm font-semibold">{option.title}</span>
                    <span className="mt-0.5 block text-xs text-slate-600">{option.detail}</span>
                  </button>
                ))}
              </div>
            </div>

            {fixedLocation ? (
              <div className="flex items-start gap-2 rounded-xl border border-brand-100 bg-brand-50 p-3 text-sm text-brand-900">
                <Info size={18} className="mt-0.5 shrink-0" />
                <p>Tarif les di tempat tetap Rp 15.000 per pertemuan (durasi standar {durationLabel}). Lama belajar dan perjalanan otomatis.</p>
              </div>
            ) : (
              <>
                <Field label="Lama Belajar" required>
                  <select className={inputClass} value={form.durasi_menit} onChange={(event) => updateValue('durasi_menit', Number(event.target.value))}>
                    {durations.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                  </select>
                </Field>
                <Field label="Jarak / Lama Perjalanan Tutor ke Rumah Siswa" required>
                  <div className="relative">
                    <MapPin size={16} className="pointer-events-none absolute left-3 top-3.5 text-slate-500" />
                    <select className={`${inputClass} pl-9`} value={form.jarak_km} onChange={(event) => updateValue('jarak_km', Number(event.target.value))}>
                      {travelOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                    </select>
                  </div>
                  <span className="mt-1.5 flex items-start gap-1.5 text-xs leading-5 text-slate-600">
                    <Clock3 size={14} className="mt-0.5 shrink-0" />
                    Hitung perjalanan naik motor sekali jalan dari rumah tutor yang mengajar ke rumah siswa, bukan pulang-pergi.
                  </span>
                </Field>
              </>
            )}

            <Button onClick={calculate} loading={loading}>
              <Calculator size={16} /> Hitung Estimasi Tarif
            </Button>
            {slowLoading && <p role="status" className="text-sm text-slate-600">Sistem sedang menyiapkan estimasi. Mohon tunggu sebentar.</p>}
            {error && <Notice type="error">{error}</Notice>}
          </div>
        </Panel>

        <div className="space-y-4">
          <Panel title="Hasil Estimasi" subtitle="Saran tarif dan simulasi paket les.">
            {result ? (
              <div className="space-y-4">
                <div className="rounded-3xl bg-brand-900 p-5 text-white">
                  <p className="text-xs text-brand-200">Saran Tarif per Pertemuan</p>
                  <p className="mt-2 text-3xl font-bold tracking-tight tabular-nums">{rupiah(result.recommended_fee)}</p>
                  <p className="mt-2 text-xs text-brand-200">
                    {form.lokasi_les === 'Tempat' ? 'Siswa datang ke tempat les / rumah tutor' : 'Tutor datang ke rumah siswa'}
                    {!fixedLocation && ` · ${form.durasi_menit} menit · ${form.jarak_km} km sekali jalan`}
                  </p>
                </div>
                {Number(result.range_min) !== Number(result.range_max) ? (
                  <div className="rounded-xl border border-slate-200 p-3">
                    <p className="text-xs text-slate-600">Kisaran Tarif Umum</p>
                    <p className="mt-1 font-semibold tabular-nums">{rupiah(result.range_min)} - {rupiah(result.range_max)}</p>
                  </div>
                ) : (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3">
                    <p className="text-xs font-semibold text-emerald-800">Tarif Tetap Standar</p>
                    <p className="mt-1 text-lg font-bold tabular-nums text-emerald-900">{rupiah(result.recommended_fee)}</p>
                  </div>
                )}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-xl bg-slate-50 p-3">
                    <p className="text-xs text-slate-600">Paket 8x Pertemuan (2x/minggu)</p>
                    <p className="mt-1 font-bold tabular-nums">{rupiah(result.paket_8x)}</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-3">
                    <p className="text-xs text-slate-600">Paket 12x Pertemuan (3x/minggu)</p>
                    <p className="mt-1 font-bold tabular-nums">{rupiah(result.paket_12x)}</p>
                  </div>
                </div>
                <p className="text-sm leading-6 text-slate-600">{result.explanation}</p>
                {!fixedLocation && form.jarak_km > 14 && (
                  <Notice type="info">Perjalanan lebih dari 30 menit - silakan bicarakan tambahan uang bensin dengan orang tua siswa.</Notice>
                )}
                <p className="text-xs text-slate-600">Hanya simulasi hitung cepat, belum termasuk biaya pendaftaran siswa baru, dan tidak mengubah data tagihan siswa.</p>
                <p className="text-[11px] text-slate-500">Status layanan: {result.status || 'success'} · Mata uang: IDR</p>
              </div>
            ) : (
              <div className="py-6 text-center">
                <div className="mx-auto grid h-12 w-12 place-items-center rounded-3xl bg-brand-50 text-brand-800"><Calculator size={22} /></div>
                <p className="mt-3 font-semibold text-slate-700">Belum ada hasil estimasi</p>
                <p className="mx-auto mt-1 max-w-sm text-sm text-slate-600">Pilih detail les, lalu tekan Hitung Estimasi Tarif.</p>
              </div>
            )}
          </Panel>
          <Notice type="info">
            <span>Hasil merupakan saran awal. Untuk keputusan akhir, pertimbangkan kesepakatan dengan wali murid dan biaya perjalanan.</span>
          </Notice>
        </div>
      </div>
    </div>
  );
}
