import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { SuccessMark } from '../components/common/SuccessMark';
import { cardStateLabel } from '../components/card/CardListItem';
import { api, errorMessage } from '../lib/api';
import { useAppStore } from '../store/AppContext';

const APP_NAME = 'サンプル連携アプリ';
const DEVELOPER = 'example-dev';

const DEVELOPER_DETAILS = [
  { label: '連絡先', value: 'support@example.com' },
  { label: 'ウェブサイト', value: 'example.com' },
  { label: '要求の種類', value: 'カード情報の読み取りのみ' },
];

type Step = 'select' | 'consent' | 'approved' | 'denied';

function AppBadge({ letter, tone }: { letter: string; tone: string }) {
  return (
    <div className={`flex h-16 w-16 items-center justify-center rounded-[20px] text-[24px] font-bold shadow-md ${tone}`}>
      {letter}
    </div>
  );
}

function PageTop({ onBack, label }: { onBack: () => void; label: string }) {
  return (
    <div className="flex items-center px-4 pt-4">
      <button
        type="button"
        onClick={onBack}
        className="m3-ripple-host inline-flex items-center gap-2 rounded-full px-3 py-2 text-[13px] font-semibold text-m3-primary hover:bg-m3-primary/10"
      >
        <i className="fa-solid fa-arrow-left" />
        {label}
      </button>
    </div>
  );
}

