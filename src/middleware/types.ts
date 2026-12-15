import type { AppAction, AppState } from '../store/reducer';

export type Dispatch = (action: AppAction) => void;

export interface MiddlewareAPI {
  getState: () => AppState;
  dispatch: Dispatch;
}

/** Redux 風のミドルウェア：action を受け取り、next に流すか、横取りして副作用を行う */
export type Middleware = (api: MiddlewareAPI) => (next: Dispatch) => Dispatch;
