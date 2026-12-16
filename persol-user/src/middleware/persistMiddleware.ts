import { saveSettings } from '../lib/storage';
import type { Middleware } from './types';

/** 設定の変更を localStorage に保存する */
export const persistMiddleware: Middleware =
  ({ getState }) =>
  (next) =>
  (action) => {
    if (action.type === 'settings/set') {
      const prev = getState().settings;
      next(action);
      saveSettings({ ...prev, [action.key]: action.value });
      return;
    }
    next(action);
  };
