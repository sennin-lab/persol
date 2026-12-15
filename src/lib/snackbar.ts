export type SnackbarVariant = 'default' | 'ok' | 'err';

export interface SnackbarItem {
  id: number;
  message: string;
  variant: SnackbarVariant;
}

type Listener = (item: SnackbarItem) => void;

const listeners = new Set<Listener>();
let seq = 0;

/** どこからでも通知を出せる（Snackbar コンポーネントが購読する） */
export function notify(message: string, variant: SnackbarVariant = 'default'): void {
  const item: SnackbarItem = { id: ++seq, message, variant };
  listeners.forEach((listener) => listener(item));
}

export function subscribeSnackbar(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
