import { useState } from 'react';
import { api, errorMessage } from '../lib/api';
import type { TemplateDesign } from '../lib/types';

interface VerifyResult {
  valid: boolean;
  status?: string;
  expired?: boolean;
  userId?: string;
  design?: TemplateDesign;
}

export function VerifyPage() {
  const [qr, setQr] = useState('');
  const [result, setResult] = useState<VerifyResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const check = async () => {
    setError(null);
    setResult(null);
    try {
      setResult(await api<VerifyResult>('POST', '/api/admin/cards/verify', { qr: qr.trim() }));
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  return (
    <section className="panel narrow">
      <h2>QR検証</h2>
      <p className="muted small">カードのQRの内容（PSQ1.で始まる文字列）を貼り付けて確認します。</p>
      <div className="stack" style={{ marginTop: 12 }}>
        <textarea rows={4} value={qr} onChange={(e) => setQr(e.target.value)} placeholder="PSQ1.xxxxx.xxxxx" />
        <div className="row">
          <button onClick={check} disabled={!qr.trim()}>
            検証
          </button>
        </div>
      </div>
      {error && <p className="error">{error}</p>}
      {result && (
        <div className={`verify ${result.valid ? 'verify--ok' : 'verify--ng'}`}>
          {result.valid ? (
            <>
              <strong>有効なカードです</strong>
              <p>ユーザー: {result.userId}</p>
              <p>デザイン: {result.design?.title}</p>
            </>
          ) : (
            <>
              <strong>無効なカードです</strong>
              {result.status && <p>状態: {result.status}</p>}
              {result.expired && <p>期限切れ</p>}
            </>
          )}
        </div>
      )}
    </section>
  );
}
