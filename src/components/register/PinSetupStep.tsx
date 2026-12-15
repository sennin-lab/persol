import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PinPad } from '../pin/PinPad';
import { PIN_LENGTH } from '../../constants/app';
import { useFeedback } from '../../hooks/useFeedback';
import { cardSubtitle } from '../../lib/format';
import { notify } from '../../lib/snackbar';
import { useAppStore } from '../../store/AppContext';
import type { AccessPass } from '../../types';

interface PinSetupStepProps {
  pass: AccessPass;
  onBack: () => void;
}

export function PinSetupStep({ pass, onBack }: PinSetupStepProps) {
  const { dispatch } = useAppStore();
  const feedback = useFeedback();
  const navigate = useNavigate();

  const [stage, setStage] = useState<'first' | 'confirm'>('first');
  const [firstPin, setFirstPin] = useState('');
  const [value, setValue] = useState('');
  const [error, setError] = useState('');
  const [shakeKey, setShakeKey] = useState(0);

  const complete = (pin: string) => {
    if (stage === 'first') {
      setFirstPin(pin);
      setValue('');
      setStage('confirm');
      return;
    }

    if (pin === firstPin) {
      feedback('ok');
      dispatch({
        type: 'card/add',
        card: {
          ...pass,
          key: `card-${Date.now()}`,
          pin,
          failedAttempts: 0,
          locked: false,
          flipped: false,
          suspended: false,
        },
      });
      notify('カードを登録しました', 'ok');
      navigate('/home');
      return;
    }

    feedback('err');
    setError('PINが一致しません。最初から再入力してください');
    setShakeKey((k) => k + 1);
    setStage('first');
    setFirstPin('');
    setValue('');
  };

  const handleChange = (next: string) => {
    setError('');
    setValue(next);
    if (next.length === PIN_LENGTH) {
      window.setTimeout(() => complete(next), 160);
    }
  };

  return (
    <div className="space-y-4">
      <div className="px-4 py-3 rounded-[20px] bg-m3-surfaceContainerLow flex items-center justify-between gap-2">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-full bg-m3-secondaryContainer text-m3-onSecondaryContainer flex items-center justify-center shrink-0">
            <i className="fa-solid fa-user" />
          </div>
          <div className="truncate">
            <div className="text-[14px] font-bold text-m3-onSurface truncate">{pass.id}</div>
            <div className="text-[11px] text-m3-onSurfaceVariant truncate">
              {pass.title} / {cardSubtitle(pass)}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={onBack}
          className="m3-ripple-host px-3 py-1.5 rounded-full text-[12px] font-semibold text-m3-onSurfaceVariant hover:bg-m3-surfaceContainer shrink-0"
        >
          やり直し
        </button>
      </div>

      <div className="text-center text-[16px] font-bold text-m3-onSurface">
        {stage === 'first' ? '4桁のPINを設定' : '確認のため再入力'}
      </div>

      <PinPad value={value} onChange={handleChange} error={error} shakeKey={shakeKey} />
    </div>
  );
}
