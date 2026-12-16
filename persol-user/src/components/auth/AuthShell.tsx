import type { ReactNode } from 'react';

/** ログイン・新規登録の共通の枠（ブランド名＋ガラスのパネル） */
export function AuthShell({ title, children, footer }: { title: string; children: ReactNode; footer?: ReactNode }) {
  return (
    <div className="fixed inset-0 overflow-y-auto" style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}>
      <div className="mx-auto flex min-h-full w-full max-w-[420px] flex-col justify-center gap-6 px-6 py-10">
        <div className="text-center">
          <div className="text-[36px] font-bold leading-none tracking-tight text-m3-onSurface">Persol</div>
          <div className="mt-2 text-[13px] text-m3-onSurfaceVariant">{title}</div>
        </div>
        <div className="rounded-[32px] border border-m3-outlineVariant/60 bg-m3-surfaceContainerLowest p-6 shadow-sm">
          {children}
        </div>
        {footer}
      </div>
    </div>
  );
}

interface FieldProps {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: 'text' | 'password';
  placeholder?: string;
  autoComplete?: string;
  required?: boolean;
  minLength?: number;
}

export function Field({ label, value, onChange, type = 'text', placeholder, autoComplete, required, minLength }: FieldProps) {
  return (
    <label className="block space-y-1.5">
      <span className="text-[12px] font-semibold text-m3-onSurfaceVariant">{label}</span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        type={type}
        placeholder={placeholder}
        autoComplete={autoComplete}
        required={required}
        minLength={minLength}
        className="w-full rounded-2xl border border-m3-outlineVariant/70 bg-m3-surfaceContainerLow px-4 py-3 text-[15px] text-m3-onSurface outline-none focus:border-m3-primary"
      />
    </label>
  );
}
