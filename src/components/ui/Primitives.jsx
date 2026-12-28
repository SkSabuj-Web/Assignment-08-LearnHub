"use client";

import { createContext, useCallback, useContext, useState } from "react";
import { AlertCircle, CheckCircle2, ChevronLeft, ChevronRight, Info, Star, X } from "lucide-react";

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const push = useCallback((message, type = "success") => {
    const id = Math.random().toString(36).slice(2);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 4200);
  }, []);
  const dismiss = (id) => setToasts((prev) => prev.filter((t) => t.id !== id));

  return (
    <ToastContext.Provider value={{ toast: push }}>
      {children}
      <div className="pointer-events-none fixed right-4 bottom-4 z-[100] flex w-full max-w-sm flex-col gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto flex items-start gap-3 rounded-xl border px-4 py-3 text-sm shadow-lg animate-fade-in-up ${
              t.type === "error"
                ? "border-rose-200 bg-rose-50 text-rose-900"
                : t.type === "info"
                ? "border-sky-200 bg-sky-50 text-sky-900"
                : "border-emerald-200 bg-emerald-50 text-emerald-900"
            }`}
          >
            {t.type === "error" ? <AlertCircle size={18} className="mt-0.5 shrink-0" /> : t.type === "info" ? <Info size={18} className="mt-0.5 shrink-0" /> : <CheckCircle2 size={18} className="mt-0.5 shrink-0" />}
            <span className="flex-1">{t.message}</span>
            <button onClick={() => dismiss(t.id)} aria-label="Dismiss" className="opacity-60 hover:opacity-100">
              <X size={16} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  return ctx?.toast || (() => {});
}

export function Button({ variant = "primary", className = "", children, ...props }) {
  const styles = { primary: "btn-primary", secondary: "btn-secondary", danger: "btn-danger" };
  return (
    <button className={`${styles[variant] || styles.primary} ${className}`} {...props}>
      {children}
    </button>
  );
}

export function Card({ className = "", children }) {
  return <div className={`card-surface ${className}`}>{children}</div>;
}

export function Input({ label, error, className = "", ...props }) {
  return (
    <div>
      {label && <label className="field-label">{label}</label>}
      <input className={`field-input ${error ? "border-rose-400" : ""} ${className}`} {...props} />
      {error && <p className="mt-1 text-xs text-rose-600">{error}</p>}
    </div>
  );
}

export function Textarea({ label, error, className = "", ...props }) {
  return (
    <div>
      {label && <label className="field-label">{label}</label>}
      <textarea className={`field-input min-h-28 ${error ? "border-rose-400" : ""} ${className}`} {...props} />
      {error && <p className="mt-1 text-xs text-rose-600">{error}</p>}
    </div>
  );
}

export function Select({ label, error, className = "", children, ...props }) {
  return (
    <div>
      {label && <label className="field-label">{label}</label>}
      <select className={`field-input ${error ? "border-rose-400" : ""} ${className}`} {...props}>
        {children}
      </select>
      {error && <p className="mt-1 text-xs text-rose-600">{error}</p>}
    </div>
  );
}

const STATUS_STYLES = {
  approved: "bg-emerald-100 text-emerald-800",
  paid: "bg-emerald-100 text-emerald-800",
  delivered: "bg-emerald-100 text-emerald-800",
  confirmed: "bg-teal-100 text-teal-800",
  shipped: "bg-sky-100 text-sky-800",
  pending: "bg-amber-100 text-amber-800",
  unpaid: "bg-amber-100 text-amber-800",
  rejected: "bg-rose-100 text-rose-800",
  failed: "bg-rose-100 text-rose-800",
  cancelled: "bg-slate-200 text-slate-700",
  sold: "bg-violet-100 text-violet-800",
  refunded: "bg-purple-100 text-purple-800",
  removed: "bg-slate-200 text-slate-700",
  none: "bg-slate-100 text-slate-600",
};

export function StatusBadge({ status }) {
  const value = String(status || "unknown").toLowerCase();
  return (
    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${STATUS_STYLES[value] || "bg-slate-100 text-slate-700"}`}>
      {value.replace("-", " ")}
    </span>
  );
}

export function Badge({ children, className = "" }) {
  return <span className={`inline-flex rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-800 ${className}`}>{children}</span>;
}

export function Skeleton({ className = "" }) {
  return <div className={`animate-pulse rounded-lg bg-slate-200/80 ${className}`} />;
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white/70 px-6 py-12 text-center">
      {Icon && <div className="mb-3 rounded-full bg-brand-50 p-3 text-brand-700"><Icon size={24} /></div>}
      <h3 className="text-base font-semibold text-slate-900">{title}</h3>
      {description && <p className="mt-1 max-w-sm text-sm text-slate-500">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function RatingStars({ rating, size = 15 }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} size={size} className={n <= Number(rating) ? "fill-amber-400 text-amber-400" : "text-slate-300"} />
      ))}
    </span>
  );
}

export function Pagination({ pagination, onPage }) {
  if (!pagination || pagination.totalPages <= 1) return null;
  const { page, totalPages } = pagination;
  return (
    <div className="mt-8 flex items-center justify-center gap-3">
      <button className="btn-secondary px-3 py-2" disabled={page <= 1} onClick={() => onPage(page - 1)}>
        <ChevronLeft size={16} /> Prev
      </button>
      <span className="text-sm text-slate-600">Page {page} of {totalPages}</span>
      <button className="btn-secondary px-3 py-2" disabled={page >= totalPages} onClick={() => onPage(page + 1)}>
        Next <ChevronRight size={16} />
      </button>
    </div>
  );
}

export function ConfirmDialog({ open, title, message, confirmLabel = "Confirm", onConfirm, onClose, busy = false }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-950/50 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
        <h3 className="text-lg font-bold text-slate-900">{title}</h3>
        <p className="mt-2 text-sm text-slate-600">{message}</p>
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button variant="danger" disabled={busy} onClick={onConfirm}>{busy ? "Working..." : confirmLabel}</Button>
        </div>
      </div>
    </div>
  );
}
