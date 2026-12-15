import { playTone, vibrate } from '../lib/feedback';
import type { Middleware } from './types';

/** feedback/play を効果音・振動に変換する（reducer には渡さない） */
export const feedbackMiddleware: Middleware =
  ({ getState }) =>
  (next) =>
  (action) => {
    if (action.type === 'feedback/play') {
      const { sound, haptic } = getState().settings;
      if (sound) void playTone(action.feedback);
      if (haptic) vibrate(action.feedback);
      return;
    }
    next(action);
  };
