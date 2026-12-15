import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CardListItem } from '../components/card/CardListItem';
import { SuccessMark } from '../components/common/SuccessMark';
import { useAppStore } from '../store/AppContext';

const APP_NAME = 'サンプル連携アプリ';
const DEVELOPER = 'example-dev';

const DEVELOPER_DETAILS = [
  { label: '連絡先', value: 'support@example.com' },
  { label: 'ウェブサイト', value: 'example.com' },
  { label: '公開日', value: '2026/11/01' },
  { label: '要求の種類', value: 'カード情報の読み取りのみ' },
];

type Step = 'select' | 'consent' | 'approved' | 'denied';

function AppBadge({ letter, tone }: { letter: string; tone: string }) {
  return (
    <div className={`w-16 h-16 rounded-[20px] flex items-center justify-center text-[24px] font-bold shadow-md ${tone}`}>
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
        className="m3-ripple-host inline-flex items-center gap-2 px-3 py-2 rounded-full text-[13px] font-semibold text-m3-primary hover:bg-m3-primary/10"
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
  const bodyRef = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState(0);

  // 中身の実際の高さを測り、0 ↔ その高さ で伸縮させる
  useEffect(() => {
    const el = bodyRef.current;
    if (!el) return;
    setHeight(open ? el.scrollHeight : 0);
  }, [open]);

  return (
    <div className="rounded-[24px] border border-m3-outlineVariant/60 bg-m3-surfaceContainerLowest shadow-sm overflow-hidden">
      <div className="flex items-center gap-4 p-4">
        <div className="w-12 h-12 rounded-2xl bg-m3-secondaryContainer text-m3-onSecondaryContainer flex items-center justify-center text-[18px] font-bold shrink-0">
          S
        </div>
        <div className="min-w-0 flex-1 text-[15px] font-bold truncate">{APP_NAME}</div>
      </div>

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="w-full flex items-center justify-between gap-3 border-t border-m3-outlineVariant/40 px-4 py-3.5 text-left hover:bg-m3-surfaceContainerLow transition-colors"
      >
        <span className="flex items-center gap-2 text-[13px]">
          <span className="text-m3-onSurfaceVariant">開発者</span>
          <span className="font-semibold">{DEVELOPER}</span>
          <i className="fa-solid fa-circle-check text-m3-primary text-[11px]" />
        </span>
        <i
          className={`fa-solid fa-chevron-down text-xs text-m3-onSurfaceVariant transition-transform duration-300 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      <div
        style={{
          height,
          opacity: open ? 1 : 0,
          overflow: 'hidden',
          transition: 'height 0.36s var(--m3-motion-emphasized), opacity 0.3s var(--m3-motion-standard)',
        }}
      >
        <div ref={bodyRef}>
          <dl className="space-y-2.5 px-4 pb-4 pt-1 text-[13px]">
            {DEVELOPER_DETAILS.map((d) => (
              <div key={d.label} className="flex justify-between gap-4">
                <dt className="text-m3-onSurfaceVariant shrink-0">{d.label}</dt>
                <dd className="text-right font-medium break-all">{d.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  );
}

export function OAuthPage() {
  const { state } = useAppStore();
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>('select');
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [approvedAt, setApprovedAt] = useState('');

  const card = state.cards.find((c) => c.key === selectedKey) ?? null;

  const backToSettings = (
    <button
      type="button"
      onClick={() => navigate('/settings')}
      className="w-full py-3.5 rounded-full bg-m3-primary text-m3-onPrimary text-[14px] font-semibold shadow-md hover:brightness-105"
    >
      設定に戻る
    </button>
  );

  const shell = (children: React.ReactNode) => (
    <div className="fixed inset-0 overflow-y-auto bg-m3-surface" style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}>
      <div className="mx-auto max-w-[520px] min-h-full flex flex-col text-m3-onSurface">{children}</div>
    </div>
  );

  // カードが1枚もない
  if (state.cards.length === 0) {
    return shell(
      <div className="flex-1 flex flex-col items-center justify-center gap-5 px-6 py-10 text-center">
        <div className="w-16 h-16 rounded-full bg-m3-surfaceContainerHigh flex items-center justify-center text-2xl text-m3-onSurfaceVariant">
          <i className="fa-solid fa-id-card" />
        </div>
        <div className="text-[18px] font-bold">連携するカードがありません</div>
        <div className="text-[13px] text-m3-onSurfaceVariant">先にカードを登録してください。</div>
        <div className="w-full max-w-[280px]">{backToSettings}</div>
      </div>,
    );
  }

  // ① どのカードで認証するか
  if (step === 'select' || !card) {
    return shell(
      <>
        <PageTop onBack={() => navigate('/settings')} label="設定に戻る" />
        <div className="flex-1 flex flex-col gap-6 px-6 pt-4 pb-10">
          <div className="space-y-2 text-center pt-2">
            <div className="text-[13px] font-semibold text-m3-primary">persol</div>
            <h1 className="text-[22px] font-bold tracking-tight">どのカードで認証しますか？</h1>
            <p className="text-[13px] text-m3-onSurfaceVariant">連携に使うカードを選んでください</p>
          </div>
          <div className="space-y-2.5">
            {state.cards.map((c) => (
              <CardListItem
                key={c.key}
                card={c}
                selected={false}
                onClick={() => {
                  setSelectedKey(c.key);
                  setStep('consent');
                }}
                trailing={<i className="fa-solid fa-chevron-right text-xs opacity-60 shrink-0 ml-2" />}
              />
            ))}
          </div>
        </div>
      </>,
    );
  }

  // ② 許可の確認
  if (step === 'consent') {
    const permissions = [
      { icon: 'fa-solid fa-id-badge', label: '認証番号', value: card.id },
      { icon: 'fa-solid fa-calendar-days', label: '有効期限', value: card.exp || '指定なし' },
      { icon: 'fa-solid fa-building', label: '発行会社', value: card.company },
    ];
    return shell(
      <>
        <PageTop onBack={() => setStep('select')} label="カードを選び直す" />

        <div className="relative overflow-hidden rounded-b-[36px] bg-gradient-to-b from-m3-primaryContainer via-m3-surfaceContainerLowest to-m3-surface px-6 pt-6 pb-9">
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
          <AppInfoCard />

          <section className="space-y-3">
            <div className="px-1 text-[13px] font-bold text-m3-onSurfaceVariant">許可する項目</div>
            <div className="rounded-[24px] border border-m3-outlineVariant/60 bg-m3-surfaceContainerLowest divide-y divide-m3-outlineVariant/40 overflow-hidden">
              {permissions.map((p) => (
                <div key={p.label} className="flex items-center gap-3.5 px-4 py-3.5">
                  <div className="w-9 h-9 rounded-full bg-m3-primaryContainer text-m3-onPrimaryContainer flex items-center justify-center text-sm shrink-0">
                    <i className={p.icon} />
                  </div>
                  <div className="flex-1 text-[13px] text-m3-onSurfaceVariant">{p.label}</div>
                  <div className="font-mono text-[13px] font-semibold text-right break-all">{p.value}</div>
                </div>
              ))}
            </div>
          </section>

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

        <div
          className="fixed inset-x-0 bottom-0 border-t border-m3-outlineVariant/50 bg-white/95 backdrop-blur-md shadow-[0_-8px_24px_rgba(4,30,73,0.08)]"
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
              onClick={() => {
                setApprovedAt(new Date().toLocaleString('ja-JP'));
                setStep('approved');
              }}
              className="m3-ripple-host py-3.5 rounded-full bg-m3-primary text-m3-onPrimary text-[14px] font-semibold shadow-md hover:brightness-105"
            >
              許可する
            </button>
          </div>
        </div>
      </>,
    );
  }

  // ③ 完了（トークンは表示しない）
  if (step === 'approved') {
    return shell(
      <div className="flex-1 flex flex-col items-center justify-center gap-7 px-6 py-10 text-center">
        <SuccessMark size={112} />
        <div className="space-y-2 m3-fade-up" style={{ animationDelay: '380ms' }}>
          <div className="text-[26px] font-bold">認証完了</div>
          <div className="text-[13px] text-m3-onSurfaceVariant">{APP_NAME}と情報を共有しました</div>
        </div>
        <div
          className="w-full max-w-[360px] rounded-[24px] border border-m3-outlineVariant/60 bg-m3-surfaceContainerLowest p-5 space-y-3 text-left text-[13px] shadow-sm m3-fade-up"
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
            <span className="text-m3-onSurfaceVariant">認証日時</span>
            <span className="font-mono">{approvedAt}</span>
          </div>
        </div>
        <div className="w-full max-w-[360px] m3-fade-up" style={{ animationDelay: '680ms' }}>
          {backToSettings}
        </div>
      </div>,
    );
  }

  // ④ 許可しなかった
  return shell(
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
      <div className="w-full">{backToSettings}</div>
    </div>,
  );
}
