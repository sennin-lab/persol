import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { SuccessMark } from '../components/common/SuccessMark';
import { api, errorMessage } from '../lib/api';
import { invalidateCache } from '../lib/cache';

interface CardInfo {
  id?: string;
  title: string;
  company: string;
  status: string;
  expiresAt?: number | null;
  expired: boolean;
}

/** 連携の結果。card:read（カード情報）、card:auth（本人確認の結果）、その他（card:pass・card:message） */
type UserInfo =
  | { sub: string; scope: 'card:read'; card: CardInfo & { id: string } }
  | {
      sub: string;
      scope: 'card:auth';
      auth: { verified: boolean; method: string; verifiedAt: number | null };
      card: CardInfo;
    }
  | { sub: string; scope: 'card:pass' | 'card:message'; card: CardInfo };

const fmtTime = (sec: number | null) => (sec ? new Date(sec * 1000).toLocaleString('ja-JP') : '—');

/**
 * 連携の戻り先：認可コードを受け取り、トークンに交換して、結果を取得する。
 * state が一致しない場合は、交換せずに止める（なりすまし防止）。
 */
export function OAuthCallbackPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [result, setResult] = useState<UserInfo | null>(null);
  const [error, setError] = useState<string | null>(null);
  const started = useRef(false);

  useEffect(() => {
    // React の二重実行で、同じ認可コードを二度使わないようにする
    if (started.current) return;
    started.current = true;

    const raw = sessionStorage.getItem('persol.oauth');
    sessionStorage.removeItem('persol.oauth');
    if (params.get('error')) {
      setError(params.get('error') === 'access_denied' ? '連携を許可しませんでした' : '連携に失敗しました');
      return;
    }
    if (!raw) {
      setError('連携の情報が見つかりません。最初からやり直してください');
      return;
    }
    const saved = JSON.parse(raw) as { state: string; verifier: string; clientId: string; redirectUri: string };
    if (params.get('state') !== saved.state) {
      setError('確認用の情報（state）が一致しません。最初からやり直してください');
      return;
    }
    const code = params.get('code');
    if (!code) {
      setError('認可コードがありません');
      return;
    }

    void (async () => {
      try {
        const tok = await api<{ access_token: string }>('POST', '/oauth/token', {
          grant_type: 'authorization_code',
          code,
          client_id: saved.clientId,
          redirect_uri: saved.redirectUri,
          code_verifier: saved.verifier,
        });
        const info = await api<UserInfo>('GET', '/oauth/userinfo', undefined, { accessToken: tok.access_token });
        invalidateCache('consents');
        setResult(info);
      } catch (e) {
        setError(errorMessage(e));
      }
    })();
    // 初回だけ実行する
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const cardStatus = (c: CardInfo) => (c.expired ? '期限切れ' : c.status === 'active' ? '有効' : c.status);
  const rows: { label: string; value: string; mono?: boolean }[] = !result
    ? []
    : result.scope === 'card:auth'
      ? [
          { label: '本人確認', value: result.auth.verified ? '確認済み' : '確認できません（カードが利用できない状態）' },
          { label: '確認日時', value: fmtTime(result.auth.verifiedAt) },
          { label: '発行会社', value: result.card.company || '—' },
          { label: '連携ID（アプリごと）', value: result.sub, mono: true },
        ]
      : result.scope === 'card:read'
        ? [
            { label: '認証番号', value: result.card.id, mono: true },
            { label: '発行会社', value: result.card.company || '—' },
            { label: '状態', value: cardStatus(result.card) },
            { label: '連携ID（アプリごと）', value: result.sub, mono: true },
          ]
        : [
            { label: '発行会社', value: result.card.company || '—' },
            { label: '状態', value: cardStatus(result.card) },
            { label: '連携ID（アプリごと）', value: result.sub, mono: true },
          ];

  return (
    <div className="fixed inset-0 overflow-y-auto bg-m3-surface" style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}>
      <div className="mx-auto flex min-h-full max-w-[520px] flex-col items-center justify-center gap-6 px-6 py-10 text-center">
        {!result && !error && <div className="text-[14px] text-m3-onSurfaceVariant">連携を確認しています…</div>}

        {error && (
          <>
            <div className="text-[18px] font-bold">連携できませんでした</div>
            <p className="text-[13px] text-m3-error">{error}</p>
            <button
              type="button"
              onClick={() => navigate('/settings')}
              className="rounded-full bg-m3-primary px-6 py-3 text-[14px] font-semibold text-m3-onPrimary"
            >
              設定に戻る
            </button>
          </>
        )}

        {result && (
          <>
            <SuccessMark size={104} />
            <div className="space-y-1">
              <div className="text-[24px] font-bold">連携が完了しました</div>
              <div className="text-[13px] text-m3-onSurfaceVariant">
                {result.scope === 'card:auth'
                  ? '連携アプリが本人確認の結果を取得できる状態です'
                  : result.scope === 'card:pass'
                    ? '連携アプリがカードの認証コードを確認できる状態です'
                    : result.scope === 'card:message'
                      ? '連携アプリからカード宛てにメッセージを受け取れる状態です'
                      : '連携アプリがカード情報を取得できる状態です'}
              </div>
            </div>
            <dl className="w-full divide-y divide-m3-outlineVariant/40 overflow-hidden rounded-[24px] border border-m3-outlineVariant/60 bg-m3-surfaceContainerLowest text-left text-[13px] shadow-sm">
              {rows.map((r) => (
                <div key={r.label} className="flex justify-between gap-4 px-4 py-3">
                  <dt className="shrink-0 text-m3-onSurfaceVariant">{r.label}</dt>
                  <dd className={`min-w-0 text-right ${r.mono ? 'font-mono text-[11px] break-all' : 'font-semibold'}`}>{r.value}</dd>
                </div>
              ))}
            </dl>
            <button
              type="button"
              onClick={() => navigate('/settings')}
              className="w-full max-w-[360px] rounded-full bg-m3-primary py-3.5 text-[14px] font-semibold text-m3-onPrimary shadow-md"
            >
              設定に戻る
            </button>
          </>
        )}
      </div>
    </div>
  );
}
