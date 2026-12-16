import { useEffect, useState } from 'react';
import { subscribeSnackbar, type SnackbarItem, type SnackbarVariant } from '../../lib/snackbar';

const VARIANT_CLASS: Record<SnackbarVariant, string> = {
  default: 'bg-[#303030] text-[#F2F2F2]',
  ok: 'bg-[#146C2E] text-white',
  err: 'bg-[#B3261E] text-white',
};

const SHOW_MS = 2400;

export function Snackbar() {
  const [items, setItems] = useState<SnackbarItem[]>([]);

  useEffect(
    () =>
      subscribeSnackbar((item) => {
        setItems((prev) => [...prev, item]);
        window.setTimeout(() => {
          setItems((prev) => prev.filter((i) => i.id !== item.id));
        }, SHOW_MS);
      }),
    [],
  );

  return (
    <div id="snackbar-container">
      {items.map((item) => (
        <div key={item.id} className={`snackbar-item ${VARIANT_CLASS[item.variant]}`}>
          {item.message}
        </div>
      ))}
    </div>
  );
}
