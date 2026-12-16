import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useReducer, useRef, type ReactNode } from 'react';
import { middlewares } from '../middleware';
import type { Dispatch, MiddlewareAPI } from '../middleware/types';
import { saveCardCache } from '../lib/storage';
import { appReducer, createInitialState, type AppState } from './reducer';

interface StoreValue {
  state: AppState;
  dispatch: Dispatch;
}

const AppContext = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, rawDispatch] = useReducer(appReducer, undefined, createInitialState);
  const stateRef = useRef(state);
  useLayoutEffect(() => {
    stateRef.current = state;
  });

  // 取得したカードは端末に残す（オフラインでも表示できるように）
  useEffect(() => {
    if (state.cardsLoaded) {
      saveCardCache(
        state.cards.map(({ key: _key, flipped: _flipped, ...c }) => c),
      );
    }
  }, [state.cards, state.cardsLoaded]);

  // ミドルウェアを連結した dispatch を作る
  const dispatch = useMemo<Dispatch>(() => {
    let composed: Dispatch = rawDispatch;
    const api: MiddlewareAPI = {
      getState: () => stateRef.current,
      dispatch: (action) => composed(action),
    };
    composed = middlewares
      .map((middleware) => middleware(api))
      .reduceRight<Dispatch>((next, applied) => applied(next), rawDispatch);
    return composed;
  }, [rawDispatch]);

  const value = useMemo(() => ({ state, dispatch }), [state, dispatch]);
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppStore(): StoreValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppStore は StoreProvider の内側で使用してください');
  return ctx;
}
