import { Children, isValidElement, useEffect, useRef, useState } from 'react';
import { Loader2, AlertCircle, CheckCircle2, Info, Check, ChevronDown, X } from 'lucide-react';

// Skala sudut seragam (Design System):
// - Kartu / Panel / Sidebar / Sheet / Modal : rounded-2xl (16px)
// - Tombol / Input / Select / Nav / Notice  : rounded-xl  (12px)
// - Item opsi dalam dropdown                : rounded-lg  (8px)
// - Badge kecil, avatar, switch Segmented   : rounded-full

export function PageTitle({ title, description, action }) {
  return <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
    <div className="min-w-0">
      <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 md:text-3xl">{title}</h1>
      {description && <p className="mt-1 text-sm text-slate-600">{description}</p>}
    </div>
    {action && <div className="w-full shrink-0 sm:w-auto">{action}</div>}
  </div>;
}

export function Panel({ title, subtitle, action, children, className = '' }) {
  return <section className={`glass-surface min-w-0 w-full rounded-2xl p-4 md:p-5 ${className}`}>
    {(title || subtitle || action) && <div className="mb-4 flex items-start justify-between gap-3">
      <div className="min-w-0">
        {title && <h2 className="font-semibold text-slate-900">{title}</h2>}
        {subtitle && <p className="mt-1 text-xs text-slate-600">{subtitle}</p>}
      </div>
      {action}
    </div>}
    {children}
  </section>;
}

const buttonStyles = {
  primary: 'bg-brand-700 text-white hover:bg-brand-800',
  secondary: 'border border-brand-700 bg-white text-brand-800 hover:bg-brand-50',
  soft: 'bg-brand-100 text-brand-900 hover:bg-brand-200',
  danger: 'border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100',
};