/** アプリ情報。「開発者」の行を押すと、詳細が上下に伸縮して開閉する */
function AppInfoCard() {
  const [open, setOpen] = useState(false);
  return (
    <div className="overflow-hidden rounded-[24px] border border-m3-outlineVariant/60 bg-m3-surfaceContainerLowest shadow-sm">
      <div className="flex items-center gap-4 p-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-m3-secondaryContainer text-[18px] font-bold text-m3-onSecondaryContainer">
          S
        </div>
        <div className="min-w-0 flex-1 truncate text-[15px] font-bold">{APP_NAME}</div>
      </div>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-3 border-t border-m3-outlineVariant/40 px-4 py-3.5 text-left hover:bg-m3-surfaceContainerLow"
      >
        <span className="flex items-center gap-2 text-[13px]">
          <span className="text-m3-onSurfaceVariant">開発者</span>
          <span className="font-semibold">{DEVELOPER}</span>
          <i className="fa-solid fa-circle-check text-[11px] text-m3-primary" />
        </span>
        <i className={`fa-solid fa-chevron-down text-xs text-m3-onSurfaceVariant transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
      </button>
      <div
        style={{
          display: 'grid',
          gridTemplateRows: open ? '1fr' : '0fr',
          transition: 'grid-template-rows 0.34s var(--m3-motion-emphasized)',
        }}
      >
        <div className="overflow-hidden">
          <dl
            className="space-y-2.5 px-4 pb-4 pt-3 text-[13px]"
            style={{ opacity: open ? 1 : 0, transition: 'opacity 0.25s var(--m3-motion-standard)' }}
          >
            {DEVELOPER_DETAILS.map((d) => (
              <div key={d.label} className="flex justify-between gap-4">
                <dt className="shrink-0 text-m3-onSurfaceVariant">{d.label}</dt>
                <dd className="break-all text-right font-medium">{d.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  );
}

/** 外部連携（OAuth 2.0 の同意画面）。許可した内容はサーバーに保存される */
export function OAuthPage() {
  const { state } = useAppStore();
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>('select');
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [approvedAt, setApprovedAt] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const card = state.cards.find((c) => c.key === selectedKey) ?? null;

  const backToSettings = (
    <button
      type="button"
      onClick={() => navigate('/settings')}
      className="w-full rounded-full bg-m3-primary py-3.5 text-[14px] font-semibold text-m3-onPrimary shadow-md hover:brightness-105"
    >
      設定に戻る
    </button>
  );

  const shell = (children: React.ReactNode) => (
    <div className="fixed inset-0 overflow-y-auto bg-m3-surface" style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}>
      <div className="mx-auto flex min-h-full max-w-[520px] flex-col text-m3-onSurface">{children}</div>
    </div>
  );

  if (state.cards.length === 0) {
    return shell(
      <div className="flex flex-1 flex-col items-center justify-center gap-5 px-6 py-10 text-center">
        <div className="text-[18px] font-bold">連携するカードがありません</div>
        <div className="text-[13px] text-m3-onSurfaceVariant">先にカードをQRで登録してください。</div>
        <div className="w-full max-w-[280px]">{backToSettings}</div>
      </div>,
    );
  }

  // ① どのカードで認証するか
  if (step === 'select' || !card) {
    return shell(
      <>
        <PageTop onBack={() => navigate('/settings')} label="設定に戻る" />
        <div className="flex flex-1 flex-col gap-6 px-6 pb-10 pt-4">
          <div className="space-y-2 pt-2 text-center">
            <div className="text-[13px] font-semibold text-m3-primary">persol</div>
            <h1 className="text-[22px] font-bold tracking-tight">どのカードで認証しますか？</h1>
            <p className="text-[13px] text-m3-onSurfaceVariant">連携に使うカードを選んでください</p>
          </div>
          <div className="space-y-2.5">
            {state.cards.map((c) => (
              <button
                key={c.key}
                type="button"
                onClick={() => {
                  setSelectedKey(c.key);
                  setError(null);
                  setStep('consent');
                }}
                className="m3-ripple-host flex w-full items-center justify-between rounded-[20px] border border-m3-outlineVariant/60 bg-m3-surfaceContainerLowest px-4 py-3.5 text-left hover:bg-m3-surfaceContainer"
              >
                <span className="min-w-0">
                  <span className="block truncate text-[14px] font-bold">{c.id}</span>
                  <span className="block truncate font-mono text-[11px] text-m3-onSurfaceVariant">
                    {c.design.company ?? ''} · {cardStateLabel(c)}
                  </span>
                </span>
                <i className="fa-solid fa-chevron-right ml-2 shrink-0 text-xs opacity-60" />
              </button>
            ))}
          </div>
        </div>
      </>,
    );
  }

  // ② 許可の確認
  if (step === 'consent') {
    const usable = cardStateLabel(card) === '有効';
    const permissions = [
      { icon: 'fa-solid fa-id-badge', label: '認証番号', value: card.id },
      { icon: 'fa-solid fa-calendar-days', label: '有効期限', value: card.expiresAt == null ? '指定なし' : new Date(card.expiresAt * 1000).toLocaleDateString('ja-JP') },
      { icon: 'fa-solid fa-building', label: '発行会社', value: card.design.company ?? '—' },
    ];

    const approve = async () => {
      setBusy(true);
      setError(null);
      try {
        await api('POST', '/api/consents', { cardId: card.id, appName: APP_NAME, developer: DEVELOPER });
        setApprovedAt(new Date().toLocaleString('ja-JP'));
        setStep('approved');
      } catch (e) {
        setError(errorMessage(e));
      } finally {
        setBusy(false);
      }
    };

    return shell(
      <>
        <PageTop onBack={() => setStep('select')} label="カードを選び直す" />

        <div className="relative overflow-hidden rounded-b-[36px] bg-gradient-to-b from-m3-primaryContainer via-m3-surfaceContainerLowest to-m3-surface px-6 pb-9 pt-6">
          <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-m3-primary/10" />
          <div className="absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-m3-secondary/10" />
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

        <div className="flex flex-1 flex-col gap-6 px-6 pb-40 pt-6">
          <AppInfoCard />

          <section className="space-y-3">
            <div className="px-1 text-[13px] font-bold text-m3-onSurfaceVariant">許可する項目</div>
            <div className="divide-y divide-m3-outlineVariant/40 overflow-hidden rounded-[24px] border border-m3-outlineVariant/60 bg-m3-surfaceContainerLowest">
              {permissions.map((p) => (
                <div key={p.label} className="flex items-center gap-3.5 px-4 py-3.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-m3-primaryContainer text-sm text-m3-onPrimaryContainer">
                    <i className={p.icon} />
                  </div>
                  <div className="flex-1 text-[13px] text-m3-onSurfaceVariant">{p.label}</div>
                  <div className="break-all text-right font-mono text-[13px] font-semibold">{p.value}</div>
                </div>
              ))}
            </div>
          </section>

          <section className="space-y-3">
            <div className="px-1 text-[13px] font-bold text-m3-onSurfaceVariant">注意事項</div>
            <div className="flex gap-3 rounded-[24px] bg-m3-surfaceContainerLow p-4">
              <i className="fa-solid fa-circle-info mt-0.5 text-m3-primary" />
              <p className="text-[13px] leading-relaxed text-m3-onSurfaceVariant">
                許可すると、このアプリは上記の項目を読み取れるようになります。信頼できるアプリにのみ許可してください。許可は設定の「外部連携」からいつでも取り消せます。
              </p>
            </div>
            {!usable && (
              <p className="px-1 text-[12px] font-medium text-m3-error">
                このカードは現在「{cardStateLabel(card)}」のため、許可できません。
              </p>
            )}
            {error && <p className="px-1 text-[12px] font-medium text-m3-error">{error}</p>}
          </section>
        </div>

        <div
          className="fixed inset-x-0 bottom-0 border-t border-m3-outlineVariant/50 bg-white/95 shadow-[0_-8px_24px_rgba(4,30,73,0.08)] backdrop-blur-md"
          style={{ paddingBottom: 'calc(16px + env(safe-area-inset-bottom, 0px))' }}
        >
          <div className="mx-auto grid max-w-[520px] grid-cols-2 gap-3 px-6 pt-4">
            <button
              type="button"
              onClick={() => setStep('denied')}
              className="m3-ripple-host rounded-full border border-m3-outline bg-white py-3.5 text-[14px] font-semibold text-m3-primary hover:bg-m3-surfaceContainerLow"
            >
              しない
            </button>
            <button
              type="button"
              disabled={!usable || busy}
              onClick={() => void approve()}
              className="m3-ripple-host rounded-full bg-m3-primary py-3.5 text-[14px] font-semibold text-m3-onPrimary shadow-md hover:brightness-105 disabled:opacity-50"
            >
              {busy ? '送信中…' : '許可する'}
            </button>
          </div>
        </div>
      </>,
    );
  }

  // ③ 完了
  if (step === 'approved') {
    return shell(
      <div className="flex flex-1 flex-col items-center justify-center gap-7 px-6 py-10 text-center">
        <SuccessMark size={112} />
        <div className="m3-fade-up space-y-2" style={{ animationDelay: '380ms' }}>
          <div className="text-[26px] font-bold">認証完了</div>
          <div className="text-[13px] text-m3-onSurfaceVariant">{APP_NAME}と情報を共有しました</div>
        </div>
        <div
          className="m3-fade-up w-full max-w-[360px] space-y-3 rounded-[24px] border border-m3-outlineVariant/60 bg-m3-surfaceContainerLowest p-5 text-left text-[13px] shadow-sm"
          style={{ animationDelay: '520ms' }}
        >
          <div className="flex justify-between gap-4">
            <span className="text-m3-onSurfaceVariant">カード</span>
            <span className="font-mono font-semibold">{card.id}</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-m3-onSurfaceVariant">共有先</span>
            <span className="font-semibold">{APP_NAME}</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-m3-onSurfaceVariant">許可日時</span>
            <span className="font-mono">{approvedAt}</span>
          </div>
        </div>
        <div className="m3-fade-up w-full max-w-[360px]" style={{ animationDelay: '680ms' }}>
          {backToSettings}
        </div>
      </div>,
    );
  }

  // ④ 許可しなかった
  return shell(
    <div className="flex flex-1 flex-col items-center justify-center gap-6 px-6 py-10 m3-view-enter">
      <div className="w-full space-y-5 rounded-[28px] border border-m3-outlineVariant/60 bg-m3-surfaceContainerLowest p-6 text-center shadow-sm">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-m3-surfaceContainerHighest text-3xl text-m3-onSurfaceVariant">
          <i className="fa-solid fa-xmark" />
        </div>
        <div className="space-y-1.5">
          <div className="text-[22px] font-bold">許可しませんでした</div>
          <div className="text-[13px] text-m3-onSurfaceVariant">{APP_NAME}には情報を共有していません。</div>
        </div>
      </div>
      <div className="w-full">{backToSettings}</div>
    </div>,
  );
}
