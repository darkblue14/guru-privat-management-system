import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Plus, Search, Edit2, Power, Trash2, Users, GraduationCap, Tags, CalendarDays, KeyRound } from 'lucide-react';
import axiosClient from '../api/axiosClient';
import { rupiah, errorMessage } from '../utils/format';
import { PageTitle, Panel, Button, Field, Segmented, locationOptions, lokasiLabel, inputClass, Notice, Empty, Select } from '../components/ui';

const configs = {
  tutor: {
    title: 'Data Tutor',
    endpoint: '/tutors',
    icon: Users,
    fields: [['nama', 'Nama Tutor', 'text'], ['wilayah', 'Wilayah', 'text'], ['area', 'Area', 'area'], ['desa', 'Desa', 'text'], ['no_hp', 'Nomor HP', 'text'], ['status', 'Status', 'status']],
  },
  siswa: {
    title: 'Data Siswa',
    endpoint: '/siswa',
    icon: GraduationCap,
    fields: [['nama', 'Nama Siswa', 'text'], ['alamat', 'Alamat', 'text'], ['area', 'Area', 'area'], ['desa', 'Desa', 'text'], ['jenis_les', 'Jenis Les', 'jenis'], ['lokasi_les', 'Tempat Belajar', 'lokasi'], ['tutor_id', 'Tutor', 'tutor'], ['tarif', 'Tarif per Sesi', 'number'], ['status', 'Status', 'status']],
  },
  tarif: {
    title: 'Master Tarif',
    endpoint: '/tarif',
    icon: Tags,
    fields: [['jenis_les', 'Jenis Les', 'jenis'], ['lokasi_les', 'Tempat Belajar', 'lokasi'], ['area', 'Area', 'area'], ['harga_min', 'Harga Minimum', 'number'], ['harga_max', 'Harga Maksimum', 'number'], ['durasi_menit', 'Rentang Durasi', 'durasi']],
  },
  jadwal: {
    title: 'Data Jadwal',
    endpoint: '/jadwal',
    icon: CalendarDays,
    fields: [['siswa_id', 'Siswa', 'siswa'], ['tutor_id', 'Tutor', 'tutor'], ['hari', 'Hari', 'hari'], ['jam_mulai', 'Jam Mulai', 'time'], ['slot_waktu', 'Slot Waktu', 'slot'], ['tipe_sesi', 'Tipe Sesi', 'tipe'], ['aktif', 'Status Jadwal', 'aktif']],
  },
};

const tutorCardTones = [
  { card: 'border-brand-200 bg-brand-50/70', icon: 'bg-brand-100 text-brand-800' },
  { card: 'border-violet-200 bg-violet-50/70', icon: 'bg-violet-100 text-violet-800' },
  { card: 'border-emerald-200 bg-emerald-50/70', icon: 'bg-emerald-100 text-emerald-800' },
  { card: 'border-amber-200 bg-amber-50/70', icon: 'bg-amber-100 text-amber-800' },
  { card: 'border-rose-200 bg-rose-50/70', icon: 'bg-rose-100 text-rose-800' },
  { card: 'border-cyan-200 bg-cyan-50/70', icon: 'bg-cyan-100 text-cyan-800' },
  { card: 'border-brand-200 bg-brand-50/70', icon: 'bg-brand-100 text-brand-800' },
  { card: 'border-lime-200 bg-lime-50/70', icon: 'bg-lime-100 text-lime-800' },
];

const tutorTone = (tutorId) => {
  const suffix = String(tutorId || '').match(/(\d+)$/);
  if (suffix) return tutorCardTones[(Number(suffix[1]) - 1) % tutorCardTones.length];
  const hash = Array.from(String(tutorId || '')).reduce((total, char) => total + char.charCodeAt(0), 0);
  return tutorCardTones[hash % tutorCardTones.length];
};

const empty = (config) => Object.fromEntries(config.fields.map(([key, , type]) => [
  key,
  type === 'status' ? 'Aktif' : type === 'aktif' ? true : type === 'tipe' ? 'Individual' : type === 'lokasi' ? 'Tempat' : '',
]));