export function Button({ children, variant = 'primary', loading = false, disabled = false, className = '', ...props }) {
  return <button
    disabled={disabled || loading}
    className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${buttonStyles[variant]} ${className}`}
    {...props}
  >
    {loading && <Loader2 size={16} className="animate-spin" />}{children}
  </button>;
}

export function Notice({ type = 'info', children }) {
  const cfg = {
    info: [Info, 'bg-brand-50 text-brand-900 border-brand-200'],
    error: [AlertCircle, 'bg-rose-50 text-rose-800 border-rose-200'],
    success: [CheckCircle2, 'bg-emerald-50 text-emerald-900 border-emerald-200'],
  };
  const [I, c] = cfg[type];
  return <div className={`flex min-w-0 items-start gap-2 rounded-xl border p-3 text-sm ${c}`}><I size={17} className="mt-0.5 shrink-0" /><div className="min-w-0 flex-1 break-words">{children}</div></div>;
}

export const locationOptions = [
  { value: 'Tempat', label: 'Di Tempat Les' },
  { value: 'Rumah', label: 'Di Tempat Pelajar' },
];
export const lokasiLabel = (value) => locationOptions.find((item) => item.value === value)?.label || value;

// Saklar pilihan (segmented switch) berbentuk pil — aman di layar mobile sempit (320px+)
export function Segmented({ options, value, onChange, labelledBy, ariaLabel, className = '' }) {
  return <div role="group" aria-labelledby={labelledBy} aria-label={ariaLabel} className={`grid w-full min-w-0 auto-cols-fr grid-flow-col gap-1 rounded-full bg-brand-300 p-1.5 ${className}`}>
    {options.map((option) => {
      const item = typeof option === 'string' ? { value: option, label: option } : option;
      const active = item.value === value;
      return <button
        key={item.value}
        type="button"
        aria-pressed={active}
        onClick={() => onChange(item.value)}
        className={`min-h-11 min-w-0 rounded-full px-2.5 py-2 text-center text-xs font-semibold leading-tight transition-colors sm:px-3 sm:text-sm ${active ? 'bg-brand-50 text-slate-900 shadow-sm' : 'text-brand-950 hover:bg-brand-200'}`}
      >
        <span className="block truncate">{item.label}</span>
      </button>;
    })}
  </div>;
}

// Dropdown kustom (pengganti <select>): API sama, children berupa <option>.
// Hover & klik berwarna, panah tidak mepet kanan dan berputar saat terbuka.
export function Select({ value, onChange, children, className = '', required = false, disabled = false, id, ...rest }) {
  const [open, setOpen] = useState(false);
  const [cursor, setCursor] = useState(-1);
  const box = useRef(null);
  const options = Children.toArray(children).filter(isValidElement).map((el) => ({
    value: String(el.props.value ?? (typeof el.props.children === 'string' ? el.props.children : Children.toArray(el.props.children).join(''))),
    label: el.props.children,
    disabled: el.props.disabled,
  }));
  const current = String(value ?? '');
  const selected = options.find((o) => o.value === current);
  const wrapperClass = (className.match(/(?:^|\s)(flex-1|max-w-\S+|w-\S+)/g) || []).join(' ');
  const customPadLeft = className.split(/\s+/).find((token) => /^pl-\d+$/.test(token));
  const padLeftClass = customPadLeft || 'pl-3.5';

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => { if (box.current && !box.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('touchstart', onDown);
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('touchstart', onDown); };
  }, [open]);

  const pick = (o) => {
    if (o.disabled) return;
    onChange?.({ target: { value: o.value } });
    setOpen(false);
  };

  const onKeyDown = (e) => {
    if (disabled) return;
    if (e.key === 'Escape') { setOpen(false); return; }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) { setOpen(true); setCursor(options.findIndex((o) => o.value === current)); return; }
      const step = e.key === 'ArrowDown' ? 1 : -1;
      setCursor((c) => (c + step + options.length) % options.length);
    } else if ((e.key === 'Enter' || e.key === ' ') && open && cursor >= 0) {
      e.preventDefault();
      pick(options[cursor]);
    }
  };

  return (
    <div ref={box} className={`relative w-full min-w-0 ${wrapperClass}`}>
      <button
        type="button"
        id={id}
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => { setOpen((v) => !v); setCursor(options.findIndex((o) => o.value === current)); }}
        onKeyDown={onKeyDown}
        className={`flex min-h-11 w-full min-w-0 items-center justify-between gap-2.5 rounded-xl border bg-white ${padLeftClass} pr-4 text-left text-sm transition-colors disabled:cursor-not-allowed disabled:bg-slate-100 ${open ? 'border-brand-600 bg-brand-50 ring-2 ring-brand-200' : 'border-slate-400 hover:bg-brand-50 active:bg-brand-100'} ${selected && selected.value !== '' ? 'text-slate-900' : 'text-slate-600'}`}
        {...rest}
      >
        <span className="min-w-0 flex-1 truncate">{selected ? selected.label : '\u00a0'}</span>
        <ChevronDown size={18} className={`shrink-0 text-brand-700 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {required && <input tabIndex={-1} aria-hidden="true" required value={current} onChange={() => {}} className="pointer-events-none absolute inset-x-0 bottom-0 h-px opacity-0" style={{ border: 0 }} />}
      {open && (
        <div role="listbox" className="absolute left-0 right-0 top-full z-30 mt-1.5 max-h-64 overflow-y-auto rounded-xl border border-slate-100 bg-white p-1.5 shadow-[0_12px_32px_rgba(16,35,26,0.16)]">
          {options.map((o, index) => {
            const active = o.value === current;
            return (
              <button
                key={o.value + index}
                type="button"
                role="option"
                aria-selected={active}
                disabled={o.disabled}
                onClick={() => pick(o)}
                onMouseEnter={() => setCursor(index)}
                className={`flex min-h-11 w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors active:bg-brand-200 disabled:opacity-40 ${active ? 'bg-brand-100 font-semibold text-brand-900' : cursor === index ? 'bg-brand-50 text-slate-900' : 'text-slate-700 hover:bg-brand-50'}`}
              >
                <span className="min-w-0 break-words">{o.label}</span>
                {active && <Check size={16} className="shrink-0 text-brand-700" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

// Otomatis pakai <div> bila membungkus Select/Segmented agar klik pada mobile tidak bentrok dengan <label>.
export function Field({ label, children, required, group = false }) {
  const firstChild = Children.toArray(children).find(isValidElement);
  const isCustomControl = firstChild && (firstChild.type === Select || firstChild.type === Segmented);
  const Tag = group || isCustomControl ? 'div' : 'label';
  return <Tag className="block min-w-0 w-full">
    <span className="mb-1.5 block text-xs font-semibold text-slate-700">{label}{required && <span className="text-rose-600"> *</span>}</span>
    {children}
  </Tag>;
}

export const inputClass = 'min-h-11 w-full min-w-0 rounded-xl border border-slate-400 bg-white px-3 text-sm text-slate-900 outline-none transition-colors placeholder:text-slate-600 focus:border-brand-600 focus:ring-2 focus:ring-brand-200';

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

// Overlay responsif: bottom sheet (naik dari bawah) di HP, dialog di tengah pada layar >= md.
export function Sheet({ open, onClose, title, subtitle, children, footer }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') onClose?.(); };
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', onKey); };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/45 md:items-center md:p-6" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[92dvh] w-full flex-col rounded-t-2xl bg-white shadow-2xl md:max-h-[85vh] md:max-w-xl md:rounded-2xl"
      >
        <div className="mx-auto mt-2.5 h-1.5 w-10 shrink-0 rounded-full bg-slate-300 md:hidden" />
        <div className="flex items-start justify-between gap-3 px-5 pb-3 pt-3 md:pt-5">
          <div className="min-w-0">
            <h2 className="text-lg font-extrabold text-slate-900">{title}</h2>
            {subtitle && <p className="mt-0.5 text-xs text-slate-600">{subtitle}</p>}
          </div>
          <button type="button" onClick={onClose} aria-label="Tutup" className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-canvas text-slate-700 hover:bg-brand-100"><X size={18} /></button>
        </div>
        {children}
        {footer && <div className="rounded-b-2xl border-t border-slate-100 bg-white p-4 pb-[max(1rem,env(safe-area-inset-bottom))] md:px-5">{footer}</div>}
      </div>
    </div>
  );
}
