import { useFeedback } from '../../hooks/useFeedback';
import { useAppStore } from '../../store/AppContext';
import { BrandMenu } from './BrandMenu';

export function AppHeader() {
  const { state, dispatch } = useAppStore();
  const feedback = useFeedback();
  const soundOn = state.settings.sound;

  const toggleSound = () => {
    if (soundOn) feedback('tap');
    dispatch({ type: 'settings/set', key: 'sound', value: !soundOn });
  };

  return (
    <header className="app-header">
      <div className="app-header-inner">
        <BrandMenu />
        <button
          type="button"
          onClick={toggleSound}
          aria-label="サウンド切替"
          className="m3-ripple-host w-10 h-10 rounded-full text-m3-onSurfaceVariant hover:bg-m3-onSurface/5 flex items-center justify-center text-sm"
        >
          <i className={soundOn ? 'fa-solid fa-volume-high' : 'fa-solid fa-volume-xmark'} />
        </button>
      </div>
    </header>
  );
}
