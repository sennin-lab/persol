import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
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
  cards: RequestCard[];
}

const usable = (c: RequestCard) => c.status === 'active' && !c.expired;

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

  useEffect(() => {
    api<RequestInfo>('POST', '/api/oauth/request', req)
      .then((r) => {
        setInfo(r);
        setSelected(r.cards.find(usable)?.id ?? null);
      })
      .catch((e) => setError(errorMessage(e)));
    // 初回だけ確認する
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const decide = async (approve: boolean) => {
    setBusy(true);
    setError(null);
    try {
      const r = await api<{ redirect: string }>('POST', '/api/oauth/authorize', {
        ...req,
        cardId: selected ?? undefined,
        approve,
      });
      // 連携の一覧は次に開いた時に取り直す
      invalidateCache('consents');
      // 戻り先（連携アプリ）へ移動する
      window.location.assign(r.redirect);
    } catch (e) {
      setError(errorMessage(e));
      setBusy(false);
    }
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

  return (
    <>
      {shell(
        <>
          <div className="space-y-2 text-center">
            <div className="text-[13px] font-semibold text-m3-primary">persol</div>
            <h1 className="text-[22px] font-bold leading-snug tracking-tight">
              persolのカードの情報を共有することを許可しますか?
            </h1>
          </div>

          <div className="space-y-1 rounded-[24px] border border-m3-outlineVariant/60 bg-m3-surfaceContainerLowest p-4 shadow-sm">
            <div className="text-[15px] font-bold">{info.client.name}</div>
            <div className="text-[12px] text-m3-onSurfaceVariant">
              開発者：{info.client.developer ?? '不明'}
            </div>
          </div>

          <section className="space-y-3">
            <div className="px-1 text-[13px] font-bold text-m3-onSurfaceVariant">共有する項目</div>
            <div className="rounded-[24px] bg-m3-surfaceContainerLow p-4 text-[13px] leading-relaxed">
              カードの情報（認証番号・発行会社・有効期限・状態）を読み取ります。PINや本人を特定する情報は共有しません。
            </div>
          </section>

          <section className="space-y-3">
            <div className="px-1 text-[13px] font-bold text-m3-onSurfaceVariant">共有するカード</div>
            <div className="space-y-2.5">
              {info.cards.length === 0 && (
                <div className="text-[13px] text-m3-onSurfaceVariant">共有できるカードがありません</div>
              )}
              {info.cards.map((c) => {
                const ok = usable(c);
                const isSelected = selected === c.id;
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
                        {c.company || '発行会社なし'} ・ {ok ? '利用できます' : c.expired ? '期限切れ' : '利用できません'}
                      </span>
                    </span>
                    {isSelected && <i className="fa-solid fa-circle-check text-m3-primary" />}
                  </button>
                );
              })}
            </div>
          </section>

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
            onClick={() => void decide(false)}
            className="m3-ripple-host rounded-full border border-m3-outline bg-white py-3.5 text-[14px] font-semibold text-m3-primary hover:bg-m3-surfaceContainerLow disabled:opacity-50"
          >
            しない
          </button>
          <button
            type="button"
            disabled={busy || !selected}
            onClick={() => void decide(true)}
            className="m3-ripple-host rounded-full bg-m3-primary py-3.5 text-[14px] font-semibold text-m3-onPrimary shadow-md hover:brightness-105 disabled:opacity-50"
          >
            {busy ? '送信中…' : '許可する'}
          </button>
        </div>
      </div>
    </>
  );
}
