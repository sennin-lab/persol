import { MAX_ATTEMPTS } from '../constants/app';
import { loadCards, loadSettings } from '../lib/storage';
import type { Feedback, PassCard, SettingKey, Settings } from '../types';

export interface AppState {
  cards: PassCard[];
  activeCardId: string | null;
  settings: Settings;
  authSuccessCount: number;
}

export type AppAction =
  | { type: 'card/add'; card: PassCard }
  | { type: 'card/delete'; key: string }
  | { type: 'card/setActive'; key: string }
  | { type: 'card/flip'; key: string }
  | { type: 'card/unlock'; key: string }
  | { type: 'card/toggleSuspend'; key: string }
  | { type: 'auth/fail'; key: string }
  | { type: 'auth/success'; key: string }
  | { type: 'settings/set'; key: SettingKey; value: boolean }
  | { type: 'feedback/play'; feedback: Feedback };

export function createInitialState(): AppState {
  const cards = loadCards();
  return {
    cards,
    activeCardId: cards[0]?.key ?? null,
    settings: loadSettings(),
    authSuccessCount: 0,
  };
}

const mapCard = (cards: PassCard[], key: string, fn: (card: PassCard) => PassCard): PassCard[] =>
  cards.map((card) => (card.key === key ? fn(card) : card));

export function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'card/add':
      return { ...state, cards: [action.card, ...state.cards], activeCardId: action.card.key };

    case 'card/delete': {
      const cards = state.cards.filter((card) => card.key !== action.key);
      const activeCardId =
        state.activeCardId === action.key ? (cards[0]?.key ?? null) : state.activeCardId;
      return { ...state, cards, activeCardId };
    }

    case 'card/setActive':
      return { ...state, activeCardId: action.key };

    case 'card/flip':
      return {
        ...state,
        cards: mapCard(state.cards, action.key, (card) => ({ ...card, flipped: !card.flipped })),
      };

    case 'card/unlock':
      return {
        ...state,
        cards: mapCard(state.cards, action.key, (card) => ({
          ...card,
          locked: false,
          failedAttempts: 0,
        })),
      };

    case 'auth/fail':
      return {
        ...state,
        cards: mapCard(state.cards, action.key, (card) => {
          const failedAttempts = card.failedAttempts + 1;
          return { ...card, failedAttempts, locked: failedAttempts >= MAX_ATTEMPTS };
        }),
      };

    case 'auth/success':
      return {
        ...state,
        authSuccessCount: state.authSuccessCount + 1,
        cards: mapCard(state.cards, action.key, (card) => ({ ...card, failedAttempts: 0 })),
      };

    case 'card/toggleSuspend':
      return {
        ...state,
        cards: mapCard(state.cards, action.key, (card) => ({ ...card, suspended: !card.suspended })),
      };

    case 'settings/set':
      return {
        ...state,
        settings: { ...state.settings, [action.key]: action.value },
      };

    default:
      return state;
  }
}
