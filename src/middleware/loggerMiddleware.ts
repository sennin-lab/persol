import type { Middleware } from './types';

/** 開発時のみ action をコンソールに出す */
export const loggerMiddleware: Middleware = () => (next) => (action) => {
  if (import.meta.env.DEV) {
    console.debug('[action]', action.type, action);
  }
  next(action);
};
