import { useNavigate } from 'react-router-dom';

export function PageHeader({ title }: { title: string }) {
  const navigate = useNavigate();
  return (
    <div className="flex items-center gap-2 pt-1 pb-1">
      <button
        type="button"
        onClick={() => navigate('/home')}
        aria-label="戻る"
        className="m3-ripple-host w-10 h-10 rounded-full hover:bg-m3-onSurface/5 flex items-center justify-center text-m3-onSurfaceVariant"
      >
        <i className="fa-solid fa-arrow-left" />
      </button>
      <span className="text-[20px] font-bold text-m3-onSurface tracking-tight">{title}</span>
    </div>
  );
}
