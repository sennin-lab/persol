import { useEffect, useState, type FormEvent } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { CardPreview } from '../components/CardPreview';
import { api, errorMessage } from '../lib/api';
import { dateToEpoch } from '../lib/time';
import type { AdminUser, Template } from '../lib/types';

interface IssueResult {
  card: { id: string; userId: string; templateId: string; status: string; issuedAt: number; expiresAt: number | null };
  qr: string;
}

export function IssuePage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [userId, setUserId] = useState('');
  const [templateId, setTemplateId] = useState('');
  const [expires, setExpires] = useState('');
  const [result, setResult] = useState<IssueResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    Promise.all([
      api<{ users: AdminUser[] }>('GET', '/api/admin/users'),
      api<{ templates: Template[] }>('GET', '/api/admin/templates'),
    ])
      .then(([u, t]) => {
        setUsers(u.users.filter((x) => !x.disabled));
        setTemplates(t.templates);
      })
      .catch((e) => setError(errorMessage(e)));
  }, []);

  const issue = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setResult(null);
    setBusy(true);
    try {
      const r = await api<IssueResult>('POST', '/api/admin/cards', {
        userId,
        templateId,
        expiresAt: dateToEpoch(expires),
      });
      setResult(r);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  // 表示するテンプレートは、発行したカードのもの（選び直しても表示は変わらない）
  const tpl = templates.find((t) => t.id === (result?.card.templateId ?? templateId));
  // 発行直後の表示は、選んだテンプレートで描く（発行したカードのQR・番号を入れる）

  return (
    <div className="split">
      <section className="panel">
        <h2>カードを発行</h2>
        <form className="stack" style={{ marginTop: 12 }} onSubmit={issue}>
          <label>
            ユーザー
            <select value={userId} onChange={(e) => setUserId(e.target.value)} required>
              <option value="">選択してください</option>
              {users.map((u) => (
                <option key={u.userId} value={u.userId}>
                  {u.userId}
                </option>
              ))}
            </select>
          </label>
          <label>
            デザイン（テンプレート）
            <select value={templateId} onChange={(e) => setTemplateId(e.target.value)} required>
              <option value="">選択してください</option>
              {templates.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            有効期限（任意）
            <input type="date" value={expires} onChange={(e) => setExpires(e.target.value)} />
          </label>
          <button type="submit" disabled={busy}>
            {busy ? '発行中…' : '発行する'}
          </button>
        </form>
        {error && <p className="error">{error}</p>}
      </section>

      <section className="panel center">
        {result ? (
          <>
            <h2>発行しました</h2>
            <p className="muted">
              {result.card.userId} / {tpl?.name ?? result.card.templateId}
            </p>
            {tpl ? (
              <CardPreview
                design={tpl.design}
                values={{ id: result.card.id, qr: result.qr, exp: result.card.expiresAt ? new Date(result.card.expiresAt * 1000).toLocaleDateString('ja-JP') : '指定なし', issueDate: new Date(result.card.issuedAt * 1000).toLocaleDateString('ja-JP') }}
              />
            ) : (
              <div className="qr-box">
                <QRCodeSVG value={result.qr} size={220} includeMargin level="M" />
              </div>
            )}
            <p className="small muted">カードID: {result.card.id}</p>
          </>
        ) : (
          <p className="muted">発行するとここにQRコードが表示されます</p>
        )}
      </section>
    </div>
  );
}
