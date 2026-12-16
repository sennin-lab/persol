import { feedbackMiddleware } from './feedbackMiddleware';
import { loggerMiddleware } from './loggerMiddleware';
import { persistMiddleware } from './persistMiddleware';
import type { Middleware } from './types';

// 先頭ほど外側（dispatch は先頭から順に通る）
export const middlewares: Middleware[] = [loggerMiddleware, feedbackMiddleware, persistMiddleware];
