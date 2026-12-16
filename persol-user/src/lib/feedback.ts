import * as Tone from 'tone';
import type { Feedback } from '../types';

let synth: Tone.Synth | null = null;

/** 効果音（Tone.js）。音が鳴らない環境では何もしない */
export async function playTone(feedback: Feedback): Promise<void> {
  try {
    if (Tone.getContext().state !== 'running') await Tone.start();
    synth ??= new Tone.Synth({
      oscillator: { type: 'sine' },
      envelope: { attack: 0.004, decay: 0.06, sustain: 0, release: 0.06 },
    }).toDestination();

    const now = Tone.now();
    switch (feedback) {
      case 'tap':
      case 'key':
        synth.triggerAttackRelease('C6', '32n', now);
        break;
      case 'flip':
        synth.triggerAttackRelease('A5', '32n', now);
        break;
      case 'scan':
        synth.triggerAttackRelease('G5', '16n', now);
        synth.triggerAttackRelease('C6', '16n', now + 0.08);
        break;
      case 'ok':
        synth.triggerAttackRelease('E5', '16n', now);
        synth.triggerAttackRelease('G5', '16n', now + 0.07);
        synth.triggerAttackRelease('C6', '8n', now + 0.14);
        break;
      case 'err':
        synth.triggerAttackRelease('D3', '16n', now);
        synth.triggerAttackRelease('B2', '8n', now + 0.09);
        break;
    }
  } catch {
    /* 音声が使えない環境は無視 */
  }
}

const VIBRATION: Partial<Record<Feedback, number | number[]>> = {
  key: 8,
  err: [30, 40, 30],
};

export function vibrate(feedback: Feedback): void {
  const pattern = VIBRATION[feedback];
  if (pattern !== undefined && 'vibrate' in navigator) {
    navigator.vibrate(pattern);
  }
}
