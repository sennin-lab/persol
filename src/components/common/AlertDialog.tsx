import { useEffect, type ReactNode } from 'react';

interface AlertDialogProps {
  open: boolean;
  icon: string;
  title: string;
  confirmLabel: string;
  onConfirm: () => void;
  children: ReactNode;
}

export function AlertDialog({ open, icon, title, confirmLabel, onConfirm, children }: AlertDialogProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onConfirm();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onConfirm]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-6" role="alertdialog" aria-modal="true" aria-labelledby="alert-dialog-title">
      <div className="absolute inset-0 bg-black/40 m3-scrim-enter" onClick={onConfirm} />
      <div className="relative w-full max-w-[340px] rounded-[28px] bg-m3-surfaceContainerHigh p-6 space-y-4 shadow-xl m3-dialog-enter">
        <div className="w-12 h-12 rounded-full bg-m3-errorContainer text-m3-onErrorContainer flex items-center justify-center text-xl mx-auto">
          <i className={icon} />
        </div>
        <h2 id="alert-dialog-title" className="text-center text-[20px] font-bold text-m3-onSurface">
          {title}
        </h2>
        <div className="text-center text-[14px] leading-relaxed text-m3-onSurfaceVariant">{children}</div>
        <div className="flex justify-end pt-1">
          <button
            type="button"
            onClick={onConfirm}
            className="m3-ripple-host px-6 py-2.5 rounded-full bg-m3-primary text-m3-onPrimary text-[14px] font-semibold"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
