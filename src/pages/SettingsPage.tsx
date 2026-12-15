import { PageHeader } from '../components/common/PageHeader';
import { CardManagement } from '../components/settings/CardManagement';
import { Switch } from '../components/common/Switch';
import { enableGyro } from '../lib/gyro';
import { notify } from '../lib/snackbar';
import { useAppStore } from '../store/AppContext';
import type { SettingKey } from '../types';

const ITEMS: { key: SettingKey; title: string; description: string; icon: string; tone: string }[] = [
  {
    key: 'gyro',
    title: 'ジャイロ連動',
    description: '端末を傾けてカードを動かします',
    icon: 'fa-solid fa-mobile-screen-button',
    tone: 'bg-m3-primaryContainer text-m3-onPrimaryContainer',
  },
  {
    key: 'sound',
    title: '効果音',
    description: '操作時のサウンドを鳴らします',
    icon: 'fa-solid fa-volume-high',
    tone: 'bg-m3-secondaryContainer text-m3-onSecondaryContainer',
  },
  {
    key: 'haptic',
    title: '振動',
    description: 'PIN入力時に振動します（対応端末のみ）',
    icon: 'fa-solid fa-hand-pointer',
    tone: 'bg-m3-surfaceContainerHigh text-m3-onSurfaceVariant',
  },
];

export function SettingsPage() {
  const { state, dispatch } = useAppStore();

  const update = async (key: SettingKey, value: boolean) => {
    // iOS はジャイロの許可がユーザー操作直後に必要なため、先に許可を取る
    if (key === 'gyro' && value) {
      const ok = await enableGyro();
      if (!ok) {
        notify('ジャイロの使用が許可されませんでした', 'err');
        return;
      }
    }
    dispatch({ type: 'settings/set', key, value });
  };

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title="設定" />

      <div className="text-[12px] font-semibold text-m3-onSurfaceVariant px-1">表示・操作</div>
      <div className="rounded-[24px] bg-m3-surfaceContainerLow overflow-hidden divide-y divide-m3-outlineVariant/40">
        {ITEMS.map((item) => (
          <div key={item.key} className="flex items-center justify-between gap-3 px-4 py-3.5">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm shrink-0 ${item.tone}`}>
                <i className={item.icon} />
              </div>
              <div className="min-w-0">
                <div className="text-[14px] font-semibold text-m3-onSurface">{item.title}</div>
                <div className="text-[12px] text-m3-onSurfaceVariant">{item.description}</div>
              </div>
            </div>
            <Switch
              label={item.title}
              checked={state.settings[item.key]}
              onChange={(next) => void update(item.key, next)}
            />
          </div>
        ))}
      </div>

      <CardManagement />

      <div className="text-[12px] font-semibold text-m3-onSurfaceVariant px-1 pt-2">アプリ情報</div>
      <div className="rounded-[24px] bg-m3-surfaceContainerLow overflow-hidden divide-y divide-m3-outlineVariant/40">
        <div className="flex items-center justify-between px-4 py-3.5 text-[14px]">
          <span className="text-m3-onSurface">バージョン</span>
          <span className="font-mono text-[12px] text-m3-onSurfaceVariant">1.2.0</span>
        </div>
        <div className="flex items-center justify-between px-4 py-3.5 text-[14px]">
          <span className="text-m3-onSurface">登録カード数</span>
          <span className="font-mono text-[12px] text-m3-onSurfaceVariant">{state.cards.length} 枚</span>
        </div>
      </div>
    </div>
  );
}
