import { useState } from 'react';
import { Link, useLocation, useNavigate, Navigate } from 'react-router-dom';
import { Eye, EyeOff, GraduationCap, LockKeyhole, Mail } from 'lucide-react';
import { Button, Notice, inputClass } from '../components/ui';
import { useAuth } from '../auth/AuthContext';

export default function LoginPage() {
  const { user, loading, login } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (loading) return <div className="grid min-h-screen place-items-center text-sm text-slate-500">Memeriksa sesi...</div>;
  if (user) return <Navigate to={user.role === 'TUTOR' ? '/tutor/jadwal' : '/'} replace />;

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const loggedInUser = await login(email, password);
      const destination = loggedInUser.role === 'TUTOR' ? '/tutor/jadwal' : '/';
      navigate(destination, { replace: true });
    } catch (requestError) {
      setError(requestError.message || 'Login gagal. Periksa koneksi server lalu coba lagi.');
    } finally {
      setSubmitting(false);
    }
  }

  return <main className="grid min-h-screen place-items-center px-4 py-10">
    <section className="glass-surface w-full max-w-md rounded-3xl p-6 shadow-xl shadow-blue-900/10 sm:p-8">
      <div className="mb-7 text-center">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white shadow-lg shadow-blue-900/20">
          <GraduationCap size={28} />
        </div>
        <p className="mt-5 text-xs font-semibold uppercase tracking-[0.18em] text-blue-700">Guru Privat</p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">Masuk ke akun</h1>
        <p className="mt-2 text-sm text-slate-500">Masuk dengan akun admin atau tutor Anda.</p>
      </div>

      <form className="space-y-4" onSubmit={handleSubmit}>
        {location.state?.registrationSuccess && <Notice type="success">Akun tutor berhasil dibuat. Silakan masuk dengan email dan password Anda.</Notice>}
        {error && <Notice type="error">{error}</Notice>}
        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold text-slate-600">Email</span>
          <span className="relative block">
            <Mail size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              className={`${inputClass} pl-10`}
              type="email"
              name="email"
              autoComplete="username"
              placeholder="nama@email.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              maxLength={255}
              required
            />
          </span>
        </label>

        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold text-slate-600">Password</span>
          <span className="relative block">
            <LockKeyhole size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              className={`${inputClass} pl-10 pr-12`}
              type={showPassword ? 'text' : 'password'}
              name="password"
              autoComplete="current-password"
              placeholder="Masukkan password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((visible) => !visible)}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-blue-700"
              aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
              aria-pressed={showPassword}
            >
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </span>
        </label>

        <Button type="submit" className="w-full" loading={submitting}>
          Masuk
        </Button>
      </form>

      <p className="mt-6 text-center text-xs text-slate-500">
        Tutor baru? <Link className="font-semibold text-blue-700 hover:underline" to="/register/tutor">Daftar dengan kode undangan</Link>
      </p>
      <p className="mt-3 text-center text-xs text-slate-400">Akses hanya untuk pengguna yang telah mendapat izin.</p>
    </section>
  </main>;
}
