import { useState } from 'react';
import { PinPad } from '../pin/PinPad';
import { PIN_LENGTH } from '../../constants/app';
import { api, errorMessage } from '../../lib/api';
import { useFeedback } from '../../hooks/useFeedback';
import { notify } from '../../lib/snackbar';

type Stage = 'current' | 'new' | 'confirm';

interface PinChangeFlowProps {
  cardId: string;
  hasPin: boolean;
  onDone: () => void;
  onCancel: () => void;
}

/** PINの設定・変更（現在のPIN → 新しいPIN → 確認） */
export function PinChangeFlow({ cardId, hasPin, onDone, onCancel }: PinChangeFlowProps) {
  const feedback = useFeedback();
  const [stage, setStage] = useState<Stage>(hasPin ? 'current' : 'new');
  const [currentPin, setCurrentPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [value, setValue] = useState('');
  const [error, setError] = useState('');
  const [shakeKey, setShakeKey] = useState(0);
  const [busy, setBusy] = useState(false);

  const fail = (message: string) => {
    feedback('err');
    setError(message);
    setShakeKey((k) => k + 1);
    setValue('');
  };

  const save = async (pin: string) => {
    setBusy(true);
    try {
      await api('PUT', `/api/cards/${cardId}/pin`, hasPin ? { pin, currentPin } : { pin });
      feedback('ok');
      notify(hasPin ? 'PINを変更しました' : 'PINを設定しました', 'ok');
      onDone();
    } catch (e) {
      setBusy(false);
      setStage(hasPin ? 'current' : 'new');
      fail(errorMessage(e));
    }
  };

  const complete = (entered: string) => {
    if (stage === 'current') {
      setCurrentPin(entered);
      setValue('');
      setStage('new');
    } else if (stage === 'new') {
      setNewPin(entered);
      setValue('');
      setStage('confirm');
    } else {
      if (entered !== newPin) {
        setNewPin('');
        setStage('new');
        fail('PINが一致しません。新しいPINを入力し直してください');
        return;
      }
      void save(entered);
    }
  };

  const handleChange = (next: string) => {
    setError('');
    setValue(next);
    if (next.length === PIN_LENGTH && !busy) {
      window.setTimeout(() => complete(next), 160);
    }
  };

  const title =
    stage === 'current' ? '現在のPINを入力' : stage === 'new' ? (hasPin ? '新しいPINを入力' : '4桁のPINを設定') : '確認のため再入力';

  return (
    <div className="space-y-4">
      <div className="text-center text-[16px] font-bold text-m3-onSurface">{title}</div>
      <PinPad value={value} onChange={handleChange} error={error} shakeKey={shakeKey} disabled={busy} />
      <div className="flex justify-center">
        <button
          type="button"
          onClick={onCancel}
          className="m3-ripple-host rounded-full px-5 py-2 text-[13px] font-semibold text-m3-primary hover:bg-m3-primary/10"
        >
          キャンセル
        </button>
      </div>
    </div>
  );
}
