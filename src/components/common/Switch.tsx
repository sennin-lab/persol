interface SwitchProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
}

export function Switch({ checked, onChange, label }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative shrink-0 w-[52px] h-[32px] rounded-full border-2 transition-colors duration-200 ${
        checked ? 'bg-m3-primary border-m3-primary' : 'bg-m3-surfaceContainerHighest border-m3-outline'
      }`}
    >
      <span
        className={`absolute top-[4px] left-[4px] w-5 h-5 rounded-full transition-transform duration-200 ${
          checked ? 'translate-x-5 bg-m3-onPrimary' : 'bg-m3-outline'
        }`}
      />
    </button>
  );
}
