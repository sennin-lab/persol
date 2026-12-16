type TiltListener = (x: number, y: number) => void;

interface OrientationPermission {
  requestPermission: () => Promise<'granted' | 'denied'>;
}

const listeners = new Set<TiltListener>();
let active = false;

const clamp = (v: number) => Math.max(-24, Math.min(24, v));

function onOrientation(e: DeviceOrientationEvent): void {
  if (e.beta === null || e.gamma === null) return;
  const x = -clamp((e.beta - 42) * 0.65);
  const y = clamp(e.gamma * 0.65);
  listeners.forEach((listener) => listener(x, y));
}

/** iOS など、ジャイロの許可がユーザー操作を必要とする端末か */
export function needsGyroPermission(): boolean {
  return (
    typeof DeviceOrientationEvent !== 'undefined' &&
    typeof (DeviceOrientationEvent as unknown as Partial<OrientationPermission>).requestPermission === 'function'
  );
}

export async function enableGyro(): Promise<boolean> {
  if (active) return true;
  if (typeof DeviceOrientationEvent === 'undefined') return false;

  if (needsGyroPermission()) {
    try {
      const ctor = DeviceOrientationEvent as unknown as OrientationPermission;
      const result = await ctor.requestPermission();
      if (result !== 'granted') return false;
    } catch {
      return false;
    }
  }

  window.addEventListener('deviceorientation', onOrientation);
  active = true;
  return true;
}

export function disableGyro(): void {
  if (!active) return;
  window.removeEventListener('deviceorientation', onOrientation);
  active = false;
  listeners.forEach((listener) => listener(0, 0));
}

export function subscribeTilt(listener: TiltListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
