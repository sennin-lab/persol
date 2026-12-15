import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CardListItem } from '../components/card/CardListItem';
import { PinPad } from '../components/pin/PinPad';
import { MAX_ATTEMPTS, PIN_LENGTH } from '../constants/app';
import { useFeedback } from '../hooks/useFeedback';
import { cardSubtitle } from '../lib/format';
import { notify } from '../lib/snackbar';
import { useAppStore } from '../store/AppContext';
import type { PassCard } from '../types';

type AuthStep = 'select' | 'pin' | 'success';

interface Verified {
  name: string;
  time: string;
  token: string;
}

function createToken(id: string): string {
  const body = btoa(`${id}:${Date.now()}`).slice(0, 28);
  const salt = Math.random().toString(36).slice(2, 12).toUpperCase();
  return `eyJhbGciOiJFUzI1NiJ9.${body}.${salt}`;
}

export function AuthPage() {
  const { state, dispatch } = useAppStore();
  const navigate = useNavigate();
  const feedback = useFeedback();

  const [step, setStep] = useState<AuthStep>('select');
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [value, setValue] = useState('');
  const [error, setError] = useState('');
  const [shakeKey, setShakeKey] = useState(0);
  const [verified, setVerified] = useState<Verified | null>(null);

  const card = state.cards.find((c) => c.key === selectedKey) ?? null;

  if (state.cards.length === 0) {
    return (
      <div className="p-8 rounded-[28px] bg-m3-surfaceContainerLow text-center space-y-4">
        <div className="text-[15px] font-semibold text-m3-onSurface">先にカードを登録してください</div>
        <button
          type="button"
          onClick={() => navigate('/register')}
          className="m3-ripple-host px-6 py-2.5 rounded-full bg-m3-primary text-m3-onPrimary text-[13px] font-semibold"
        >
          QRで登録
        </button>
      </div>
    );
  }

  const pick = (key: string) => {
    feedback('tap');
    setSelectedKey(key);
    setValue('');
    setError('');
    setStep('pin');
  };

  const verify = (target: PassCard, pin: string) => {
    if (pin === target.pin) {
      feedback('ok');
      dispatch({ type: 'auth/success', key: target.key });
      setVerified({
        name: target.id,
        time: new Date().toLocaleString('ja-JP'),
        token: createToken(target.id),
      });
      setValue('');
      setStep('success');
      notify('本人認証が完了しました', 'ok');
      return;
    }

    feedback('err');
    dispatch({ type: 'auth/fail', key: target.key });
    setValue('');
    setShakeKey((k) => k + 1);
    if (target.failedAttempts + 1 >= MAX_ATTEMPTS) {
      notify('PINがロックされました', 'err');
    } else {
      setError('PINが正しくありません');
    }
  };

  const handleChange = (next: string) => {
    if (!card || card.locked || card.suspended) return;
    setError('');
    setValue(next);
    if (next.length === PIN_LENGTH) {
      window.setTimeout(() => verify(card, next), 160);
    }
  };

  const copyToken = async () => {
    if (!verified) return;
    try {
      await navigator.clipboard.writeText(verified.token);
      feedback('tap');
      notify('トークンをコピーしました', 'ok');
    } catch {
      notify('コピーできませんでした', 'err');
    }
  };

  // ③ 完了
  if (step === 'success' && verified) {
    return (
      <div className="my-auto space-y-5 m3-view-enter">
        <div className="p-6 rounded-[28px] bg-m3-surfaceContainerLowest border border-m3-outlineVariant/60 shadow-sm space-y-5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-m3-successContainer text-m3-onSuccessContainer text-[12px] font-semibold">
              <i className="fa-solid fa-circle-check" />
              認証完了
            </span>
            <svg className="w-11 h-11" viewBox="0 0 52 52">
              <circle className="m3-verified-circle" cx="26" cy="26" r="23" fill="none" stroke="#146C2E" strokeWidth="3" />
              <path
                className="m3-verified-check"
                fill="none"
                stroke="#146C2E"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15 27l7 7 15-15"
              />
            </svg>
          </div>

          <div>
            <div className="text-[12px] text-m3-onSurfaceVariant">Persol Verified Identity</div>
            <div className="text-[22px] font-bold text-m3-onSurface tracking-tight mt-0.5">{verified.name}</div>
          </div>

          <div className="space-y-3 pt-3 border-t border-m3-outlineVariant/50 text-[12px]">
            <div className="flex justify-between items-center">
              <span className="text-m3-onSurfaceVariant">認証日時</span>
              <span className="font-mono text-m3-onSurface">{verified.time}</span>
            </div>
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-m3-onSurfaceVariant">
                <span>認証トークン</span>
                <button
                  type="button"
                  onClick={copyToken}
                  className="m3-ripple-host px-2.5 py-1 rounded-full text-m3-primary hover:bg-m3-primary/10 text-[12px] font-semibold"
                >
                  <i className="fa-regular fa-copy mr-1" />
                  コピー
                </button>
              </div>
              <div className="p-3 rounded-2xl bg-m3-surfaceContainerLow font-mono text-[11px] text-m3-onSurface break-all">
                {verified.token}
              </div>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setStep('select');
            setSelectedKey(null);
            setVerified(null);
          }}
          className="m3-ripple-host w-full py-3.5 rounded-full bg-m3-primary hover:brightness-105 text-m3-onPrimary text-[14px] font-semibold shadow-sm"
        >
          完了
        </button>
      </div>
    );
  }

  // ② PIN入力
  if (step === 'pin' && card) {
    return (
      <div className="flex flex-col gap-4">
        <button
          type="button"
          onClick={() => setStep('select')}
          className="m3-ripple-host w-full flex items-center justify-between px-4 py-3.5 rounded-2xl bg-m3-surfaceContainerLow hover:bg-m3-surfaceContainer border border-m3-outlineVariant/60 text-left"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-full bg-m3-primaryContainer text-m3-onPrimaryContainer flex items-center justify-center text-sm shrink-0">
              <i className="fa-solid fa-id-card" />
            </div>
            <div className="truncate">
              <div className="text-[14px] font-bold text-m3-onSurface truncate">{card.id}</div>
              <div className="font-mono text-[11px] text-m3-onSurfaceVariant truncate">{cardSubtitle(card)}</div>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-m3-primary shrink-0 ml-2">
            変更
            <i className="fa-solid fa-chevron-down text-xs" />
          </span>
        </button>

        {card.suspended ? (
          <div className="p-6 rounded-[28px] bg-m3-surfaceContainerHighest text-m3-onSurface text-center space-y-4 m3-view-enter">
            <div className="w-14 h-14 rounded-full bg-m3-surfaceContainer flex items-center justify-center text-xl mx-auto">
              <i className="fa-solid fa-pause" />
            </div>
            <div className="space-y-1">
              <div className="text-[16px] font-bold">カードは停止中です</div>
              <div className="text-[12px] text-m3-onSurfaceVariant">
                認証するには、カード情報から再開してください
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigate('/home')}
              className="m3-ripple-host px-5 py-2.5 rounded-full bg-m3-primary text-m3-onPrimary text-[13px] font-semibold"
            >
              ホームへ
            </button>
          </div>
        ) : card.locked ? (
          <div className="p-6 rounded-[28px] bg-m3-errorContainer text-m3-onErrorContainer text-center space-y-4 m3-view-enter">
            <div className="w-14 h-14 rounded-full bg-m3-error text-m3-onError flex items-center justify-center text-xl mx-auto">
              <i className="fa-solid fa-lock" />
            </div>
            <div className="space-y-1">
              <div className="text-[16px] font-bold">PINロック中</div>
              <div className="text-[12px] opacity-80">試行回数の上限に達しました</div>
            </div>
            <button
              type="button"
              onClick={() => {
                feedback('scan');
                dispatch({ type: 'card/unlock', key: card.key });
                setValue('');
                setError('');
                notify('ロックを解除しました', 'ok');
              }}
              className="m3-ripple-host px-5 py-2.5 rounded-full bg-m3-error text-m3-onError text-[13px] font-semibold"
            >
              <i className="fa-solid fa-unlock-keyhole mr-1.5" />
              ロック解除（デモ）
            </button>
          </div>
        ) : (
          <>
            <div className="text-center space-y-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-m3-surfaceContainerLow text-[12px] font-medium text-m3-onSurfaceVariant">
                <i className="fa-solid fa-shield-halved text-m3-primary" />
                残り {MAX_ATTEMPTS - card.failedAttempts} 回
              </div>
              <div className="text-[16px] font-bold text-m3-onSurface">PIN入力（4桁）</div>
            </div>
            <PinPad value={value} onChange={handleChange} error={error} shakeKey={shakeKey} />
          </>
        )}
      </div>
    );
  }

  // ① カード選択（ステップ表示は出さない）
  return (
    <div className="flex flex-col gap-4">
      <div className="space-y-1.5 pt-1">
        <div className="text-[20px] font-bold text-m3-onSurface tracking-tight">どのカードで認証しますか？</div>
        <div className="text-[12px] text-m3-onSurfaceVariant">認証に使用するカードを選択してください</div>
      </div>
      <div className="space-y-2.5">
        {state.cards.map((c) => (
          <CardListItem
            key={c.key}
            card={c}
            selected={c.key === selectedKey}
            onClick={() => pick(c.key)}
            trailing={<i className="fa-solid fa-chevron-right text-xs opacity-60 shrink-0 ml-2" />}
          />
        ))}
      </div>
    </div>
  );
}
