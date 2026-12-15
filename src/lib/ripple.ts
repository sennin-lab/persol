/** M3 風のリップル（クリック位置から広がる波紋） */
export function spawnRipple(host: HTMLElement, clientX?: number, clientY?: number): void {
  const rect = host.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height);
  const wave = document.createElement('span');
  wave.className = 'm3-ripple-wave';
  wave.style.width = `${size}px`;
  wave.style.height = `${size}px`;

  const x = (clientX ? clientX - rect.left : rect.width / 2) - size / 2;
  const y = (clientY ? clientY - rect.top : rect.height / 2) - size / 2;
  wave.style.left = `${x}px`;
  wave.style.top = `${y}px`;

  host.appendChild(wave);
  window.setTimeout(() => wave.remove(), 500);
}
