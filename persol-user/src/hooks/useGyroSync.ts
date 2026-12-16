import { useEffect } from 'react';
import { disableGyro, enableGyro, needsGyroPermission } from '../lib/gyro';
import { useAppStore } from '../store/AppContext';

/** 設定のジャイロ項目と実際のセンサー購読を同期する */
export function useGyroSync(): void {
  const { state } = useAppStore();
  const enabled = state.settings.gyro;

  useEffect(() => {
    if (!enabled) {
      disableGyro();
      return;
    }
    if (needsGyroPermission()) {
      // iOS は許可がユーザー操作で必要なため、最初のタップで有効化
      const onFirstTap = () => {
        void enableGyro();
      };
      window.addEventListener('pointerdown', onFirstTap, { once: true });
      return () => window.removeEventListener('pointerdown', onFirstTap);
    }
    void enableGyro();
  }, [enabled]);
}
