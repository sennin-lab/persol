import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { cardSubtitle } from '../lib/format';
import { useAppStore } from '../store/AppContext';

const APP_NAME = 'サンプル連携アプリ';
const DEVELOPER = 'example-dev';

type Step = 'consent' | 'approved' | 'denied';

export function OAuthPage() {
  const { state } = useAppStore();
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>('consent');
  const [token, setToken] = useState('');

  const card = state.cards.find((c) => c.key === state.activeCardId) ?? state.cards[0];

  const approve = () => {
    setToken(`mock_${Math.random().toString(36).slice(2, 14)}`);
    setStep('approved');
  };

  const backButton = (
    <button
      type="button"
      onClick={() => navigate('/settings')}
      className="w-full py-3.5 rounded-full bg-m3-primary text-m3-onPrimary text-[14px] font-semibold"
    >
      設定に戻る
    </button>
  );

  return (
    <div
      className="fixed inset-0 overflow-y-auto bg-white"
      style={{ paddingTop: 'env(safe-area-inset-top, 0px)', paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      <div className="mx-auto max-w-[520px] min-h-full flex flex-col gap-6 px-6 py-8 text-m3-onSurface">
        <div className="text-center text-[11px] font-semibold tracking-wide text-m3-onSurfaceVariant">
          OAuth 2.0 · モックアップ（実際の連携は行われません）
        </div>

        {!card ? (
          <div className="my-auto space-y-6 text-center">
            <div className="text-[18px] font-bold">連携するカードがありません</div>
            <div className="text-[13px] text-m3-onSurfaceVariant">先にカードを登録してください。</div>
            {backButton}
          </div>
        ) : step === 'consent' ? (
          <>
            <div className="flex items-center justify-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-m3-primary text-m3-onPrimary flex items-center justify-center text-[20px] font-bold">
                P
              </div>
              <i className="fa-solid fa-arrows-left-right text-m3-outline" />
              <div className="w-14 h-14 rounded-2xl bg-m3-surfaceContainerHigh text-m3-onSurface flex items-center justify-center text-[20px] font-bold">
                S
              </div>
            </div>

            <h1 className="text-center text-[20px] font-bold leading-snug">
              persolのカードの情報を共有することを許可しますか?
            </h1>

            <dl className="rounded-[20px] border border-m3-outlineVariant/60 divide-y divide-m3-outlineVariant/40 text-[14px]">
              <div className="flex justify-between gap-4 px-4 py-3">
                <dt className="text-m3-onSurfaceVariant">アプリ名</dt>
                <dd className="font-semibold text-right">{APP_NAME}</dd>
              </div>
              <div className="flex justify-between gap-4 px-4 py-3">
                <dt className="text-m3-onSurfaceVariant">開発者</dt>
                <dd className="font-semibold text-right">{DEVELOPER}</dd>
              </div>
            </dl>

            <div className="space-y-2">
              <div className="text-[13px] font-bold">許可する項目</div>
              <ul className="rounded-[20px] bg-m3-surfaceContainerLow px-4 py-3 space-y-2 text-[14px]">
                <li className="flex justify-between gap-4">
                  <span className="text-m3-onSurfaceVariant">認証番号</span>
                  <span className="font-mono">{card.id}</span>
                </li>
                <li className="flex justify-between gap-4">
                  <span className="text-m3-onSurfaceVariant">有効期限</span>
                  <span className="font-mono">{card.exp || '指定なし'}</span>
                </li>
                <li className="flex justify-between gap-4">
                  <span className="text-m3-onSurfaceVariant">発行会社</span>
                  <span>{card.company}</span>
                </li>
              </ul>
              <div className="text-[12px] text-m3-onSurfaceVariant">{cardSubtitle(card)}</div>
            </div>

            <div className="space-y-2">
              <div className="text-[13px] font-bold">注意事項</div>
              <p className="text-[13px] leading-relaxed text-m3-onSurfaceVariant">
                許可すると、このアプリは上記の項目を読み取れるようになります。信頼できるアプリにのみ許可してください。許可はいつでも取り消せます。
              </p>
            </div>

            <div className="mt-auto grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => setStep('denied')}
                className="py-3.5 rounded-full bg-white border border-m3-outline text-m3-primary text-[14px] font-semibold hover:bg-m3-surfaceContainerLow"
              >
                しない
              </button>
              <button
                type="button"
                onClick={approve}
                className="py-3.5 rounded-full bg-m3-primary text-m3-onPrimary text-[14px] font-semibold hover:brightness-105"
              >
                許可する
              </button>
            </div>
          </>
        ) : step === 'approved' ? (
          <div className="my-auto space-y-6 m3-view-enter">
            <div className="text-center space-y-3">
              <div className="w-16 h-16 rounded-full bg-m3-successContainer text-m3-onSuccessContainer flex items-center justify-center text-2xl mx-auto">
                <i className="fa-solid fa-check" />
              </div>
              <div className="text-[20px] font-bold">許可しました</div>
              <div className="text-[13px] text-m3-onSurfaceVariant">{APP_NAME}に情報を共有しました。</div>
            </div>
            <div className="space-y-1.5">
              <div className="text-[12px] text-m3-onSurfaceVariant">アクセストークン（モック）</div>
              <div className="p-3 rounded-2xl bg-m3-surfaceContainerLow font-mono text-[11px] break-all">{token}</div>
            </div>
            {backButton}
          </div>
        ) : (
          <div className="my-auto space-y-6 m3-view-enter">
            <div className="text-center space-y-3">
              <div className="w-16 h-16 rounded-full bg-m3-surfaceContainerHighest text-m3-onSurfaceVariant flex items-center justify-center text-2xl mx-auto">
                <i className="fa-solid fa-xmark" />
              </div>
              <div className="text-[20px] font-bold">許可しませんでした</div>
              <div className="text-[13px] text-m3-onSurfaceVariant">{APP_NAME}には情報を共有していません。</div>
            </div>
            {backButton}
          </div>
        )}
      </div>
    </div>
  );
}
