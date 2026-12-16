/** Liquid Glass の背景：淡い光の塊がゆっくり流れ、上にグレインを重ねる */
export function LiquidBackdrop() {
  return (
    <div aria-hidden="true" className="lg-backdrop">
      <span className="lg-blob lg-blob-1" />
      <span className="lg-blob lg-blob-2" />
      <span className="lg-blob lg-blob-3" />
      <span className="lg-blob lg-blob-4" />
      <span className="lg-grain" />
    </div>
  );
}
