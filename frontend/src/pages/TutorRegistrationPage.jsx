import { useState } from 'react';
import { GraduationCap, Eye, EyeOff, KeyRound, LockKeyhole, Mail, ArrowLeft } from 'lucide-react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import axiosClient from '../api/axiosClient';
import { Button, Field, inputClass, Notice } from '../components/ui';

export default function TutorRegistrationPage() {
  const { user, loading, registerTutor } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState('invite');
  const [inviteCode, setInviteCode] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (loading) return <div className="grid min-h-screen place-items-center text-sm text-slate-600">Memeriksa sesi...</div>;
  if (user) return <Navigate to={user.role === 'TUTOR' ? '/tutor/jadwal' : '/'} replace />;

  async function validateInvite(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await axiosClient.post('/auth/invite/validate', { invite_code: inviteCode.trim() });
      setStep('account');
    } catch (requestError) {
      setError(requestError.response?.data?.message || requestError.message || 'Kode undangan tidak valid atau sudah kedaluwarsa.');
    } finally {
      setSubmitting(false);
    }
  }

  async function createAccount(event) {
    event.preventDefault();
    setError('');
    if (password !== confirmPassword) {
      setError('Konfirmasi password tidak sama.');
      return;
    }

    setSubmitting(true);
    try {
      await registerTutor(inviteCode, name, email, password);
      navigate('/login', { replace: true, state: { registrationSuccess: true } });
    } catch (requestError) {
      setError(requestError.response?.data?.message || requestError.message || 'Pendaftaran gagal. Silakan coba lagi.');
    } finally {
      setSubmitting(false);
    }
  }

  return <main className="grid min-h-screen place-items-center px-4 py-8">
    <section className="glass-surface w-full max-w-md rounded-2xl p-6 sm:p-8">
      <div className="mb-6 text-center">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-xl bg-brand-700 text-white"><GraduationCap size={28} /></div>
        <p className="mt-5 text-xs font-semibold uppercase tracking-[0.18em] text-brand-700">Guru Privat</p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">{step === 'invite' ? 'Masukkan kode undangan' : 'Buat akun tutor'}</h1>
        <p className="mt-2 text-sm text-slate-600">{step === 'invite' ? 'Kode diberikan admin dan berlaku terbatas.' : 'Masukkan nama email dan password untuk akun Anda.'}</p>
      </div>

      {error && <div className="mb-4"><Notice type="error">{error}</Notice></div>}
      {step === 'invite' ? (
        <form className="space-y-4" onSubmit={validateInvite}>
          <Field label="Kode undangan" required>
            <span className="relative block">
              <KeyRound size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input className={`${inputClass} pl-10 uppercase`} value={inviteCode} onChange={(event) => setInviteCode(event.target.value.toUpperCase())} autoComplete="one-time-code" maxLength={12} required />
            </span>
          </Field>
          <Button type="submit" className="w-full" loading={submitting}>Lanjutkan</Button>
        </form>
      ) : (
        <form className="space-y-4" onSubmit={createAccount}>
          <Field label="Nama" required>
            <input className={inputClass} type="text" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} maxLength={120} required />
          </Field>
          <Field label="Email" required>
            <span className="relative block">
              <Mail size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input className={`${inputClass} pl-10`} type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} maxLength={255} placeholder="nama@email.com" required />
            </span>
          </Field>
          <Field label="Password (minimal 12 karakter)" required>
            <span className="relative block">
              <LockKeyhole size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input className={`${inputClass} pl-10 pr-12`} type={showPassword ? 'text' : 'password'} autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} minLength={12} maxLength={72} required />
              <button type="button" onClick={() => setShowPassword((visible) => !visible)} className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-slate-500 hover:text-brand-700" aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}>
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </span>
          </Field>
          <Field label="Ulangi password" required>
            <input className={inputClass} type={showPassword ? 'text' : 'password'} autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} minLength={12} maxLength={72} required />
          </Field>
          <div className="flex gap-2">
            <button type="button" onClick={() => { setStep('invite'); setError(''); }} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-300 px-4 text-sm font-semibold text-slate-700"><ArrowLeft size={16} /> Kembali</button>
            <Button type="submit" className="flex-1" loading={submitting}>Buat akun</Button>
          </div>
        </form>
      )}

      <p className="mt-5 text-center text-sm text-slate-600">Sudah punya akun? <Link to="/login" className="font-semibold text-brand-700 hover:underline">Masuk</Link></p>
    </section>
  </main>;
}
