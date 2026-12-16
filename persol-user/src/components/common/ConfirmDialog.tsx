import type { ReactNode } from 'react';
import { Modal } from './Modal';

interface ConfirmDialogProps {
  open: boolean;
  icon: string;
  title: string;
  children: ReactNode;
  confirmLabel: string;
  cancelLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  icon,
  title,
  children,
  confirmLabel,
  cancelLabel = 'キャンセル',
  danger = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <Modal open={open} onClose={onCancel}>
      <div className="rounded-[28px] bg-m3-surfaceContainerHigh p-6 space-y-4 shadow-xl">
        <div
          className={`w-12 h-12 rounded-full flex items-center justify-center text-xl mx-auto ${
            danger ? 'bg-m3-errorContainer text-m3-onErrorContainer' : 'bg-m3-primaryContainer text-m3-onPrimaryContainer'
          }`}
        >
          <i className={icon} />
        </div>
        <h2 className="text-center text-[20px] font-bold text-m3-onSurface">{title}</h2>
        <div className="text-center text-[14px] leading-relaxed text-m3-onSurfaceVariant">{children}</div>
        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <button
            type="button"
            onClick={onCancel}
            className="m3-ripple-host py-3 rounded-full border border-m3-outline bg-white text-m3-primary text-[14px] font-semibold hover:bg-m3-surfaceContainer"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`m3-ripple-host py-3 rounded-full text-[14px] font-semibold hover:brightness-105 ${
              danger ? 'bg-m3-error text-m3-onError' : 'bg-m3-primary text-m3-onPrimary'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  );
}
