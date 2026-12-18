import { CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../../app/store';
import { dismissToast, type Toast } from '../../store/slices/uiSlice';
import { cn } from '../../utils/cn';

const icons = { success: CheckCircle2, error: XCircle, info: Info };
const tones = { success: 'text-emerald-600', error: 'text-red-600', info: 'text-brand-700' };

function ToastItem({ toast }: { toast: Toast }) {
  const dispatch = useAppDispatch();
  const Icon = icons[toast.kind];
  useEffect(() => {
    const timer = setTimeout(() => dispatch(dismissToast(toast.id)), 4000);
    return () => clearTimeout(timer);
  }, [dispatch, toast.id]);
  return (
    <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-lg">
      <Icon className={cn('mt-0.5 size-5 shrink-0', tones[toast.kind])} aria-hidden="true" />
      <p className="flex-1 text-sm text-slate-800">{toast.message}</p>
      <button type="button" aria-label="Dismiss" onClick={() => dispatch(dismissToast(toast.id))} className="text-slate-400 hover:text-slate-600">
        <X className="size-4" aria-hidden="true" />
      </button>
    </div>
  );
}

export function Toaster() {
  const toasts = useAppSelector((s) => s.ui.toasts);
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex flex-col items-center gap-2 px-4 sm:items-end sm:pr-6">
      {toasts.map((t) => (
        <div key={t.id} className="pointer-events-auto w-full max-w-sm">
          <ToastItem toast={t} />
        </div>
      ))}
    </div>
  );
}
