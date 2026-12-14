import { useEffect, useMemo, useState } from 'react';
import { Calculator, CheckCircle2, Clock3, Info, MapPin } from 'lucide-react';
import axiosClient from '../api/axiosClient';
import { rupiah, errorMessage } from '../utils/format';
import { Button, Field, Notice, Panel, Segmented, Select, Sheet, inputClass, locationOptions, lokasiLabel } from './ui';

export const jenisOptions = [
  { value: 'Calistung', label: 'Calistung (PAUD / TK / SD 1-2)' },
  { value: 'Mapel', label: 'Mapel (SD / SMP)' },
];

export const travelOptions = [
  { label: 'Dekat (< 10 mnt, ~2 km)', value: 2 },
  { label: 'Sedang (10-20 mnt, ~5,5 km)', value: 5.5 },
  { label: 'Jauh (20-30 mnt, ~11 km)', value: 11 },
  { label: 'Sangat jauh (> 30 mnt, ~16 km)', value: 16 },
];

export const durationOptions = {
  Calistung: [
    { label: '30 menit (standar)', value: 30 },
    { label: '45 menit (tambah waktu)', value: 45 },
  ],
  Mapel: [
    { label: '45 menit (standar)', value: 45 },
    { label: '60 menit (1 jam - umum)', value: 60 },
    { label: '90 menit (1,5 jam - SMP)', value: 90 },
  ],
};

const defaultDuration = (jenisLes) => (jenisLes === 'Calistung' ? 30 : 60);

