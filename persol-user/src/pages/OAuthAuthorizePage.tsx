import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { PinPad } from '../components/pin/PinPad';
import { PIN_LENGTH } from '../constants/app';
import { api, errorMessage } from '../lib/api';
import { invalidateCache } from '../lib/cache';

interface RequestCard {
  id: string;
  company: string;
  status: string;
  expired: boolean;
  hasPin: boolean;
  paused: boolean;
}
interface RequestInfo {
  client: { name: string; developer: string | null };
  scope: string;
  /** false のときはカードを選ばない（card:message：利用者のすべてのカード宛ての受け取り） */
  needsCard?: boolean;
  /** true のときは同意の前に PIN を入力する */
  requiresPin?: boolean;
  cards: RequestCard[];
}

/** PIN での本人確認が必要な種類（サーバーの requiresPin が無い時の予備） */
const PIN_SCOPES = ['card:auth', 'card:pass'];
/** カードを選ぶ種類の予備判定（サーバーの needsCard が無い時）。card:message だけはカードを選ばない */
const needsCardFor = (scope: string) => scope !== 'card:message';

/** 連携の種類ごとの説明（同意画面に表示する） */
const SCOPE_TEXT: Record<string, { question: string; share: string; button: string }> = {
  'card:pass': {
    question: 'persolのカードの認証コードで、本人のカードかを確認することを許可しますか?',
    share:
      'PINで本人確認をした上で、このカードの認証コード（6桁・30秒ごとに変わる）を連携アプリが確認できるようにします。PINやカード番号は渡しません。',
    button: 'PINで本人確認して許可',
  },
  'card:message': {
    question: 'このアプリから、あなたのカード宛てにメッセージを受け取ることを許可しますか?',
    share:
      'カードは選びません。連携アプリは、あなたのウォレットにあるカード宛てに、メッセージ（認証コードなど）を送れるようになります。届いたメッセージは「認証」画面の受信メッセージで確認できます。許可は「設定 → 外部連携」からいつでも取り消せます。',
    button: '受け取りを許可する',
  },
  'card:read': {
    question: 'persolのカードの情報を共有することを許可しますか?',
    share: 'カードの情報（認証番号・発行会社・有効期限・状態）を読み取ります。PINや本人を特定する情報は共有しません。',
    button: '許可する',
  },
  'card:auth': {
    question: 'persolのカードで本人確認をすることを許可しますか?',
    share:
      'このカードのPIN（4桁）で本人確認を行い、その結果（確認日時と、カードが利用できるか）を連携アプリに渡します。PINやカード番号は渡しません。',
    button: 'PINで本人確認して許可',
  },
};

/** 選んだカードで、この連携を使えるか（本人認証はPIN設定済みで一時停止していないこと） */
const usable = (c: RequestCard, requiresPin: boolean) =>
  c.status === 'active' && !c.expired && (!requiresPin || (c.hasPin && !c.paused));

