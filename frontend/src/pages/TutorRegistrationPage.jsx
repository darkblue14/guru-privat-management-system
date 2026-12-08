import { useState } from 'react';
import { GraduationCap, Eye, EyeOff, KeyRound, LockKeyhole, Mail } from 'lucide-react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { Button, Field, inputClass, Notice } from '../components/ui';

export default function TutorRegistrationPage() {
  const { user, loading, registerTutor } = useAuth();
  const navigate = useNavigate();
  const [inviteCode, setInviteCode] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (loading) return <div className="grid min-h-screen place-items-center text-sm text-slate-500">Memeriksa sesi...</div>;
  if (user) return <Navigate to={user.role === 'TUTOR' ? '/tutor/jadwal' : '/'} replace />;

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    if (password !== confirmPassword) {
      setError('Konfirmasi password tidak sama.');
      return;
    }

    setSubmitting(true);
    try {
      await registerTutor(inviteCode, email, password);
      navigate('/login', { replace: true, state: { registrationSuccess: true } });
    } catch (requestError) {
      setError(requestError.message || 'Pendaftaran gagal. Periksa kode undangan dan coba lagi.');
    } finally {
      setSubmitting(false);
    }
  }

  return <main className="grid min-h-screen place-items-center px-4 py-8">
    <section className="glass-surface w-full max-w-md rounded-3xl p-6 shadow-xl shadow-blue-900/10 sm:p-8">
      <div className="mb-6 text-center">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white shadow-lg"><GraduationCap size={28} /></div>
        <p className="mt-5 text-xs font-semibold uppercase tracking-[0.18em] text-blue-700">Guru Privat</p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">Daftar akun tutor</h1>
        <p className="mt-2 text-sm text-slate-500">Gunakan kode undangan sekali pakai dari admin.</p>
      </div>

      <form className="space-y-4" onSubmit={handleSubmit}>
        {error && <Notice type="error">{error}</Notice>}
        <Field label="Kode undangan" required>
          <span className="relative block">
            <KeyRound size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input className={`${inputClass} pl-10`} value={inviteCode} onChange={(event) => setInviteCode(event.target.value)} autoComplete="one-time-code" maxLength={128} required />
          </span>
        </Field>
        <Field label="Email" required>
          <span className="relative block">
            <Mail size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input className={`${inputClass} pl-10`} type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} maxLength={255} placeholder="nama@email.com" required />
          </span>
        </Field>
        <Field label="Password (minimal 12 karakter)" required>
          <span className="relative block">
            <LockKeyhole size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input className={`${inputClass} pl-10 pr-12`} type={showPassword ? 'text' : 'password'} autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} minLength={12} maxLength={72} required />
            <button type="button" onClick={() => setShowPassword((visible) => !visible)} className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-blue-700" aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}>
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </span>
        </Field>
        <Field label="Ulangi password" required>
          <input className={inputClass} type={showPassword ? 'text' : 'password'} autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} minLength={12} maxLength={72} required />
        </Field>
        <Button type="submit" className="w-full" loading={submitting}>Buat akun</Button>
      </form>

      <p className="mt-5 text-center text-sm text-slate-500">Sudah punya akun? <Link to="/login" className="font-semibold text-blue-700 hover:underline">Masuk</Link></p>
    </section>
  </main>;
}
