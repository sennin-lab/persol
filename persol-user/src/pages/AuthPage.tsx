import { useState } from 'react';
import { CardListItem, cardStateLabel } from '../components/card/CardListItem';
import { MessageInbox } from '../components/auth/MessageInbox';
import { PinPad } from '../components/pin/PinPad';
import { PinSetupStep } from '../components/register/PinSetupStep';
import { SuccessMark } from '../components/common/SuccessMark';
import { PIN_LENGTH } from '../constants/app';
import { useFeedback } from '../hooks/useFeedback';
import { api, ApiError, errorMessage, lockUntilText } from '../lib/api';
import { cardSubtitle } from '../lib/format';
import { notify } from '../lib/snackbar';
import { syncCards } from '../lib/sync';
import { useAppStore } from '../store/AppContext';
import type { WalletCard } from '../types';

type Step = 'select' | 'setup' | 'pin' | 'success';

/** 本人認証：カードを選び、PINを入力してサーバーで照合する */
export function AuthPage() {
  const { state, dispatch } = useAppStore();
  const feedback = useFeedback();
  const [step, setStep] = useState<Step>('select');
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [value, setValue] = useState('');
  const [error, setError] = useState('');
  const [shakeKey, setShakeKey] = useState(0);
  const [busy, setBusy] = useState(false);
  const [verifiedAt, setVerifiedAt] = useState<number | null>(null);

  const card: WalletCard | undefined = state.cards.find((c) => c.key === selectedKey);

  if (state.cards.length === 0) {
    return (
      <div className="space-y-4 rounded-[28px] bg-m3-surfaceContainerLow p-8 text-center">
        <div className="text-[15px] font-semibold text-m3-onSurface">
          {state.cardsLoaded ? 'ウォレットにカードがありません' : '読み込み中…'}
        </div>
        <div className="text-[12px] text-m3-onSurfaceVariant">認証するには、先にカードを登録してください（登録コードが必要です）。</div>
      </div>
    );
  }

  const pick = (key: string) => {
    feedback('tap');
    const picked = state.cards.find((c) => c.key === key);
    setSelectedKey(key);
    setValue('');
    setError('');
    setStep(picked?.hasPin ? 'pin' : 'setup');
  };

  const verify = async (target: WalletCard, pinValue: string) => {
    setBusy(true);
    try {
      const r = await api<{ verified: boolean; verifiedAt: number }>('POST', `/api/cards/${target.id}/auth`, {
        pin: pinValue,
      });
      feedback('ok');
      setVerifiedAt(r.verifiedAt);
      setStep('success');
      notify('本人認証が完了しました', 'ok');
      await syncCards(dispatch);
    } catch (e) {
      setValue('');
      if (e instanceof ApiError && e.code === 'pin_not_set') {
        setStep('setup');
        return;
      }
      feedback('err');
      setShakeKey((k) => k + 1);
      setError(errorMessage(e));
      await syncCards(dispatch);
    } finally {
      setBusy(false);
    }
  };

  const handleChange = (next: string) => {
    if (!card || busy) return;
    setError('');
    setValue(next);
    if (next.length === PIN_LENGTH) {
      window.setTimeout(() => void verify(card, next), 160);
    }
  };

  const setPin = async (pin: string) => {
    if (!card) return;
    await api('PUT', `/api/cards/${card.id}/pin`, { pin });
    await syncCards(dispatch);
    notify('PINを設定しました', 'ok');
    setStep('pin');
  };

  // ③ 完了
  if (step === 'success' && card) {
    return (
      <div className="my-auto space-y-6 text-center m3-view-enter">
        <SuccessMark size={112} />
        <div className="space-y-2 m3-fade-up" style={{ animationDelay: '380ms' }}>
          <div className="text-[26px] font-bold">認証完了</div>
          <div className="text-[13px] text-m3-onSurfaceVariant">本人確認が正常に完了しました</div>
        </div>
        <div
          className="m3-fade-up space-y-3 rounded-[24px] border border-m3-outlineVariant/60 bg-m3-surfaceContainerLowest p-5 text-left text-[13px] shadow-sm"
          style={{ animationDelay: '520ms' }}
        >
          <div className="flex justify-between gap-4">
            <span className="text-m3-onSurfaceVariant">カード</span>
            <span className="font-mono font-semibold">{card.id}</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-m3-onSurfaceVariant">認証日時</span>
            <span className="font-mono">{verifiedAt ? new Date(verifiedAt * 1000).toLocaleString('ja-JP') : ''}</span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            setStep('select');
            setSelectedKey(null);
          }}
          className="m3-ripple-host m3-fade-up w-full rounded-full bg-m3-primary py-3.5 text-[14px] font-semibold text-m3-onPrimary shadow-md"
          style={{ animationDelay: '680ms' }}
        >
          完了
        </button>
      </div>
    );
  }

  // ② PIN設定（未設定のカード）
  if (step === 'setup' && card) {
    return (
      <PinSetupStep
        summary={
          <>
            <div className="truncate text-[14px] font-bold">{card.id}</div>
            <div className="truncate text-[11px] text-m3-onSurfaceVariant">PINが未設定です</div>
          </>
        }
        onSubmit={setPin}
        onBack={() => setStep('select')}
      />
    );
  }

  // ② PIN入力
  if (step === 'pin' && card) {
    const usable = cardStateLabel(card) === '有効';
    const locked = card.lockedUntil !== null && card.lockedUntil * 1000 > Date.now();
    return (
      <div className="flex flex-col gap-4">
        <button
          type="button"
          onClick={() => setStep('select')}
          className="m3-ripple-host flex w-full items-center justify-between rounded-2xl border border-m3-outlineVariant/60 bg-m3-surfaceContainerLow px-4 py-3.5 text-left hover:bg-m3-surfaceContainer"
        >
          <div className="min-w-0">
            <div className="truncate text-[14px] font-bold text-m3-onSurface">{card.id}</div>
            <div className="truncate font-mono text-[11px] text-m3-onSurfaceVariant">{cardSubtitle(card)}</div>
          </div>
          <span className="shrink-0 text-[12px] font-semibold text-m3-primary">変更</span>
        </button>

        {!usable ? (
          <div className="m3-view-enter space-y-3 rounded-[28px] bg-m3-surfaceContainerHighest p-6 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-m3-surfaceContainer text-xl">
              <i className="fa-solid fa-lock" />
            </div>
            <div className="text-[16px] font-bold">このカードは認証できません</div>
            <div className="text-[13px] text-m3-onSurfaceVariant">状態：{cardStateLabel(card)}</div>
          </div>
        ) : locked ? (
          <div className="m3-view-enter space-y-3 rounded-[28px] bg-m3-errorContainer p-6 text-center text-m3-onErrorContainer">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-m3-error text-xl text-m3-onError">
              <i className="fa-solid fa-lock" />
            </div>
            <div className="text-[16px] font-bold">PINロック中</div>
            <div className="text-[13px] opacity-80">{lockUntilText(card.lockedUntil)} まで認証できません</div>
          </div>
        ) : (
          <>
            <div className="space-y-1 text-center">
              <div className="text-[13px] text-m3-onSurfaceVariant">
                残り {card.maxAttempts - card.failedAttempts} 回（3回続けて誤るとロックされます）
              </div>
              <div className="text-[16px] font-bold text-m3-onSurface">PIN入力（4桁）</div>
            </div>
            <PinPad value={value} onChange={handleChange} error={error} shakeKey={shakeKey} disabled={busy} />
          </>
        )}
      </div>
    );
  }

  // ① カード選択
  return (
    <div className="flex flex-col gap-4">
      <div className="space-y-1.5 pt-1">
        <div className="text-[20px] font-bold tracking-tight text-m3-onSurface">どのカードで認証しますか？</div>
        <div className="text-[12px] text-m3-onSurfaceVariant">認証に使用するカードを選択してください</div>
      </div>
      <div className="stagger space-y-2.5">
        {state.cards.map((c) => (
          <CardListItem
            key={c.key}
            card={c}
            selected={c.key === selectedKey}
            onClick={() => pick(c.key)}
            trailing={<i className="fa-solid fa-chevron-right ml-2 shrink-0 text-xs opacity-60" />}
          />
        ))}
      </div>
      <MessageInbox />
    </div>
  );
}
