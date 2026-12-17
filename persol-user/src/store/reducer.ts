import { loadCardCache, loadSettings } from '../lib/storage';
import type { Feedback, ServerCard, SettingKey, Settings, WalletCard } from '../types';

export interface AppState {
  cards: WalletCard[];
  activeCardId: string | null;
  settings: Settings;
  /** サーバーから一覧を一度でも取得したか（読み込み中の表示に使う） */
  cardsLoaded: boolean;
}

export type AppAction =
  | { type: 'cards/sync'; cards: ServerCard[] }
  | { type: 'card/setActive'; key: string }
  | { type: 'card/flip'; key: string }
  | { type: 'settings/set'; key: SettingKey; value: boolean }
  | { type: 'feedback/play'; feedback: Feedback };

const toWallet = (c: ServerCard, flipped = false): WalletCard => ({ ...c, key: c.id, flipped });

export function createInitialState(): AppState {
  // 通信できない時は、前回取得したカードを表示する（オフライン対応）
  const cards = loadCardCache().map((c) => toWallet(c));
  return {
    cards,
    activeCardId: cards[0]?.key ?? null,
    settings: loadSettings(),
    cardsLoaded: cards.length > 0,
  };
}

export function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'cards/sync': {
      // 表裏の表示状態は、取得し直しても保つ
      const flipped = new Map(state.cards.map((c) => [c.key, c.flipped]));
      const cards = action.cards.map((c) => toWallet(c, flipped.get(c.id) ?? false));
      const activeCardId = cards.some((c) => c.key === state.activeCardId)
        ? state.activeCardId
        : (cards[0]?.key ?? null);
      return { ...state, cards, activeCardId, cardsLoaded: true };
    }

    case 'card/setActive':
      return { ...state, activeCardId: action.key };

    case 'card/flip':
      return {
        ...state,
        cards: state.cards.map((c) => (c.key === action.key ? { ...c, flipped: !c.flipped } : c)),
      };

    case 'settings/set':
      return { ...state, settings: { ...state.settings, [action.key]: action.value } };

    default:
      return state;
  }
}
