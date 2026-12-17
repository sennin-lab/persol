import { useNavigate } from 'react-router-dom';
import { PageHeader } from '../components/common/PageHeader';
import { Switch } from '../components/common/Switch';
import { CardManagement } from '../components/settings/CardManagement';
import { ExternalLinks } from '../components/settings/ExternalLinks';
import { enableGyro } from '../lib/gyro';
import { startDemoOAuth } from '../lib/oauthClient';
import { notify } from '../lib/snackbar';
import { useAppStore } from '../store/AppContext';
import type { SettingKey } from '../types';

interface SettingItem {
  key: SettingKey;
  title: string;
  description: string;
  icon: string;
  tone: string;
}

const DISPLAY_ITEMS: SettingItem[] = [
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
  {
    key: 'hideSwitcher',
    title: '選択インジケーターを非表示',
    description: 'ホームのカード切替の目印とヒントを隠します',
    icon: 'fa-solid fa-eye-slash',
    tone: 'bg-m3-surfaceContainerHigh text-m3-onSurfaceVariant',
  },
  {
    key: 'liquidGlass',
    title: 'Liquid Glass デザイン',
    description: 'ガラス調の質感と、流れる光の背景で表示します',
    icon: 'fa-solid fa-droplet',
    tone: 'bg-m3-primaryContainer text-m3-onPrimaryContainer',
  },
];

const BETA_ITEM: SettingItem = {
  key: 'beta',
  title: 'ベータ版機能を許可',
  description: '試験的な機能を表示します',
  icon: 'fa-solid fa-flask',
  tone: 'bg-m3-secondaryContainer text-m3-onSecondaryContainer',
};

export function SettingsPage() {
  const { state, dispatch } = useAppStore();
  const navigate = useNavigate();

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

  const renderRow = (item: SettingItem) => (
    <div key={item.key} className="flex items-center justify-between gap-3 px-4 py-3.5">
      <div className="flex min-w-0 items-center gap-3.5">
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm ${item.tone}`}>
          <i className={item.icon} />
        </div>
        <div className="min-w-0">
          <div className="text-[14px] font-semibold text-m3-onSurface">{item.title}</div>
          <div className="text-[12px] text-m3-onSurfaceVariant">{item.description}</div>
        </div>
      </div>
      <Switch label={item.title} checked={state.settings[item.key]} onChange={(next) => void update(item.key, next)} />
    </div>
  );

  return (
    <div className="stagger flex flex-col gap-4">
      <PageHeader title="設定" />

      <div className="px-1 text-[12px] font-semibold text-m3-onSurfaceVariant">表示・操作</div>
      <div className="divide-y divide-m3-outlineVariant/40 overflow-hidden rounded-[24px] bg-m3-surfaceContainerLow">
        {DISPLAY_ITEMS.map(renderRow)}
      </div>

      <CardManagement />
      <ExternalLinks />

      <div className="px-1 pt-2 text-[12px] font-semibold text-m3-onSurfaceVariant">ベータ版</div>
      <div className="divide-y divide-m3-outlineVariant/40 overflow-hidden rounded-[24px] bg-m3-surfaceContainerLow">
        {renderRow(BETA_ITEM)}
        {state.settings.beta && (
          <button
            type="button"
            onClick={() => void startDemoOAuth(navigate).then((err) => err && notify(err, 'err'))}
            className="m3-ripple-host flex w-full items-center justify-between px-4 py-3.5 text-left hover:bg-m3-surfaceContainer"
          >
            <span className="flex items-center gap-3 text-[14px] font-semibold text-m3-onSurface">
              <i className="fa-solid fa-key w-4 text-center text-m3-primary" />
              外部連携を体験
            </span>
            <i className="fa-solid fa-chevron-right text-xs text-m3-outline" />
          </button>
        )}
      </div>

      <div className="px-1 pt-2 text-[12px] font-semibold text-m3-onSurfaceVariant">アプリ情報</div>
      <div className="divide-y divide-m3-outlineVariant/40 overflow-hidden rounded-[24px] bg-m3-surfaceContainerLow">
        <div className="flex items-center justify-between px-4 py-3.5 text-[14px]">
          <span className="text-m3-onSurface">バージョン</span>
          <span className="font-mono text-[12px] text-m3-onSurfaceVariant">2.0.0</span>
        </div>
        <div className="flex items-center justify-between px-4 py-3.5 text-[14px]">
          <span className="text-m3-onSurface">ウォレットのカード</span>
          <span className="font-mono text-[12px] text-m3-onSurfaceVariant">{state.cards.length} 枚</span>
        </div>
      </div>
    </div>
  );
}
