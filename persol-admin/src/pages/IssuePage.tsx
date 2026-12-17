import { useEffect, useState, type FormEvent } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { CardPreview } from '../components/CardPreview';
import { api, errorMessage } from '../lib/api';
import { dateToEpoch, fmtDate } from '../lib/time';
import type { AdminUser, Template } from '../lib/types';

interface IssueResult {
  card: { id: string; userId: string; templateId: string; status: string; issuedAt: number; expiresAt: number | null };
  qr: string;
  claim: { code: string; expiresAt: number };
}

/** 利用者の画面の場所（.env の VITE_USER_APP_URL）。未設定なら登録URLは作らず、コードだけ表示する */
export const USER_APP_URL = ((import.meta.env.VITE_USER_APP_URL as string | undefined) ?? '').replace(/\/$/, '');

/** 登録URL：開くと、登録画面にコードが入って自動で登録される */
export const claimUrlOf = (code: string): string => `${USER_APP_URL}/register?code=${encodeURIComponent(code)}`;

/** 利用者へ送る案内文（メールに貼り付けられる形） */
export function claimMessage(code: string, expiresAt: number): string {
  const lines = ['persol のカードを登録してください。', ''];
  if (USER_APP_URL) {
    lines.push('【登録URL】スマートフォンでこのURLを開くと、自動で登録されます', claimUrlOf(code), '');
  }
  lines.push(
    '【登録コード】登録画面に入力しても登録できます',
    code,
    '',
    `有効期限：${fmtDate(expiresAt)}`,
  );
  return lines.join('\n');
}

/** 登録コードを外部アプリ（メールなど）へ渡すためのボタン群 */
export function ClaimShare({ code, expiresAt }: { code: string; expiresAt: number }) {
  const [copied, setCopied] = useState<string | null>(null);
  const message = claimMessage(code, expiresAt);
  const subject = 'persol カードの登録';
  const mailto = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;

  const copy = async (label: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(label);
    } catch {
      setCopied('コピーできませんでした');
    }
    window.setTimeout(() => setCopied(null), 1600);
  };

  return (
    <div className="issued-key" style={{ textAlign: 'left', width: '100%' }}>
      <strong>登録コード（利用者に渡してください）</strong>
      <code>{code}</code>
      <div className="small muted">有効期限：{fmtDate(expiresAt)}</div>
      {USER_APP_URL ? (
        <div className="small">
          登録URL：<code>{claimUrlOf(code)}</code>
        </div>
      ) : (
        <div className="small muted">
          登録URLは未設定です（.env の VITE_USER_APP_URL を設定すると、URLも表示されます）
        </div>
      )}
      <div className="row" style={{ flexWrap: 'wrap' }}>
        <button className="ghost" onClick={() => copy('コードをコピーしました', code)}>
          コードをコピー
        </button>
        {USER_APP_URL && (
          <button className="ghost" onClick={() => copy('URLをコピーしました', claimUrlOf(code))}>
            URLをコピー
          </button>
        )}
        <button className="ghost" onClick={() => copy('案内文をコピーしました', message)}>
          案内文をコピー
        </button>
        <a href={mailto} className="ghost" style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid var(--line)', textDecoration: 'none', color: 'var(--text)' }}>
          メールで送る
        </a>
      </div>
      {copied && <span className="small ok">{copied}</span>}
    </div>
  );
}

export function IssuePage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [userId, setUserId] = useState('');
  const [templateId, setTemplateId] = useState('');
  const [expires, setExpires] = useState('');
  const [claimDays, setClaimDays] = useState('7');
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
        claimDays: Number(claimDays),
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

  return (
    <div className="split">
      <section className="panel">
        <h2>カードを発行</h2>
        <p className="muted small" style={{ marginTop: 8 }}>
          発行すると、利用者は「登録コード」（またはURL）で自分のウォレットに登録します。QRの読み取りは不要です。
        </p>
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
            カードの有効期限（任意）
            <input type="date" value={expires} onChange={(e) => setExpires(e.target.value)} />
          </label>
          <label>
            登録コードの有効期限
            <select value={claimDays} onChange={(e) => setClaimDays(e.target.value)}>
              <option value="1">1日</option>
              <option value="3">3日</option>
              <option value="7">7日（既定）</option>
              <option value="14">14日</option>
              <option value="30">30日</option>
              <option value="90">90日</option>
            </select>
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
                values={{
                  id: result.card.id,
                  qr: result.qr,
                  exp: result.card.expiresAt ? new Date(result.card.expiresAt * 1000).toLocaleDateString('ja-JP') : '指定なし',
                  issueDate: new Date(result.card.issuedAt * 1000).toLocaleDateString('ja-JP'),
                }}
              />
            ) : (
              <div className="qr-box">
                <QRCodeSVG value={result.qr} size={220} includeMargin level="M" />
              </div>
            )}
            <p className="small muted">カードID: {result.card.id}</p>
            <ClaimShare code={result.claim.code} expiresAt={result.claim.expiresAt} />
            <p className="small muted" style={{ marginTop: 8 }}>
              この登録コードは、ここでだけ表示されます。控えてから利用者へ送ってください。
            </p>
          </>
        ) : (
          <p className="muted">発行するとここに登録コードが表示されます</p>
        )}
      </section>
    </div>
  );
}
