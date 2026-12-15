import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../store/AppContext';

const APP_NAME = 'サンプル連携アプリ';
const DEVELOPER = 'example-dev';

type Step = 'consent' | 'approved' | 'denied';

function AppBadge({ letter, tone }: { letter: string; tone: string }) {
  return (
    <div className={`w-16 h-16 rounded-[20px] flex items-center justify-center text-[24px] font-bold shadow-md ${tone}`}>
      {letter}
    </div>
  );
}

export function OAuthPage() {
  const { state } = useAppStore();
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>('consent');
  const [token, setToken] = useState('');

  const card = state.cards.find((c) => c.key === state.activeCardId) ?? state.cards[0];

  const approve = () => {
    setToken(`tok_${Math.random().toString(36).slice(2, 14)}`);
    setStep('approved');
  };

  const backButton = (
    <button
      type="button"
      onClick={() => navigate('/settings')}
      className="w-full py-3.5 rounded-full bg-m3-primary text-m3-onPrimary text-[14px] font-semibold shadow-md hover:brightness-105"
    >
      設定に戻る
    </button>
  );

  const permissions = card
    ? [
        { icon: 'fa-solid fa-id-badge', label: '認証番号', value: card.id },
        { icon: 'fa-solid fa-calendar-days', label: '有効期限', value: card.exp || '指定なし' },
        { icon: 'fa-solid fa-building', label: '発行会社', value: card.company },
      ]
    : [];

  return (
    <div
      className="fixed inset-0 overflow-y-auto bg-m3-surface"
      style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}
    >
      <div className="mx-auto max-w-[520px] min-h-full flex flex-col text-m3-onSurface">
        {!card ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-5 px-6 py-10 text-center">
            <div className="w-16 h-16 rounded-full bg-m3-surfaceContainerHigh flex items-center justify-center text-2xl text-m3-onSurfaceVariant">
              <i className="fa-solid fa-id-card" />
            </div>
            <div className="text-[18px] font-bold">連携するカードがありません</div>
            <div className="text-[13px] text-m3-onSurfaceVariant">先にカードを登録してください。</div>
            <div className="w-full max-w-[280px]">{backButton}</div>
          </div>
        ) : step === 'consent' ? (
          <>
            {/* ヘッダー：2つのアプリを結ぶ */}
            <div className="relative overflow-hidden rounded-b-[36px] bg-gradient-to-b from-m3-primaryContainer via-m3-surfaceContainerLowest to-m3-surface px-6 pt-10 pb-9">
              <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full bg-m3-primary/10" />
              <div className="absolute -bottom-24 -left-16 w-56 h-56 rounded-full bg-m3-secondary/10" />
              <div className="relative flex flex-col items-center gap-6">
                <div className="flex items-center gap-4">
                  <AppBadge letter="P" tone="bg-m3-primary text-m3-onPrimary" />
                  <div className="flex items-center gap-2 text-m3-outline">
                    <span className="w-6 border-t-2 border-dashed border-m3-outlineVariant" />
                    <i className="fa-solid fa-arrows-left-right" />
                    <span className="w-6 border-t-2 border-dashed border-m3-outlineVariant" />
                  </div>
                  <AppBadge letter="S" tone="bg-m3-surfaceContainerLowest text-m3-onSurface border border-m3-outlineVariant" />
                </div>
                <h1 className="text-center text-[22px] font-bold leading-snug tracking-tight">
                  persolのカードの情報を共有することを許可しますか?
                </h1>
              </div>
            </div>

            <div className="flex-1 flex flex-col gap-6 px-6 pt-6 pb-40">
              {/* アプリ情報 */}
              <div className="flex items-center gap-4 rounded-[24px] border border-m3-outlineVariant/60 bg-m3-surfaceContainerLowest p-4 shadow-sm">
                <div className="w-12 h-12 rounded-2xl bg-m3-secondaryContainer text-m3-onSecondaryContainer flex items-center justify-center text-[18px] font-bold shrink-0">
                  S
                </div>
                <div className="min-w-0">
                  <div className="text-[15px] font-bold truncate">{APP_NAME}</div>
                  <div className="flex items-center gap-1.5 text-[12px] text-m3-onSurfaceVariant">
                    <span>開発者：{DEVELOPER}</span>
                    <i className="fa-solid fa-circle-check text-m3-primary text-[11px]" />
                  </div>
                </div>
              </div>

              {/* 許可する項目 */}
              <section className="space-y-3">
                <div className="px-1 text-[13px] font-bold text-m3-onSurfaceVariant">許可する項目</div>
                <div className="rounded-[24px] border border-m3-outlineVariant/60 bg-m3-surfaceContainerLowest divide-y divide-m3-outlineVariant/40 overflow-hidden">
                  {permissions.map((p) => (
                    <div key={p.label} className="flex items-center gap-3.5 px-4 py-3.5">
                      <div className="w-9 h-9 rounded-full bg-m3-primaryContainer text-m3-onPrimaryContainer flex items-center justify-center text-sm shrink-0">
                        <i className={p.icon} />
                      </div>
                      <div className="flex-1 text-[13px] text-m3-onSurfaceVariant">{p.label}</div>
                      <div className="font-mono text-[13px] font-semibold text-m3-onSurface text-right break-all">
                        {p.value}
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* 注意事項 */}
              <section className="space-y-3">
                <div className="px-1 text-[13px] font-bold text-m3-onSurfaceVariant">注意事項</div>
                <div className="flex gap-3 rounded-[24px] bg-m3-surfaceContainerLow p-4">
                  <i className="fa-solid fa-circle-info text-m3-primary mt-0.5" />
                  <p className="text-[13px] leading-relaxed text-m3-onSurfaceVariant">
                    許可すると、このアプリは上記の項目を読み取れるようになります。信頼できるアプリにのみ許可してください。許可はいつでも取り消せます。
                  </p>
                </div>
              </section>
            </div>

            {/* フッター（ボトムバーではなく、この画面専用の操作欄） */}
            <div className="fixed inset-x-0 bottom-0 border-t border-m3-outlineVariant/50 bg-white/95 backdrop-blur-md shadow-[0_-8px_24px_rgba(4,30,73,0.08)]"
              style={{ paddingBottom: 'calc(16px + env(safe-area-inset-bottom, 0px))' }}
            >
              <div className="mx-auto max-w-[520px] grid grid-cols-2 gap-3 px-6 pt-4">
                <button
                  type="button"
                  onClick={() => setStep('denied')}
                  className="m3-ripple-host py-3.5 rounded-full bg-white border border-m3-outline text-m3-primary text-[14px] font-semibold hover:bg-m3-surfaceContainerLow"
                >
                  しない
                </button>
                <button
                  type="button"
                  onClick={approve}
                  className="m3-ripple-host py-3.5 rounded-full bg-m3-primary text-m3-onPrimary text-[14px] font-semibold shadow-md hover:brightness-105"
                >
                  許可する
                </button>
              </div>
            </div>
          </>
        ) : step === 'approved' ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-6 px-6 py-10 m3-view-enter">
            <div className="w-full rounded-[28px] border border-m3-outlineVariant/60 bg-m3-surfaceContainerLowest p-6 shadow-sm space-y-5 text-center">
              <div className="w-20 h-20 rounded-full bg-m3-successContainer text-m3-onSuccessContainer flex items-center justify-center text-3xl mx-auto">
                <i className="fa-solid fa-check" />
              </div>
              <div className="space-y-1.5">
                <div className="text-[22px] font-bold">許可しました</div>
                <div className="text-[13px] text-m3-onSurfaceVariant">{APP_NAME}に情報を共有しました。</div>
              </div>
              <div className="space-y-1.5 text-left">
                <div className="text-[12px] font-semibold text-m3-onSurfaceVariant">アクセストークン</div>
                <div className="p-3 rounded-2xl bg-m3-surfaceContainerLow font-mono text-[11px] break-all">{token}</div>
              </div>
            </div>
            <div className="w-full">{backButton}</div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center gap-6 px-6 py-10 m3-view-enter">
            <div className="w-full rounded-[28px] border border-m3-outlineVariant/60 bg-m3-surfaceContainerLowest p-6 shadow-sm space-y-5 text-center">
              <div className="w-20 h-20 rounded-full bg-m3-surfaceContainerHighest text-m3-onSurfaceVariant flex items-center justify-center text-3xl mx-auto">
                <i className="fa-solid fa-xmark" />
              </div>
              <div className="space-y-1.5">
                <div className="text-[22px] font-bold">許可しませんでした</div>
                <div className="text-[13px] text-m3-onSurfaceVariant">{APP_NAME}には情報を共有していません。</div>
              </div>
            </div>
            <div className="w-full">{backButton}</div>
          </div>
        )}
      </div>
    </div>
  );
}
