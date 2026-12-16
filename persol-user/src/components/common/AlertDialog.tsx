import type { ReactNode } from 'react';
import { Modal } from './Modal';

interface AlertDialogProps {
  open: boolean;
  icon: string;
  title: string;
  confirmLabel: string;
  onConfirm: () => void;
  children: ReactNode;
}

export function AlertDialog({ open, icon, title, confirmLabel, onConfirm, children }: AlertDialogProps) {
  return (
    <Modal open={open} onClose={onConfirm}>
      <div className="rounded-[28px] bg-m3-surfaceContainerHigh p-6 space-y-4 shadow-xl">
        <div className="w-12 h-12 rounded-full bg-m3-errorContainer text-m3-onErrorContainer flex items-center justify-center text-xl mx-auto">
          <i className={icon} />
        </div>
        <h2 className="text-center text-[20px] font-bold text-m3-onSurface">{title}</h2>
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
    </Modal>
  );
}
