import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertDialog } from '../components/common/AlertDialog';
import { PinSetupStep } from '../components/register/PinSetupStep';
import { ScanStep } from '../components/register/ScanStep';
import { useFeedback } from '../hooks/useFeedback';
import { api, errorMessage } from '../lib/api';
import { fmtDate } from '../lib/format';
import { parseCardQr } from '../lib/passParser';
import { notify } from '../lib/snackbar';
import { syncCards } from '../lib/sync';
import { useAppStore } from '../store/AppContext';
import type { ServerCard } from '../types';

function StepChips({ step }: { step: 'scan' | 'pin' }) {
  const chip = (active: boolean) =>
    `inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[12px] font-semibold transition ${
      active ? 'bg-m3-primary text-m3-onPrimary' : 'bg-m3-surfaceContainer text-m3-onSurfaceVariant'
    }`;
  return (
    <div className="flex items-center justify-center gap-2">
      <span className={chip(step === 'scan')}>
        <i className="fa-solid fa-qrcode" />
        1. QR読取
      </span>
      <span className="h-[1.5px] w-4 bg-m3-outlineVariant" />
      <span className={chip(step === 'pin')}>
        <i className="fa-solid fa-key" />
        2. PIN設定
      </span>
    </div>
  );
}

/** QRを読み取って、自分のカードをウォレットに登録する */
export function RegisterPage() {
  const { state, dispatch } = useAppStore();
  const feedback = useFeedback();
  const navigate = useNavigate();
  const [step, setStep] = useState<'scan' | 'pin'>('scan');
  const [added, setAdded] = useState<ServerCard | null>(null);
  const [duplicateId, setDuplicateId] = useState<string | null>(null);
  const [duplicateOpen, setDuplicateOpen] = useState(false);
  const lastInvalid = useRef<string | null>(null);
  const busy = useRef(false);

  // 登録が済んだら、PIN設定の画面へ（PINが既にあれば、そのままホームへ）
  useEffect(() => {
    if (!added || added.hasPin) return;
    setStep('pin');
  }, [added]);

  const handleRaw = (raw: string): boolean => {
    if (busy.current || added || duplicateOpen) return false;

    const token = parseCardQr(raw);
    if (!token) {
      if (lastInvalid.current !== raw) {
        lastInvalid.current = raw;
        feedback('err');
        notify('対応していないQRコードです', 'err');
      }
      return false;
    }

    busy.current = true;
    void (async () => {
      try {
        const r = await api<{ card: ServerCard }>('POST', '/api/cards/claim', { qr: token });
        if (state.cards.some((c) => c.id === r.card.id)) {
          feedback('err');
          setDuplicateId(r.card.id);
          setDuplicateOpen(true);
          return;
        }
        feedback('scan');
        setAdded(r.card);
        await syncCards(dispatch);
        if (r.card.hasPin) {
          notify('カードを登録しました', 'ok');
          navigate('/home', { replace: true });
        }
      } catch (e) {
        feedback('err');
        notify(errorMessage(e), 'err');
      } finally {
        busy.current = false;
      }
    })();
    return false;
  };

  const reset = () => {
    setAdded(null);
    setStep('scan');
    lastInvalid.current = null;
  };

  const setPin = async (pin: string) => {
    if (!added) return;
    await api('PUT', `/api/cards/${added.id}/pin`, { pin });
    await syncCards(dispatch);
    notify('カードを登録しました', 'ok');
    navigate('/home', { replace: true });
  };

  return (
    <>
      <div className="flex flex-1 flex-col gap-3">
        <StepChips step={step} />
        {step === 'scan' || !added ? (
          <ScanStep scanning={added === null && !duplicateOpen} done={added !== null} onRaw={handleRaw} />
        ) : (
          <PinSetupStep
            summary={
              <>
                <div className="truncate text-[14px] font-bold text-m3-onSurface">{added.id}</div>
                <div className="truncate text-[11px] text-m3-onSurfaceVariant">
                  {added.design.title ?? 'カード'} · 有効期限 {added.expiresAt == null ? '指定なし' : fmtDate(added.expiresAt)}
                </div>
              </>
            }
            onSubmit={setPin}
            onBack={reset}
          />
        )}
      </div>

      <AlertDialog
        open={duplicateOpen}
        icon="fa-solid fa-triangle-exclamation"
        title="登録済みのカードです"
        confirmLabel="OK"
        onConfirm={() => {
          setDuplicateOpen(false);
          busy.current = false;
        }}
      >
        「{duplicateId}」は既にこの端末に登録されています。
        <br />
        同じカードは重ねて登録できません。
      </AlertDialog>
    </>
  );
}
