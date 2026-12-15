import { useNavigate } from 'react-router-dom';

export function OfflineNotice() {
  const navigate = useNavigate();
  return (
    <div className="my-auto p-8 rounded-[28px] bg-m3-surfaceContainerLow text-center space-y-4 m3-view-enter">
      <div className="w-14 h-14 rounded-full bg-m3-secondaryContainer text-m3-onSecondaryContainer flex items-center justify-center text-xl mx-auto">
        <i className="fa-solid fa-wifi" />
      </div>
      <div className="text-[16px] font-bold text-m3-onSurface">オンラインに復帰してください</div>
      <div className="text-[12px] text-m3-onSurfaceVariant leading-relaxed">
        この画面はインターネットに接続したときのみ利用できます。
        <br />
        ホームでは、保存済みのカードを表示できます。
      </div>
      <button
        type="button"
        onClick={() => navigate('/home')}
        className="m3-ripple-host px-6 py-2.5 rounded-full bg-m3-primary text-m3-onPrimary text-[13px] font-semibold"
      >
        ホームへ
      </button>
    </div>
  );
}
