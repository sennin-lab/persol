import { useCallback } from 'react';
import { useAppStore } from '../store/AppContext';
import type { Feedback } from '../types';

/** 効果音・振動を鳴らす（実際の再生は middleware が担当） */
export function useFeedback(): (feedback: Feedback) => void {
  const { dispatch } = useAppStore();
  return useCallback((feedback: Feedback) => dispatch({ type: 'feedback/play', feedback }), [dispatch]);
}
