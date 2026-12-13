import { Loader2, AlertCircle, CheckCircle2, Info } from 'lucide-react';

export function PageTitle({ title, description, action }) {
  return <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
    <div>
      <h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
      {description && <p className="mt-1 text-sm text-slate-600">{description}</p>}
    </div>
    {action}
  </div>;
}

export function Panel({ title, subtitle, action, children, className = '' }) {
  return <section className={`glass-surface rounded-2xl p-4 md:p-5 ${className}`}>
    {(title || subtitle || action) && <div className="mb-4 flex items-start justify-between gap-3">
      <div>
        {title && <h2 className="font-semibold text-slate-900">{title}</h2>}
        {subtitle && <p className="mt-1 text-xs text-slate-600">{subtitle}</p>}
      </div>
      {action}
    </div>}
    {children}
  </section>;
}

const buttonStyles = {
  primary: 'bg-blue-800 text-white hover:bg-blue-900',
  secondary: 'border border-slate-300 bg-white text-slate-800 hover:bg-slate-50',
  soft: 'border border-blue-200 bg-blue-50 text-blue-900 hover:bg-blue-100',
  danger: 'border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100',
};

export function Button({ children, variant = 'primary', loading = false, disabled = false, className = '', ...props }) {
  return <button
    disabled={disabled || loading}
    className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${buttonStyles[variant]} ${className}`}
    {...props}
  >
    {loading && <Loader2 size={16} className="animate-spin" />}{children}
  </button>;
}

export function Notice({ type = 'info', children }) {
  const cfg = {
    info: [Info, 'bg-blue-50 text-blue-900 border-blue-200'],
    error: [AlertCircle, 'bg-rose-50 text-rose-800 border-rose-200'],
    success: [CheckCircle2, 'bg-emerald-50 text-emerald-900 border-emerald-200'],
  };
  const [I, c] = cfg[type];
  return <div className={`flex items-start gap-2 rounded-xl border p-3 text-sm ${c}`}><I size={17} className="mt-0.5 shrink-0" />{children}</div>;
}

export function Field({ label, children, required }) {
  return <label className="block">
    <span className="mb-1.5 block text-xs font-semibold text-slate-700">{label}{required && <span className="text-rose-600"> *</span>}</span>
    {children}
  </label>;
}

export const inputClass = 'min-h-11 w-full rounded-xl border border-slate-400 bg-white px-3 text-sm text-slate-900 outline-none transition-colors placeholder:text-slate-600 focus:border-blue-800 focus:ring-2 focus:ring-blue-200';

export function Empty({ text = 'Belum ada data untuk ditampilkan.' }) {
  return <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-10 text-center text-sm text-slate-600">{text}</div>;
}

export function Skeleton({ className = '' }) {
  return <div className={`skeleton ${className}`} aria-hidden="true" />;
}

export function PageSkeleton() {
  return <div role="status" aria-label="Memuat halaman" className="space-y-4">
    <Skeleton className="h-8 w-56" />
    <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-24" />)}</div>
    <Skeleton className="h-64" />
  </div>;
}