/** 外部アプリからの同意画面（認可コードを発行して、戻り先へ返す） */
export function OAuthAuthorizePage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const req = {
    clientId: params.get('client_id') ?? '',
    redirectUri: params.get('redirect_uri') ?? '',
    scope: params.get('scope') ?? '',
    state: params.get('state') ?? undefined,
    codeChallenge: params.get('code_challenge') ?? undefined,
    codeChallengeMethod: params.get('code_challenge_method') ?? undefined,
  };
  const [info, setInfo] = useState<RequestInfo | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  // 本人認証（card:auth）のとき：PIN を入力する段階かどうか
  const [pinStep, setPinStep] = useState(false);
  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);
  const [shakeKey, setShakeKey] = useState(0);

  useEffect(() => {
    api<RequestInfo>('POST', '/api/oauth/request', req)
      .then((r) => {
        setInfo(r);
        const pin = r.requiresPin ?? PIN_SCOPES.includes(r.scope);
        setSelected(r.cards.find((c) => usable(c, pin))?.id ?? null);
      })
      .catch((e) => setError(errorMessage(e)));
    // 初回だけ確認する
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** 同意の結果を送り、戻り先（連携アプリ）へ移動する */
  const submit = async (approve: boolean, authToken?: string) => {
    setBusy(true);
    setError(null);
    try {
      // カードを選ばない種類（card:message）は cardId を送らない
      const r = await api<{ redirect: string }>('POST', '/api/oauth/authorize', {
        ...req,
        cardId: needsCard ? (selected ?? undefined) : undefined,
        approve,
        authToken,
      });
      // 連携の一覧は次に開いた時に取り直す
      invalidateCache('consents');
      window.location.assign(r.redirect);
    } catch (e) {
      setError(errorMessage(e));
      setBusy(false);
    }
  };

  /** 本人認証：PIN を照合し、成功したら認証トークンを付けて許可する */
  const verifyPin = async (value: string) => {
    if (!selected) return;
    setBusy(true);
    setPinError(null);
    try {
      const v = await api<{ token: string }>('POST', `/api/cards/${selected}/auth`, { pin: value });
      await submit(true, v.token);
    } catch (e) {
      setPin('');
      setShakeKey((k) => k + 1);
      setPinError(errorMessage(e));
      setBusy(false);
    }
  };

  const handlePin = (next: string) => {
    if (busy) return;
    setPinError(null);
    setPin(next);
    if (next.length === PIN_LENGTH) window.setTimeout(() => void verifyPin(next), 160);
  };

  const decide = (approve: boolean) => {
    if (!approve) return void submit(false);
    if (info && requiresPin) {
      setPin('');
      setPinError(null);
      setPinStep(true);
      return;
    }
    void submit(true);
  };

  const shell = (children: React.ReactNode) => (
    <div className="fixed inset-0 overflow-y-auto bg-m3-surface" style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}>
      <div className="mx-auto flex min-h-full max-w-[520px] flex-col gap-6 px-6 pb-40 pt-8 text-m3-onSurface">{children}</div>
    </div>
  );

  if (!info) {
    return shell(
      error ? (
        <div className="space-y-4 text-center">
          <div className="text-[18px] font-bold">連携を開始できません</div>
          <p className="text-[13px] text-m3-error">{error}</p>
          <button
            type="button"
            onClick={() => navigate('/home')}
            className="rounded-full bg-m3-primary px-6 py-3 text-[14px] font-semibold text-m3-onPrimary"
          >
            ホームへ戻る
          </button>
        </div>
      ) : (
        <div className="text-center text-[14px] text-m3-onSurfaceVariant">連携先の情報を確認しています…</div>
      ),
    );
  }

  const text = SCOPE_TEXT[info.scope] ?? SCOPE_TEXT['card:read'];
  const chosen = info.cards.find((c) => c.id === selected);
  const needsCard = info.needsCard ?? needsCardFor(info.scope);
  const requiresPin = info.requiresPin ?? PIN_SCOPES.includes(info.scope);

  // 本人認証：PIN の入力画面
  if (pinStep) {
    return shell(
      <>
        <div className="space-y-2 text-center">
          <div className="text-[13px] font-semibold text-m3-primary">本人確認</div>
          <h1 className="text-[20px] font-bold leading-snug tracking-tight">
            {info.client.name} に、本人確認の結果を渡します
          </h1>
          {chosen && (
            <div className="font-mono text-[13px] text-m3-onSurfaceVariant">
              カード：{chosen.id}
            </div>
          )}
        </div>
        <div className="space-y-3">
          <div className="text-center text-[15px] font-bold text-m3-onSurface">PIN入力（4桁）</div>
          <PinPad value={pin} onChange={handlePin} error={pinError ?? undefined} shakeKey={shakeKey} disabled={busy} />
        </div>
        <button
          type="button"
          disabled={busy}
          onClick={() => {
            setPinStep(false);
            setPinError(null);
            setPin('');
          }}
          className="m3-ripple-host mx-auto rounded-full px-5 py-2.5 text-[13px] font-semibold text-m3-primary hover:bg-m3-primary/10 disabled:opacity-50"
        >
          戻る
        </button>
      </>,
    );
  }

  return (
    <>
      {shell(
        <>
          <div className="space-y-2 text-center">
            <div className="text-[13px] font-semibold text-m3-primary">persol</div>
            <h1 className="text-[22px] font-bold leading-snug tracking-tight">{text.question}</h1>
          </div>

          <div className="space-y-1 rounded-[24px] border border-m3-outlineVariant/60 bg-m3-surfaceContainerLowest p-4 shadow-sm">
            <div className="text-[15px] font-bold">{info.client.name}</div>
            <div className="text-[12px] text-m3-onSurfaceVariant">開発者：{info.client.developer ?? '不明'}</div>
          </div>

          <section className="space-y-3">
            <div className="px-1 text-[13px] font-bold text-m3-onSurfaceVariant">共有する項目</div>
            <div className="rounded-[24px] bg-m3-surfaceContainerLow p-4 text-[13px] leading-relaxed">{text.share}</div>
          </section>

          {needsCard ? (
          <section className="space-y-3">
            <div className="px-1 text-[13px] font-bold text-m3-onSurfaceVariant">使うカード</div>
            <div className="space-y-2.5">
              {info.cards.length === 0 && (
                <div className="text-[13px] text-m3-onSurfaceVariant">
                  {requiresPin
                    ? '本人確認に使えるカードがありません（PINの設定と有効なカードが必要です）'
                    : '共有できるカードがありません'}
                </div>
              )}
              {info.cards.map((c) => {
                const ok = usable(c, requiresPin);
                const isSelected = selected === c.id;
                const reason = c.expired
                  ? '期限切れ'
                  : c.status !== 'active'
                    ? '利用できません'
                    : !c.hasPin
                      ? 'PIN未設定'
                      : c.paused
                        ? '一時停止中'
                        : '利用できます';
                return (
                  <button
                    key={c.id}
                    type="button"
                    disabled={!ok}
                    onClick={() => setSelected(c.id)}
                    className={`m3-ripple-host flex w-full items-center justify-between rounded-[20px] border px-4 py-3.5 text-left ${
                      isSelected
                        ? 'border-transparent bg-m3-secondaryContainer'
                        : 'border-m3-outlineVariant/60 bg-m3-surfaceContainerLowest'
                    } ${ok ? '' : 'opacity-50'}`}
                  >
                    <span className="min-w-0">
                      <span className="block truncate font-mono text-[14px] font-bold">{c.id}</span>
                      <span className="block truncate text-[11px] text-m3-onSurfaceVariant">
                        {c.company || '発行会社なし'} ・ {reason}
                      </span>
                    </span>
                    {isSelected && <i className="fa-solid fa-circle-check text-m3-primary" />}
                  </button>
                );
              })}
            </div>
          </section>
          ) : (
          <section className="space-y-3">
            <div className="px-1 text-[13px] font-bold text-m3-onSurfaceVariant">対象</div>
            <div className="flex items-center gap-3 rounded-[24px] bg-m3-surfaceContainerLow p-4">
              <i className="fa-solid fa-inbox text-m3-primary" aria-hidden="true" />
              <div className="text-[13px] leading-relaxed">
                <div className="font-semibold">あなたのすべてのカード宛て</div>
                <div className="text-m3-onSurfaceVariant">カードを選ぶ必要はありません。</div>
              </div>
            </div>
          </section>
          )}

          <p className="text-[12px] leading-relaxed text-m3-onSurfaceVariant">
            許可した連携は、設定の「外部連携」からいつでも取り消せます。
          </p>
          {error && <p className="text-[12px] font-medium text-m3-error">{error}</p>}
        </>,
      )}

      <div
        className="fixed inset-x-0 bottom-0 border-t border-m3-outlineVariant/50 bg-white/95 shadow-[0_-8px_24px_rgba(4,30,73,0.08)] backdrop-blur-md"
        style={{ paddingBottom: 'calc(16px + env(safe-area-inset-bottom, 0px))' }}
      >
        <div className="mx-auto grid max-w-[520px] grid-cols-2 gap-3 px-6 pt-4">
          <button
            type="button"
            disabled={busy}
            onClick={() => decide(false)}
            className="m3-ripple-host rounded-full border border-m3-outline bg-white py-3.5 text-[14px] font-semibold text-m3-primary hover:bg-m3-surfaceContainerLow disabled:opacity-50"
          >
            しない
          </button>
          <button
            type="button"
            disabled={busy || (needsCard && !selected)}
            onClick={() => decide(true)}
            className="m3-ripple-host rounded-full bg-m3-primary py-3.5 text-[13px] font-semibold text-m3-onPrimary shadow-md hover:brightness-105 disabled:opacity-50"
          >
            {busy ? '送信中…' : text.button}
          </button>
        </div>
      </div>
    </>
  );
}
