import { useEffect, useState } from 'react';
import { Eye, EyeOff, KeyRound, Mail, Save, ShieldCheck, User } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import { errorMessage } from '../utils/format';
import { Button, Field, Notice, PageTitle, Panel, inputClass } from '../components/ui';

export default function ProfilePage() {
  const { user, updateProfile, updatePassword } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [emailConfirmPassword, setEmailConfirmPassword] = useState('');
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileError, setProfileError] = useState('');
  const [profileSuccess, setProfileSuccess] = useState('');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');

  useEffect(() => {
    setName(user?.name || '');
    setEmail(user?.email || '');
  }, [user?.name, user?.email]);

  const normalizedEmail = email.trim().toLowerCase();
  const emailChanged = Boolean(user?.email) && normalizedEmail !== user.email.toLowerCase();
  const profileDirty = name.trim() !== (user?.name || '') || emailChanged;
  const initial = (user?.name || 'U').charAt(0).toUpperCase();

  async function handleProfileSubmit(event) {
    event.preventDefault();
    setProfileError('');
    setProfileSuccess('');

    if (emailChanged && !emailConfirmPassword) {
      setProfileError('Masukkan password saat ini untuk mengonfirmasi perubahan email.');
      return;
    }

    setProfileSaving(true);
    try {
      await updateProfile({
        name: name.trim(),
        email: normalizedEmail,
        ...(emailChanged ? { current_password: emailConfirmPassword } : {}),
      });
      setEmailConfirmPassword('');
      setProfileSuccess('Profil akun berhasil diperbarui.');
    } catch (err) {
      setProfileError(errorMessage(err));
    } finally {
      setProfileSaving(false);
    }
  }

  async function handlePasswordSubmit(event) {
    event.preventDefault();
    setPasswordError('');
    setPasswordSuccess('');

    if (newPassword.length < 12) {
      setPasswordError('Password baru minimal 12 karakter.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('Konfirmasi password baru tidak sama.');
      return;
    }

    setPasswordSaving(true);
    try {
      await updatePassword({
        current_password: currentPassword,
        new_password: newPassword,
        confirm_password: confirmPassword,
      });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPasswordSuccess('Password berhasil diperbarui. Gunakan password baru saat login berikutnya.');
    } catch (err) {
      setPasswordError(errorMessage(err));
    } finally {
      setPasswordSaving(false);
    }
  }

  return (
    <div className="min-w-0">
      <PageTitle
        title="Pengaturan Profil"
        description="Perbarui nama, email login, dan kata sandi akun Anda."
      />

      {/* Ringkasan identitas akun */}
      <Panel className="mb-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-3.5">
            <div className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-brand-700 text-lg font-extrabold text-white">
              {initial}
            </div>
            <div className="min-w-0">
              <p className="truncate text-base font-bold text-slate-900">{user?.name || '-'}</p>
              <p className="truncate text-sm text-slate-600">{user?.email || '-'}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-100 px-3 py-1 text-xs font-semibold text-brand-900">
              <ShieldCheck size={14} />
              {user?.role === 'TUTOR' ? `Tutor${user?.tutor_id ? ` · ${user.tutor_id}` : ''}` : 'Administrator'}
            </span>
          </div>
        </div>
      </Panel>

      {/* 2 kolom sejajar di desktop, stacking rapi di mobile */}
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
        <Panel title="Informasi Akun" subtitle="Ubah nama tampilan atau alamat email yang digunakan untuk login.">
          <form onSubmit={handleProfileSubmit} className="space-y-4">
            {profileError && <Notice type="error">{profileError}</Notice>}
            {profileSuccess && <Notice type="success">{profileSuccess}</Notice>}

            <Field label="Nama Lengkap" required>
              <div className="relative">
                <User size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  required
                  minLength={2}
                  maxLength={120}
                  className={`${inputClass} pl-10`}
                  value={name}
                  onChange={(e) => { setName(e.target.value); setProfileSuccess(''); }}
                  placeholder="Nama lengkap Anda"
                />
              </div>
            </Field>

            <Field label="Email Login" required>
              <div className="relative">
                <Mail size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  required
                  type="email"
                  maxLength={255}
                  autoComplete="email"
                  className={`${inputClass} pl-10`}
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setProfileSuccess(''); }}
                  placeholder="nama@email.com"
                />
              </div>
            </Field>

            {emailChanged && (
              <div className="rounded-xl border border-brand-200 bg-brand-50 p-3">
                <Field label="Password Saat Ini (wajib untuk ubah email)" required>
                  <input
                    required
                    type="password"
                    autoComplete="current-password"
                    className={inputClass}
                    value={emailConfirmPassword}
                    onChange={(e) => setEmailConfirmPassword(e.target.value)}
                    placeholder="Masukkan password saat ini"
                  />
                </Field>
                <p className="mt-1.5 text-xs text-brand-900">
                  Demi keamanan, perubahan email perlu dikonfirmasi dengan password Anda saat ini.
                </p>
              </div>
            )}

            <div className="pt-1">
              <Button type="submit" className="w-full sm:w-auto" loading={profileSaving} disabled={!profileDirty}>
                <Save size={16} /> Simpan Profil
              </Button>
            </div>
          </form>
        </Panel>

        <Panel title="Ubah Password" subtitle="Gunakan minimal 12 karakter agar akun tetap aman.">
          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            {passwordError && <Notice type="error">{passwordError}</Notice>}
            {passwordSuccess && <Notice type="success">{passwordSuccess}</Notice>}

            <Field label="Password Saat Ini" required>
              <div className="relative">
                <KeyRound size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  required
                  type={showCurrent ? 'text' : 'password'}
                  autoComplete="current-password"
                  className={`${inputClass} pl-10 pr-11`}
                  value={currentPassword}
                  onChange={(e) => { setCurrentPassword(e.target.value); setPasswordSuccess(''); }}
                  placeholder="Masukkan password saat ini"
                />
                <button
                  type="button"
                  onClick={() => setShowCurrent((v) => !v)}
                  aria-label={showCurrent ? 'Sembunyikan password saat ini' : 'Tampilkan password saat ini'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-500 hover:bg-brand-50 hover:text-brand-800"
                >
                  {showCurrent ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </Field>

            <Field label="Password Baru" required>
              <div className="relative">
                <KeyRound size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  required
                  minLength={12}
                  maxLength={72}
                  type={showNew ? 'text' : 'password'}
                  autoComplete="new-password"
                  className={`${inputClass} pl-10 pr-11`}
                  value={newPassword}
                  onChange={(e) => { setNewPassword(e.target.value); setPasswordSuccess(''); }}
                  placeholder="Minimal 12 karakter"
                />
                <button
                  type="button"
                  onClick={() => setShowNew((v) => !v)}
                  aria-label={showNew ? 'Sembunyikan password baru' : 'Tampilkan password baru'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-500 hover:bg-brand-50 hover:text-brand-800"
                >
                  {showNew ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              <span className="mt-1 block text-[11px] text-slate-600">
                Minimal 12 karakter (kombinasi huruf besar, kecil, angka, atau simbol disarankan).
              </span>
            </Field>

            <Field label="Ulangi Password Baru" required>
              <input
                required
                minLength={12}
                maxLength={72}
                type={showNew ? 'text' : 'password'}
                autoComplete="new-password"
                className={inputClass}
                value={confirmPassword}
                onChange={(e) => { setConfirmPassword(e.target.value); setPasswordSuccess(''); }}
                placeholder="Ketik ulang password baru"
              />
            </Field>

            <div className="pt-1">
              <Button type="submit" className="w-full sm:w-auto" loading={passwordSaving}>
                <KeyRound size={16} /> Perbarui Password
              </Button>
            </div>
          </form>
        </Panel>
      </div>
    </div>
  );
}