function StatusBadge({ active }) {
  return (
    <span className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${active ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${active ? 'bg-emerald-600' : 'bg-rose-600'}`} />
      {active ? 'Aktif' : 'Nonaktif'}
    </span>
  );
}

export default function MasterPage() {
  const { kind = 'tutor' } = useParams();
  const config = configs[kind] || configs.tutor;
  const [rows, setRows] = useState([]);
  const [tutors, setTutors] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty(config));
  const [saving, setSaving] = useState(false);
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ total: 0, limit: 20 });
  const [invites, setInvites] = useState([]);
  const [generatingInvite, setGeneratingInvite] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await axiosClient.get(config.endpoint, { params: { page, limit: 20, search } });
      setRows(response.data?.data || []);
      setMeta(response.data?.meta || { total: 0, limit: 20 });
      if (kind === 'tutor') {
        const inviteResponse = await axiosClient.get('/tutor-invites');
        setInvites(inviteResponse.data?.data || []);
      }
      if (kind === 'siswa' || kind === 'jadwal') {
        const [tutorResponse, studentResponse] = await Promise.all([
          axiosClient.get('/tutors', { params: { limit: 100, status: 'Aktif' } }),
          axiosClient.get('/siswa', { params: { limit: 100, status: 'Aktif' } }),
        ]);
        setTutors(tutorResponse.data?.data || []);
        setStudents(studentResponse.data?.data || []);
      }
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [kind, page]);

  const openNew = () => {
    setEditing(null);
    setError('');
    setForm(empty(config));
    setModal(true);
  };

  const openEdit = (row) => {
    setEditing(row);
    setError('');
    setForm(Object.fromEntries(config.fields.map(([key]) => [key, row[key] ?? ''])));
    setModal(true);
  };

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    const payload = { ...form };
    for (const [key, , type] of config.fields) {
      if (type === 'number') payload[key] = Number(payload[key]);
      if (type === 'aktif') payload[key] = Boolean(payload[key]);
    }
    try {
      if (editing) await axiosClient.put(`${config.endpoint}/${editing[`${kind}_id`]}`, payload);
      else await axiosClient.post(config.endpoint, payload);
      setModal(false);
      await load();
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setSaving(false);
    }
  };

  const deactivate = async (row) => {
    const id = row[`${kind}_id`];
    if (!confirm('Nonaktifkan data ini? Data riwayat tetap dipertahankan.')) return;
    try {
      await axiosClient.patch(`${config.endpoint}/${id}/deactivate`);
      await load();
    } catch (requestError) {
      setError(errorMessage(requestError));
    }
  };

  const deleteTarif = async (row) => {
    const description = `${row.jenis_les} · ${row.lokasi_les} · ${row.area}`;
    if (!confirm(`Hapus tarif ${description}? Tindakan ini tidak dapat dibatalkan.`)) return;
    setError('');
    try {
      await axiosClient.delete(`${config.endpoint}/${row.tarif_id}`);
      await load();
    } catch (requestError) {
      setError(errorMessage(requestError));
    }
  };

  const generateInvite = async (row) => {
    setGeneratingInvite(row.tutor_id);
    setError('');
    try {
      await axiosClient.post(`/tutor-invites/${row.tutor_id}`);
      await load();
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setGeneratingInvite('');
    }
  };

  const renderField = ([key, label, type]) => (
    <Field key={key} label={label} required group={type === 'lokasi'}>
      {type === 'jenis' ? (
        <Select required className={inputClass} value={form[key]} onChange={(event) => setForm({ ...form, [key]: event.target.value })}>
          <option value="">Pilih jenis</option><option>Calistung</option><option>Mapel</option>
        </Select>
      ) : type === 'lokasi' ? (
        <Segmented ariaLabel={label} value={form[key]} onChange={(value) => setForm({ ...form, [key]: value })} options={locationOptions} />
      ) : type === 'status' ? (
        <Select className={inputClass} value={form[key]} onChange={(event) => setForm({ ...form, [key]: event.target.value })}>
          <option>Aktif</option><option>Nonaktif</option>
        </Select>
      ) : type === 'area' ? (
        <Select required className={inputClass} value={form[key]} onChange={(event) => setForm({ ...form, [key]: event.target.value })}>
          <option value="">Pilih area</option><option>Tegalglagah</option><option>Luar</option>
        </Select>
      ) : type === 'durasi' ? (
        <Select required className={inputClass} value={form[key]} onChange={(event) => setForm({ ...form, [key]: event.target.value })}>
          <option value="">Pilih durasi</option><option>30-45</option><option>45-90</option>
        </Select>
      ) : type === 'hari' ? (
        <Select required className={inputClass} value={form[key]} onChange={(event) => setForm({ ...form, [key]: event.target.value })}>
          <option value="">Pilih hari</option>
          {['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'].map((day) => <option key={day}>{day}</option>)}
        </Select>
      ) : type === 'tipe' ? (
        <Select className={inputClass} value={form[key]} onChange={(event) => setForm({ ...form, [key]: event.target.value })}>
          <option>Individual</option><option>Kelompok</option>
        </Select>
      ) : type === 'aktif' ? (
        <Select className={inputClass} value={String(form[key])} onChange={(event) => setForm({ ...form, [key]: event.target.value === 'true' })}>
          <option value="true">Aktif</option><option value="false">Nonaktif</option>
        </Select>
      ) : type === 'tutor' ? (
        <Select required className={inputClass} value={form[key]} onChange={(event) => setForm({ ...form, [key]: event.target.value })}>
          <option value="">Pilih tutor</option>
          {tutors.map((tutor) => <option key={tutor.tutor_id} value={tutor.tutor_id}>{tutor.tutor_id} - {tutor.nama}</option>)}
        </Select>
      ) : type === 'siswa' ? (
        <Select required className={inputClass} value={form[key]} onChange={(event) => setForm({ ...form, [key]: event.target.value })}>
          <option value="">Pilih siswa</option>
          {students.map((student) => <option key={student.siswa_id} value={student.siswa_id}>{student.siswa_id} - {student.nama}</option>)}
        </Select>
      ) : (
        <input
          required={type !== 'text' || ['nama', 'alamat', 'wilayah'].includes(key)}
          type={type === 'number' ? 'number' : type === 'time' ? 'time' : 'text'}
          min={type === 'number' ? 0 : undefined}
          className={inputClass}
          value={form[key]}
          onChange={(event) => setForm({ ...form, [key]: event.target.value })}
        />
      )}
    </Field>
  );

  const columns = kind === 'tutor'
    ? ['tutor_id', 'nama', 'wilayah', 'area', 'desa', 'no_hp', 'status']
    : kind === 'siswa'
      ? ['siswa_id', 'nama', 'area', 'desa', 'jenis_les', 'lokasi_les', 'tutor', 'tarif', 'status']
      : kind === 'tarif'
        ? ['tarif_id', 'jenis_les', 'lokasi_les', 'area', 'harga_min', 'harga_max', 'durasi_menit']
        : ['jadwal_id', 'siswa', 'tutor', 'hari', 'jam_mulai', 'slot_waktu', 'tipe_sesi', 'aktif'];

  const cell = (row, key) => (
    key === 'lokasi_les' ? lokasiLabel(row[key])
      : key === 'tutor' ? row.tutor?.nama || row.tutor_id
      : key === 'siswa' ? row.siswa?.nama || row.siswa_id
        : ['tarif', 'harga_min', 'harga_max'].includes(key) ? rupiah(row[key])
          : key === 'aktif' ? (row[key] ? 'Aktif' : 'Nonaktif')
            : row[key] ?? '-'
  );

  const renderCardActions = (row, active) => (
    <div className="flex flex-wrap gap-2 border-t border-slate-200/70 pt-3">
      <button
        type="button"
        onClick={() => openEdit(row)}
        aria-label={`Edit ${kind === 'tutor' ? row.nama : row.jadwal_id}`}
        className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-brand-200 bg-white px-3 text-sm font-semibold text-brand-800 transition hover:bg-brand-50"
      >
        <Edit2 size={15} /> Edit
      </button>
      {active && (
        <button
          type="button"
          onClick={() => deactivate(row)}
          aria-label={`Nonaktifkan ${kind === 'tutor' ? row.nama : row.jadwal_id}`}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 text-sm font-semibold text-rose-800 transition hover:bg-rose-100"
        >
          <Power size={15} /> Nonaktifkan
        </button>
      )}
    </div>
  );

  const renderTutorCard = (row) => {
    const tone = tutorTone(row.tutor_id);
    const active = row.status === 'Aktif';
    const invite = invites.find((item) => item.tutor_id === row.tutor_id);
    const inviteValid = invite?.code && !invite.used_at && new Date(invite.expires_at) > new Date();
    return (
      <article key={row.tutor_id} className={`min-w-0 rounded-2xl border p-4 shadow-sm transition hover:shadow-md ${tone.card}`}>
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${tone.icon}`}><Users size={20} /></span>
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-slate-600">{row.tutor_id}</p>
              <h3 className="truncate font-bold text-slate-900">{row.nama}</h3>
            </div>
          </div>
          <StatusBadge active={active} />
        </div>
        <dl className="mb-4 grid min-w-0 grid-cols-1 gap-x-3 gap-y-2 text-sm sm:grid-cols-2">
          <div className="min-w-0"><dt className="text-xs text-slate-600">Wilayah</dt><dd className="break-words font-medium text-slate-800">{row.wilayah || '-'}</dd></div>
          <div className="min-w-0"><dt className="text-xs text-slate-600">Area</dt><dd className="break-words font-medium text-slate-800">{row.area || '-'}</dd></div>
          <div className="min-w-0"><dt className="text-xs text-slate-600">Desa</dt><dd className="break-words font-medium text-slate-800">{row.desa || '-'}</dd></div>
          <div className="min-w-0"><dt className="text-xs text-slate-600">Nomor HP</dt><dd className="break-all font-medium text-slate-800">{row.no_hp || '-'}</dd></div>
        </dl>
        <div className="mb-4 rounded-xl border border-slate-200 bg-white/80 p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-700"><KeyRound size={14} /> Kode undangan</span>
            <button type="button" disabled={!active || generatingInvite === row.tutor_id} onClick={() => generateInvite(row)} className="rounded-lg border border-brand-200 px-2.5 py-1.5 text-xs font-semibold text-brand-800 hover:bg-brand-50 disabled:cursor-not-allowed disabled:opacity-50">
              {generatingInvite === row.tutor_id ? 'Membuat...' : invite ? 'Buat ulang' : 'Buat kode'}
            </button>
          </div>
          {inviteValid ? (
            <>
              <p className="mt-2 font-mono text-lg font-bold tracking-[0.18em] text-slate-900">{invite.code}</p>
              <p className="mt-1 text-[11px] text-slate-500">Kadaluarsa {new Date(invite.expires_at).toLocaleString('id-ID')}</p>
            </>
          ) : (
            <p className="mt-2 text-xs text-slate-500">{invite?.used_at ? 'Kode sudah digunakan.' : invite ? 'Kode kedaluwarsa atau tidak berlaku.' : 'Belum ada kode undangan.'}</p>
          )}
        </div>
        {renderCardActions(row, active)}
      </article>
    );
  };

  const renderScheduleCard = (row) => {
    const tone = tutorTone(row.tutor_id);
    const active = Boolean(row.aktif);
    return (
      <article key={row.jadwal_id} className={`min-w-0 rounded-2xl border p-4 shadow-sm transition hover:shadow-md ${tone.card}`}>
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${tone.icon}`}><CalendarDays size={20} /></span>
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-slate-600">{row.jadwal_id}</p>
              <h3 className="truncate font-bold text-slate-900">{row.siswa?.nama || row.siswa_id}</h3>
            </div>
          </div>
          <StatusBadge active={active} />
        </div>
        <dl className="mb-4 grid min-w-0 grid-cols-1 gap-x-3 gap-y-2 text-sm sm:grid-cols-2">
          <div className="min-w-0"><dt className="text-xs text-slate-600">Tutor</dt><dd className="break-words font-medium text-slate-800">{row.tutor?.nama || row.tutor_id}</dd></div>
          <div className="min-w-0"><dt className="text-xs text-slate-600">Hari</dt><dd className="break-words font-medium text-slate-800">{row.hari || '-'}</dd></div>
          <div className="min-w-0"><dt className="text-xs text-slate-600">Jam Mulai</dt><dd className="break-words font-medium text-slate-800">{row.jam_mulai || '-'}</dd></div>
          <div className="min-w-0"><dt className="text-xs text-slate-600">Slot Waktu</dt><dd className="break-words font-medium text-slate-800">{row.slot_waktu || '-'}</dd></div>
          <div className="min-w-0"><dt className="text-xs text-slate-600">Tipe Sesi</dt><dd className="break-words font-medium text-slate-800">{row.tipe_sesi || '-'}</dd></div>
        </dl>
        {renderCardActions(row, active)}
      </article>
    );
  };

  const showCards = kind === 'tutor' || kind === 'jadwal';

  return (
    <div>
      <PageTitle
        title={config.title}
        description="Kelola data master dengan tetap menjaga riwayat transaksi."
        action={<Button onClick={openNew}><Plus size={16} /> Tambah Data</Button>}
      />
      {error && !modal && <div className="mb-4"><Notice type="error">{error}</Notice></div>}
      <Panel>
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-3 text-slate-500" />
            <input
              className={`${inputClass} pl-9`}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari data..."
              onKeyDown={(event) => event.key === 'Enter' && load()}
            />
          </div>
          <Button variant="secondary" onClick={() => { setPage(1); load(); }}>Cari</Button>
        </div>
      </Panel>

      <Panel className="mt-4 !p-0">
        <div className="border-b border-slate-100 px-5 py-4">
          <b className="text-sm">Daftar {config.title}</b>
          <p className="mt-1 text-xs text-slate-600">{meta.total || rows.length} data</p>
        </div>
        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500">Memuat data...</div>
        ) : !rows.length ? (
          <div className="p-4"><Empty /></div>
        ) : showCards ? (
          <div className="grid min-w-0 gap-3 p-4 sm:grid-cols-2 xl:grid-cols-3">
            {kind === 'tutor' ? rows.map(renderTutorCard) : rows.map(renderScheduleCard)}
          </div>
        ) : (
          <>
          <div className="space-y-2 p-3 md:hidden">
            {rows.map((row, index) => (
              <article key={row[`${kind}_id`] || index} className="rounded-xl border border-slate-200 p-3">
                <div className="mb-2 flex items-start justify-between gap-2">
                  <h3 className="min-w-0 break-words font-bold text-slate-900">{row.nama || row.tarif_id || row.siswa_id}</h3>
                  {row.status && <StatusBadge active={row.status === 'Aktif'} />}
                </div>
                <dl className="mb-3 grid grid-cols-2 gap-x-3 gap-y-2 text-sm">
                  {columns.filter((column) => !['nama', 'status'].includes(column)).map((column) => (
                    <div key={column} className="min-w-0"><dt className="text-xs capitalize text-slate-600">{column.replaceAll('_', ' ')}</dt><dd className="break-words font-medium text-slate-800">{cell(row, column)}</dd></div>
                  ))}
                </dl>
                <div className="flex gap-2 border-t border-slate-200 pt-3">
                  <button type="button" onClick={() => openEdit(row)} className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-brand-200 px-3 text-sm font-semibold text-brand-800 hover:bg-brand-50"><Edit2 size={15} /> Edit</button>
                  {kind === 'tarif'
                    ? <button type="button" onClick={() => deleteTarif(row)} className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 text-sm font-semibold text-rose-800 hover:bg-rose-100"><Trash2 size={15} /> Hapus</button>
                    : <button type="button" onClick={() => deactivate(row)} className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 text-sm font-semibold text-rose-800 hover:bg-rose-100"><Power size={15} /> Nonaktifkan</button>}
                </div>
              </article>
            ))}
          </div>
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs text-slate-600">
                <tr>
                  {columns.map((column) => <th key={column} className="whitespace-nowrap px-4 py-3 font-semibold">{column.replaceAll('_', ' ')}</th>)}
                  <th className="px-4 py-3">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((row, index) => (
                  <tr key={row[`${kind}_id`] || index}>
                    {columns.map((column) => <td key={column} className="whitespace-nowrap px-4 py-3 text-slate-700">{cell(row, column)}</td>)}
                    <td className="whitespace-nowrap px-4 py-3">
                      <div className="flex gap-1">
                        <button onClick={() => openEdit(row)} className="rounded-lg p-2 text-brand-700 hover:bg-brand-50" title="Edit"><Edit2 size={16} /></button>
                        {kind === 'tarif' ? (
                          <button
                            onClick={() => deleteTarif(row)}
                            className="rounded-lg p-2 text-rose-700 hover:bg-rose-50"
                            title="Hapus tarif"
                            aria-label={`Hapus tarif ${row.tarif_id}`}
                          >
                            <Trash2 size={16} />
                          </button>
                        ) : (
                          <button onClick={() => deactivate(row)} className="rounded-lg p-2 text-amber-700 hover:bg-amber-50" title="Nonaktifkan"><Power size={16} /></button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          </>
        )}
        <div className="flex justify-end gap-2 border-t border-slate-100 p-3">
          <Button variant="secondary" disabled={page <= 1} onClick={() => setPage(page - 1)}>Sebelumnya</Button>
          <span className="self-center px-2 text-xs text-slate-600">Halaman {page}</span>
          <Button variant="secondary" disabled={rows.length < 20} onClick={() => setPage(page + 1)}>Berikutnya</Button>
        </div>
      </Panel>

      {modal && (
        <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-slate-900/40 p-4">
          <form onSubmit={submit} className="my-6 w-full max-w-xl rounded-2xl bg-white p-5 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-bold">{editing ? 'Edit' : 'Tambah'} {config.title}</h2>
              <button type="button" onClick={() => setModal(false)} className="text-slate-500">✕</button>
            </div>
            {error && <div className="mb-4"><Notice type="error">{error}</Notice></div>}
            <div className="grid gap-3 sm:grid-cols-2">{config.fields.map(renderField)}</div>
            <div className="mt-5 flex justify-end gap-2">
              <Button type="button" variant="secondary" onClick={() => setModal(false)}>Batal</Button>
              <Button loading={saving}>Simpan Data</Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
