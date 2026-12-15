import { PageHeader } from '../components/common/PageHeader';
import { useFeedback } from '../hooks/useFeedback';
import { notify } from '../lib/snackbar';
import { useAppStore } from '../store/AppContext';

const MENU = [
  { label: 'プロフィールを編集', icon: 'fa-solid fa-pen' },
  { label: '2段階認証を設定', icon: 'fa-solid fa-shield-halved' },
  { label: 'パスワードを変更', icon: 'fa-solid fa-key' },
];

export function AccountPage() {
  const { state } = useAppStore();
  const feedback = useFeedback();

  const mock = (label: string) => {
    feedback('tap');
    notify(`${label}はモックアップのため準備中です`);
  };

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title="アカウント" />

      <div className="self-start inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-m3-secondaryContainer text-m3-onSecondaryContainer text-[11px] font-semibold">
        <i className="fa-solid fa-flask" />
        モックアップ（未接続）
      </div>

      <div className="p-6 rounded-[28px] bg-m3-surfaceContainerLow flex flex-col items-center gap-3 text-center">
        <div className="w-20 h-20 rounded-full bg-m3-primaryContainer text-m3-onPrimaryContainer flex items-center justify-center text-3xl font-bold">
          S
        </div>
        <div>
          <div className="text-[18px] font-bold text-m3-onSurface">sennin_sugar</div>
          <div className="font-mono text-[12px] text-m3-onSurfaceVariant">x•••••@gmail.com</div>
        </div>
        <span className="inline-flex items-center px-3 py-1 rounded-full bg-m3-primary text-m3-onPrimary text-[11px] font-semibold">
          スタンダード
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <div className="p-4 rounded-[20px] bg-m3-surfaceContainerLowest border border-m3-outlineVariant/50">
          <div className="text-[11px] text-m3-onSurfaceVariant">登録カード数</div>
          <div className="text-[22px] font-bold text-m3-onSurface mt-1">{state.cards.length}</div>
        </div>
        <div className="p-4 rounded-[20px] bg-m3-surfaceContainerLowest border border-m3-outlineVariant/50">
          <div className="text-[11px] text-m3-onSurfaceVariant">本人認証の成功回数</div>
          <div className="text-[22px] font-bold text-m3-onSurface mt-1">{state.authSuccessCount}</div>
        </div>
      </div>

      <div className="text-[12px] font-semibold text-m3-onSurfaceVariant px-1">基本情報</div>
      <div className="rounded-[24px] bg-m3-surfaceContainerLow overflow-hidden divide-y divide-m3-outlineVariant/40">
        <div className="flex items-center justify-between px-4 py-3.5 text-[14px]">
          <span className="text-m3-onSurfaceVariant">表示名</span>
          <span className="font-semibold text-m3-onSurface">sennin_sugar</span>
        </div>
        <div className="flex items-center justify-between px-4 py-3.5 text-[14px]">
          <span className="text-m3-onSurfaceVariant">ユーザーID</span>
          <span className="font-mono text-[12px] text-m3-onSurface">SS-000123</span>
        </div>
        <div className="flex items-center justify-between px-4 py-3.5 text-[14px]">
          <span className="text-m3-onSurfaceVariant">2段階認証</span>
          <span className="text-[12px] font-semibold text-m3-onSurfaceVariant">オフ</span>
        </div>
      </div>

      <div className="rounded-[24px] bg-m3-surfaceContainerLow overflow-hidden divide-y divide-m3-outlineVariant/40">
        {MENU.map((item) => (
          <button
            key={item.label}
            type="button"
            onClick={() => mock(item.label)}
            className="m3-ripple-host w-full flex items-center justify-between px-4 py-3.5 hover:bg-m3-surfaceContainer text-left"
          >
            <span className="flex items-center gap-3 text-[14px] font-semibold text-m3-onSurface">
              <i className={`${item.icon} text-m3-primary w-4 text-center`} />
              {item.label}
            </span>
            <i className="fa-solid fa-chevron-right text-m3-outline text-xs" />
          </button>
        ))}
      </div>
    </div>
  );
}