// Form + hasil estimasi tarif ML AE (4 parameter).
// Mode standalone: tampil 2 kartu (Detail + Hasil).
// Mode compact (di dalam Sheet pada Absensi): 1 kolom ringkas + tombol "Pakai Tarif Ini".
export function FeeEstimator({
  endpoint = '/ai/predict-fee',
  initialJenis = 'Calistung',
  initialLokasi = 'Tempat',
  compact = false,
  onApply,
}) {
  const [form, setForm] = useState({
    jenis_les: initialJenis,
    lokasi_les: initialLokasi,
    durasi_menit: defaultDuration(initialJenis),
    jarak_km: initialLokasi === 'Tempat' ? 0 : travelOptions[0].value,
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [slowLoading, setSlowLoading] = useState(false);
  const [error, setError] = useState('');
  const durations = useMemo(() => durationOptions[form.jenis_les], [form.jenis_les]);

  useEffect(() => {
    setForm({
      jenis_les: initialJenis,
      lokasi_les: initialLokasi,
      durasi_menit: defaultDuration(initialJenis),
      jarak_km: initialLokasi === 'Tempat' ? 0 : travelOptions[0].value,
    });
    setResult(null);
    setError('');
  }, [initialJenis, initialLokasi]);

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
      const response = await axiosClient.post(endpoint, payload);
      setResult(response.data?.data || null);
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setLoading(false);
    }
  };

  const fixedLocation = form.lokasi_les === 'Tempat';
  const durationLabel = form.jenis_les === 'Calistung' ? '30-45 menit' : '45-90 menit';

  const formFields = (
    <div className="min-w-0 space-y-4">
      <Field label="Jenis Les" required>
        <Select className={inputClass} value={form.jenis_les} onChange={(event) => updateJenis(event.target.value)}>
          {jenisOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </Select>
      </Field>

      <Field label="Tempat Belajar" required group>
        <Segmented ariaLabel="Tempat Belajar" value={form.lokasi_les} onChange={updateLocation} options={locationOptions} />
      </Field>

      {fixedLocation ? (
        <div className="flex min-w-0 items-start gap-2 rounded-2xl border border-brand-100 bg-brand-50 p-3 text-xs leading-5 text-brand-900 sm:text-sm">
          <Info size={18} className="mt-0.5 shrink-0" />
          <p className="min-w-0 break-words">Tarif les di tempat tetap Rp 15.000 per pertemuan (durasi standar {durationLabel}). Lama belajar dan perjalanan otomatis.</p>
        </div>
      ) : (
        <>
          <Field label="Lama Belajar" required>
            <Select className={inputClass} value={form.durasi_menit} onChange={(event) => updateValue('durasi_menit', Number(event.target.value))}>
              {durations.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
            </Select>
          </Field>
          <Field label="Jarak / Lama Perjalanan Tutor" required group>
            <div className="relative min-w-0">
              <MapPin size={16} className="pointer-events-none absolute left-3.5 top-1/2 z-10 -translate-y-1/2 text-brand-700" />
              <Select className={`${inputClass} pl-10`} value={form.jarak_km} onChange={(event) => updateValue('jarak_km', Number(event.target.value))}>
                {travelOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
              </Select>
            </div>
            <span className="mt-1.5 flex items-start gap-1.5 text-xs leading-5 text-slate-600">
              <Clock3 size={14} className="mt-0.5 shrink-0" />
              <span>Hitung perjalanan naik motor sekali jalan dari rumah tutor ke rumah siswa (bukan pulang-pergi).</span>
            </span>
          </Field>
        </>
      )}

      <Button type="button" className="w-full" onClick={calculate} loading={loading}>
        <Calculator size={16} /> Hitung Estimasi Tarif
      </Button>
      {slowLoading && <p role="status" className="text-xs text-slate-600 sm:text-sm">Sistem sedang menyiapkan estimasi. Mohon tunggu sebentar.</p>}
      {error && <Notice type="error">{error}</Notice>}
    </div>
  );

  const resultContent = result ? (
    <div className="min-w-0 space-y-3.5">
      <div className="hero-card min-w-0 overflow-hidden rounded-3xl p-4 text-white sm:p-5">
        <p className="text-xs font-medium text-brand-100">Saran Tarif per Pertemuan</p>
        <p className="mt-2 whitespace-nowrap text-[clamp(1.6rem,8vw,2.25rem)] font-extrabold leading-tight tracking-tight tabular-nums">
          {rupiah(result.recommended_fee)}
        </p>
        <p className="mt-2 break-words text-xs text-brand-100">
          {form.jenis_les} · {lokasiLabel(form.lokasi_les)}
          {!fixedLocation && ` · ${form.durasi_menit} mnt · ~${form.jarak_km} km`}
        </p>
      </div>

      {onApply && (
        <Button
          type="button"
          className="w-full"
          onClick={() => onApply({
            tarif_dipakai: Number(result.recommended_fee),
            jenis_les: form.jenis_les,
            lokasi_les: form.lokasi_les,
          })}
        >
          <CheckCircle2 size={17} /> Pakai Tarif {rupiah(result.recommended_fee)}
        </Button>
      )}

      {Number(result.range_min) !== Number(result.range_max) ? (
        <div className="min-w-0 rounded-2xl border border-slate-200 p-3">
          <p className="text-xs text-slate-600">Kisaran Tarif Umum</p>
          <p className="mt-1 break-words font-semibold tabular-nums text-slate-900">{rupiah(result.range_min)} – {rupiah(result.range_max)}</p>
        </div>
      ) : (
        <div className="min-w-0 rounded-2xl border border-brand-200 bg-brand-50 p-3">
          <p className="text-xs font-semibold text-brand-800">Tarif Tetap Standar</p>
          <p className="mt-1 text-lg font-bold tabular-nums text-brand-900">{rupiah(result.recommended_fee)}</p>
        </div>
      )}

      {!compact && (
        <div className="grid grid-cols-1 gap-2.5 min-[360px]:grid-cols-2">
          <div className="min-w-0 rounded-2xl bg-brand-50 p-3">
            <p className="text-xs text-slate-600">Paket 8x (2x/mgg)</p>
            <p className="mt-1 truncate text-base font-bold tabular-nums text-slate-900">{rupiah(result.paket_8x)}</p>
          </div>
          <div className="min-w-0 rounded-2xl bg-brand-50 p-3">
            <p className="text-xs text-slate-600">Paket 12x (3x/mgg)</p>
            <p className="mt-1 truncate text-base font-bold tabular-nums text-slate-900">{rupiah(result.paket_12x)}</p>
          </div>
        </div>
      )}

      {result.explanation && <p className="break-words text-sm leading-6 text-slate-600">{result.explanation}</p>}
      {!fixedLocation && form.jarak_km > 14 && (
        <Notice type="info">Perjalanan lebih dari 30 menit — silakan bicarakan tambahan uang bensin dengan orang tua siswa.</Notice>
      )}
      {!compact && (
        <>
          <p className="text-xs leading-5 text-slate-600">Hanya simulasi hitung cepat, belum termasuk biaya pendaftaran siswa baru, dan tidak mengubah data tagihan siswa.</p>
          <p className="text-[11px] text-slate-500">Status layanan: {result.status || 'success'} · Mata uang: IDR</p>
        </>
      )}
    </div>
  ) : (
    <div className="py-6 text-center">
      <div className="mx-auto grid h-12 w-12 place-items-center rounded-3xl bg-brand-50 text-brand-800"><Calculator size={22} /></div>
      <p className="mt-3 font-semibold text-slate-700">Belum ada hasil estimasi</p>
      <p className="mx-auto mt-1 max-w-sm text-sm text-slate-600">Pilih detail les, lalu tekan Hitung Estimasi Tarif.</p>
    </div>
  );

  if (compact) {
    return (
      <div className="min-w-0 space-y-4">
        {formFields}
        {result && resultContent}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[1.05fr_.95fr]">
      <Panel title="Detail Les" subtitle="Lengkapi pilihan untuk melihat saran tarif.">
        {formFields}
      </Panel>
      <div className="min-w-0 space-y-4">
        <Panel title="Hasil Estimasi" subtitle="Saran tarif dan simulasi paket les.">
          {resultContent}
        </Panel>
        <Notice type="info">
          <span>Hasil merupakan saran awal. Untuk keputusan akhir, pertimbangkan kesepakatan dengan wali murid dan biaya perjalanan.</span>
        </Notice>
      </div>
    </div>
  );
}

// Bottom sheet (mobile) / dialog overlay (desktop) untuk bantu hitung tarif sesi langsung dari Absensi.
export function FeeEstimatorSheet({ open, onClose, endpoint = '/ai/predict-fee', initialJenis = 'Calistung', initialLokasi = 'Tempat', title = 'Hitung Estimasi Tarif', subtitle = 'Hitung saran tarif sesi lalu langsung pakai.', onApply }) {
  return (
    <Sheet open={open} onClose={onClose} title={title} subtitle={subtitle}>
      <div className="flex-1 overflow-y-auto px-5 pb-6">
        <FeeEstimator
          endpoint={endpoint}
          initialJenis={initialJenis}
          initialLokasi={initialLokasi}
          compact
          onApply={onApply}
        />
      </div>
    </Sheet>
  );
}
