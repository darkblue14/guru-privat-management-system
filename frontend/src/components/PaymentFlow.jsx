import { useCallback, useEffect, useMemo, useState } from 'react';
import { CalendarCheck, CheckCircle2, ListChecks, RotateCcw, Wallet, X } from 'lucide-react';
import axiosClient from '../api/axiosClient';
import { errorMessage, rupiah, today } from '../utils/format';
import { Button, Empty, Field, Notice, Panel, Segmented, Select, Sheet, Skeleton, inputClass, lokasiLabel } from './ui';

const fmtDate = (iso) => new Date(iso).toLocaleDateString('id-ID', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

// Alur pembayaran satu layar: pilih siswa -> pilih sesi (bottom sheet mobile / overlay desktop) -> total otomatis -> simpan.
// Dipakai oleh Admin (/pembayaran) dan Tutor (/tutor/pembayaran) dengan endpoint berbeda.
export default function PaymentFlow({ studentsUrl, studentsParams, unpaidUrl, submitUrl, extraPayload = {} }) {
  const [students, setStudents] = useState([]);
  const [siswaId, setSiswaId] = useState('');
  const [picked, setPicked] = useState([]); // [{ sesi_id, tanggal, jam_mulai, tarif, jenis_les, lokasi_les }]
  const [sheetOpen, setSheetOpen] = useState(false);
  const [metode, setMetode] = useState('Transfer');
  const [tanggalBayar, setTanggalBayar] = useState(today());
  const [catatan, setCatatan] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    axiosClient.get(studentsUrl, { params: studentsParams })
      .then((r) => setStudents(r.data?.data || []))
      .catch((e) => setError(errorMessage(e)));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [studentsUrl]);

  const student = students.find((s) => s.siswa_id === siswaId);
  const total = useMemo(() => picked.reduce((sum, item) => sum + item.tarif, 0), [picked]);
  const range = picked.length
    ? `${fmtDate(picked[0].tanggal)}${picked.length > 1 ? ` – ${fmtDate(picked[picked.length - 1].tanggal)}` : ''}`
    : '';

  const changeStudent = (id) => {
    setSiswaId(id);
    setPicked([]);
    setSuccess('');
    setError('');
  };

  const removePicked = (sesiId) => {
    setPicked((current) => current.filter((item) => item.sesi_id !== sesiId));
  };

  const submit = async () => {
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      await axiosClient.post(submitUrl, {
        siswa_id: siswaId,
        sesi_ids: picked.map((p) => p.sesi_id),
        tanggal_bayar: tanggalBayar,
        metode,
        catatan,
        ...extraPayload,
      });
      setSuccess(`Pembayaran ${rupiah(total)} untuk ${picked.length} sesi berhasil disimpan.`);
      setPicked([]);
      setCatatan('');
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[1.25fr_.75fr]">
      <Panel title="Detail Pembayaran" subtitle="Pilih siswa, lalu pilih sesi yang ingin dibayar.">
        <div className="min-w-0 space-y-4">
          {error && <Notice type="error">{error}</Notice>}
          {success && <Notice type="success">{success}</Notice>}

          <Field label="Siswa" required>
            <Select className={inputClass} value={siswaId} onChange={(e) => changeStudent(e.target.value)}>
              <option value="">Pilih siswa</option>
              {students.map((s) => <option key={s.siswa_id} value={s.siswa_id}>{s.nama} · {s.jenis_les}</option>)}
            </Select>
          </Field>

          {student && (
            <div className="rounded-2xl bg-brand-50 p-3 text-sm text-brand-900">
              <p className="font-semibold">{student.nama}</p>
              <p className="mt-0.5 text-xs text-brand-800">
                {student.jenis_les} · {lokasiLabel(student.lokasi_les)} · Tarif standar {rupiah(student.tarif)}/sesi
              </p>
            </div>
          )}

          <div>
            <p className="mb-1.5 text-xs font-semibold text-slate-700">
              Sesi yang dibayar <span className="text-rose-600">*</span>
            </p>
            <Button type="button" variant="secondary" className="w-full" disabled={!siswaId} onClick={() => setSheetOpen(true)}>
              <ListChecks size={18} /> {picked.length ? `Ubah Pilihan Sesi (${picked.length})` : 'Pilih Sesi'}
            </Button>
            {!siswaId && <p className="mt-1.5 text-xs text-slate-600">Pilih siswa terlebih dahulu.</p>}

            {picked.length > 0 && (
              <div className="mt-3 space-y-2 rounded-2xl border border-brand-100 bg-brand-50/50 p-3">
                <div className="flex items-center justify-between text-xs font-semibold text-brand-900">
                  <span>{picked.length} sesi terpilih</span>
                  <span className="tabular-nums">{rupiah(total)}</span>
                </div>
                <div className="max-h-44 space-y-1.5 overflow-y-auto pr-0.5">
                  {picked.map((item) => (
                    <div key={item.sesi_id} className="flex items-center justify-between gap-2 rounded-xl bg-white px-3 py-2 text-xs">
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold text-slate-900">{fmtDate(item.tanggal)}</p>
                        <p className="truncate text-[11px] text-slate-600">
                          {item.jenis_les} · {lokasiLabel(item.lokasi_les)}
                        </p>
                      </div>
                      <b className="shrink-0 tabular-nums text-slate-900">{rupiah(item.tarif)}</b>
                      <button
                        type="button"
                        onClick={() => removePicked(item.sesi_id)}
                        aria-label={`Hapus sesi ${fmtDate(item.tanggal)}`}
                        className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-slate-500 hover:bg-rose-50 hover:text-rose-700"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <Field label="Tanggal Pembayaran" required>
            <input type="date" className={inputClass} value={tanggalBayar} onChange={(e) => setTanggalBayar(e.target.value)} />
          </Field>
          <Field label="Metode Pembayaran" required group>
            <Segmented ariaLabel="Metode Pembayaran" value={metode} onChange={setMetode} options={['Transfer', 'Cash']} />
          </Field>
          <Field label="Catatan">
            <textarea className={`${inputClass} min-h-20 py-3`} value={catatan} maxLength={500} onChange={(e) => setCatatan(e.target.value)} placeholder="Opsional" />
          </Field>
        </div>
      </Panel>

      <div className="min-w-0 space-y-4 xl:sticky xl:top-24">
        <div className="hero-card min-w-0 overflow-hidden rounded-3xl p-5 text-white">
          <p className="text-xs font-semibold text-brand-100">Total Pembayaran</p>
          <p className="mt-2 whitespace-nowrap text-[clamp(1.6rem,8vw,2.25rem)] font-extrabold leading-tight tracking-tight tabular-nums">
            {rupiah(total)}
          </p>
          <p className="mt-2 text-xs text-brand-100">
            {picked.length ? `${picked.length} sesi dipilih` : 'Belum ada sesi dipilih'}
          </p>
          {range && <p className="mt-0.5 text-xs text-brand-200">{range}</p>}
          <Button
            type="button"
            onClick={submit}
            loading={saving}
            disabled={!siswaId || !picked.length}
            className="mt-5 w-full !bg-white !text-brand-900 hover:!bg-brand-50"
          >
            <Wallet size={18} /> Simpan Pembayaran
          </Button>
        </div>
        <Notice type="info">
          <span>Nominal dihitung otomatis dari tarif tiap sesi yang dipilih (tanpa keringanan). Sesi yang sudah dibayar otomatis hilang dari daftar.</span>
        </Notice>
      </div>

      <SessionSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        student={student}
        unpaidUrl={unpaidUrl}
        initialPicked={picked}
        onConfirm={(list) => {
          setPicked(list);
          setSheetOpen(false);
          setSuccess('');
        }}
      />
    </div>
  );
}

function SessionSheet({ open, onClose, student, unpaidUrl, initialPicked, onConfirm }) {
  const [filters, setFilters] = useState({ jenis_les: '', mulai: '', selesai: '' });
  const [rows, setRows] = useState([]);
  const [selected, setSelected] = useState({}); // sesi_id -> true
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchRows = useCallback(async (f) => {
    if (!student) return [];
    setLoading(true);
    setError('');
    try {
      const r = await axiosClient.get(unpaidUrl, {
        params: {
          siswa_id: student.siswa_id,
          ...Object.fromEntries(Object.entries(f).filter(([, v]) => v)),
        },
      });
      const list = r.data?.data?.sesi || [];
      setRows(list);
      return list;
    } catch (e) {
      setError(errorMessage(e));
      return [];
    } finally {
      setLoading(false);
    }
  }, [student, unpaidUrl]);

  useEffect(() => {
    if (!open) return;
    setFilters({ jenis_les: '', mulai: '', selesai: '' });
    setSelected(Object.fromEntries(initialPicked.map((p) => [p.sesi_id, true])));
    fetchRows({});
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, student?.siswa_id]);

  const apply = async () => {
    const list = await fetchRows(filters);
    // Semua sesi hasil filter tanggal & tipe pembelajaran langsung otomatis terpilih
    setSelected(Object.fromEntries(list.map((s) => [s.sesi_id, true])));
  };

  const resetFilters = async () => {
    const emptyFilters = { jenis_les: '', mulai: '', selesai: '' };
    setFilters(emptyFilters);
    await fetchRows(emptyFilters);
  };

  const chosen = rows.filter((s) => selected[s.sesi_id]);
  const total = chosen.reduce((sum, s) => sum + s.tarif, 0);
  const allSelected = rows.length > 0 && chosen.length === rows.length;
  const hasFilter = Boolean(filters.jenis_les || filters.mulai || filters.selesai);
  const toggle = (id) => setSelected((cur) => ({ ...cur, [id]: !cur[id] }));
  const toggleAll = () => setSelected(allSelected ? {} : Object.fromEntries(rows.map((s) => [s.sesi_id, true])));

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Pilih Sesi"
      subtitle={student ? `${student.nama} · sesi Hadir yang belum dibayar` : ''}
      footer={
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs text-slate-600">{chosen.length} sesi dipilih</p>
            <p className="truncate text-lg font-extrabold tabular-nums text-slate-900">{rupiah(total)}</p>
          </div>
          <Button
            type="button"
            disabled={!chosen.length}
            onClick={() => onConfirm(chosen)}
          >
            <CheckCircle2 size={18} /> Gunakan
          </Button>
        </div>
      }
    >
      <div className="border-b border-slate-100 px-5 pb-3">
        <div className="grid grid-cols-1 gap-2 min-[400px]:grid-cols-2">
          <div className="min-[400px]:col-span-2">
            <Select aria-label="Tipe pembelajaran" className={inputClass} value={filters.jenis_les} onChange={(e) => setFilters({ ...filters, jenis_les: e.target.value })}>
              <option value="">Semua tipe pembelajaran</option>
              <option>Calistung</option>
              <option>Mapel</option>
            </Select>
          </div>
          <Field label="Dari tanggal">
            <input type="date" className={`${inputClass} px-2.5`} value={filters.mulai} onChange={(e) => setFilters({ ...filters, mulai: e.target.value })} />
          </Field>
          <Field label="Sampai tanggal">
            <input type="date" className={`${inputClass} px-2.5`} value={filters.selesai} onChange={(e) => setFilters({ ...filters, selesai: e.target.value })} />
          </Field>
        </div>
        <div className="mt-2.5 flex gap-2">
          <Button type="button" variant="soft" className="min-w-0 flex-1 px-3 text-xs sm:text-sm" onClick={apply} loading={loading}>
            Terapkan Filter &amp; Pilih Otomatis
          </Button>
          {hasFilter && (
            <Button type="button" variant="secondary" className="shrink-0 px-3" onClick={resetFilters} aria-label="Reset filter" title="Reset filter">
              <RotateCcw size={16} />
            </Button>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between px-5 py-2">
        <p className="text-xs font-semibold text-slate-700">{rows.length} sesi belum dibayar</p>
        <button type="button" onClick={toggleAll} disabled={!rows.length} className="rounded-full px-3 py-1.5 text-xs font-semibold text-brand-800 hover:bg-brand-50 disabled:opacity-40">
          {allSelected ? 'Kosongkan' : 'Pilih semua'}
        </button>
      </div>

      <div className="min-h-[140px] flex-1 space-y-2 overflow-y-auto px-5 pb-4">
        {error && <Notice type="error">{error}</Notice>}
        {loading && !rows.length ? [0, 1, 2].map((i) => <Skeleton key={i} className="h-16" />)
          : !rows.length ? <Empty text="Tidak ada sesi belum dibayar pada filter ini." />
            : rows.map((s) => (
              <label key={s.sesi_id} className={`flex min-h-14 cursor-pointer items-center gap-3 rounded-2xl border p-3 transition-colors active:bg-brand-100 ${selected[s.sesi_id] ? 'border-brand-600 bg-brand-50' : 'border-slate-200 bg-white hover:bg-brand-50'}`}>
                <input type="checkbox" checked={!!selected[s.sesi_id]} onChange={() => toggle(s.sesi_id)} className="h-5 w-5 shrink-0 accent-[#1f7a4d]" />
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                    <CalendarCheck size={14} className="shrink-0 text-brand-700" />
                    <span className="truncate">{fmtDate(s.tanggal)}</span>
                  </span>
                  <span className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-600">
                    <span className="rounded-full bg-white px-2 py-0.5 font-medium text-brand-900 ring-1 ring-brand-200">{s.jenis_les}</span>
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-slate-700">{lokasiLabel(s.lokasi_les)}</span>
                    <span>{s.jam_mulai ? `· ${s.jam_mulai}` : '· Luar jadwal'}</span>
                  </span>
                  {s.catatan && <span className="mt-0.5 block truncate text-[11px] text-slate-500">{s.catatan}</span>}
                </span>
                <b className="shrink-0 text-sm tabular-nums text-slate-900">{rupiah(s.tarif)}</b>
              </label>
            ))}
      </div>
    </Sheet>
  );
}
