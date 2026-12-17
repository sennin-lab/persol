import { useEffect, useState } from 'react';
import { api, errorMessage } from '../lib/api';

interface Client {
  clientId: string;
  name: string;
  developer: string | null;
  redirectUris: string;
  revoked: number;
  createdAt: number;
  confidential: number;
  scopes: string[];
}

type Scope = 'card:read' | 'card:auth' | 'card:pass' | 'card:message';

/** 連携の種類の説明（登録画面・一覧で使う） */
const SCOPE_LABEL: Record<Scope, string> = {
  'card:read': 'カード情報の読み取り（card:read）',
  'card:auth': '本人確認（card:auth）',
  'card:pass': '認証許可証の確認（card:pass）',
  'card:message': 'カード宛てのメッセージ送信（card:message）',
};
const SCOPE_SHORT: Record<string, string> = {
  'card:read': 'カード情報',
  'card:auth': '本人確認',
  'card:pass': '認証許可証',
  'card:message': 'メッセージ',
};
const PIN_SCOPE_NOTE: Partial<Record<Scope, string>> = {
  'card:auth': '本人確認は、利用者がカードのPINを入力して同意した時だけ行われます。アプリにはPINやカード番号は渡りません。',
  'card:pass': '認証許可証は、利用者がPINで同意した時だけ使えます。アプリは6桁のコードを確認できますが、カード番号は受け取りません。',
  'card:message':
    '利用者は「メッセージを受け取る」に一度同意すれば、カードを選ぶ必要はありません（ウォレットのどのカード宛てにも送れます）。PINは不要です（10分で20件まで）。',
};

/** 戻り先（redirect_uri）の形式チェック（サーバーと同じ条件：https、または localhost の http。# は不可） */
function badRedirect(line: string): boolean {
  try {
    const u = new URL(line);
    const local = u.hostname === 'localhost' || u.hostname === '127.0.0.1';
    if (u.hash) return true;
    return !(u.protocol === 'https:' || (u.protocol === 'http:' && local));
  } catch {
    return true;
  }
}

interface Created {
  clientId: string;
  clientSecret: string | null;
  redirectUris: string[];
  confidential: boolean;
  scopes?: string[];
}

/** 連携アプリ（OAuth 2.0 のクライアント）の登録・一覧・無効化 */
export function OAuthClientsPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [name, setName] = useState('');
  const [developer, setDeveloper] = useState('');
  const [uris, setUris] = useState('');
  const [confidential, setConfidential] = useState(true);
  const [scopes, setScopes] = useState<Scope[]>(['card:read']);
  const [created, setCreated] = useState<Created | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    try {
      const r = await api<{ clients: Client[] }>('GET', '/api/admin/oauth-clients');
      setClients(r.clients);
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const toggleScope = (s: Scope) => {
    setScopes((cur) => (cur.includes(s) ? cur.filter((x) => x !== s) : [...cur, s]));
  };

  const redirectLines = uris
    .split('\n')
    .map((u) => u.trim())
    .filter(Boolean);
  const badLines = redirectLines.filter(badRedirect);

  const create = async () => {
    setError(null);
    setCreated(null);
    try {
      const redirectUris = redirectLines;
      const r = await api<Created>('POST', '/api/admin/oauth-clients', {
        name,
        developer: developer || undefined,
        redirectUris,
        confidential,
        scopes,
      });
      setCreated(r);
      setName('');
      setDeveloper('');
      setUris('');
      setScopes(['card:read']);
      await load();
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  const revoke = async (clientId: string) => {
    if (!window.confirm('この連携アプリを無効にしますか？ 発行済みの連携もすべて取り消されます。')) return;
    try {
      await api('POST', `/api/admin/oauth-clients/${clientId}/revoke`);
      await load();
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  return (
    <div className="split">
      <section className="panel">
        <h2>連携アプリを登録</h2>
        <p className="muted small">
          外部アプリがカード情報を読むための登録です。戻り先（リダイレクトURI）は、登録した値と完全一致したものだけ使えます。
        </p>
        <div className="form-grid" style={{ marginTop: 12 }}>
          <label>
            アプリ名
            <input value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          <label>
            開発者
            <input value={developer} onChange={(e) => setDeveloper(e.target.value)} />
          </label>
          <label className="span2">
            戻り先（1行に1つ。https、またはlocalhostのhttp）
            <textarea rows={3} value={uris} onChange={(e) => setUris(e.target.value)} placeholder="https://example.com/callback" />
            {badLines.length > 0 && (
              <span className="small error">形式が正しくない行があります：{badLines.join('、')}</span>
            )}
          </label>
          <div className="span2">
            <div className="small muted" style={{ marginBottom: 6 }}>
              この連携アプリにできること（複数選べます）
            </div>
            <div className="stack" style={{ gap: 6 }}>
              {(Object.keys(SCOPE_LABEL) as Scope[]).map((s) => (
                <label key={s} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <input type="checkbox" checked={scopes.includes(s)} onChange={() => toggleScope(s)} />
                  <span>{SCOPE_LABEL[s]}</span>
                </label>
              ))}
              {(Object.keys(PIN_SCOPE_NOTE) as Scope[])
                .filter((s) => scopes.includes(s))
                .map((s) => (
                  <span key={s} className="small muted">
                    {PIN_SCOPE_NOTE[s]}
                  </span>
                ))}
              {scopes.includes('card:message') && !confidential && (
                <span className="small error">
                  利用者の同意なしでカードIDを指定して送るには、機密クライアント（秘密を保管できる）にしてください。
                </span>
              )}
            </div>
          </div>
          <label className="span2">
            <span className="row">
              <input type="checkbox" checked={confidential} onChange={(e) => setConfidential(e.target.checked)} />
              サーバーで秘密を保管できる（機密クライアント。オフにすると PKCE 必須の公開クライアント）
            </span>
          </label>
        </div>
        <div className="row">
          <button onClick={create} disabled={!name.trim() || redirectLines.length === 0 || badLines.length > 0 || scopes.length === 0}>
            登録する
          </button>
        </div>

        {created && (
          <div className="panel-note" style={{ marginTop: 12 }}>
            <strong>登録しました（秘密は今だけ表示されます。控えてください）</strong>
            <p className="small">
              client_id：<code>{created.clientId}</code>
            </p>
            <p className="small">
              client_secret：<code>{created.clientSecret ?? '（公開クライアントのため無し）'}</code>
            </p>
            {created.scopes?.includes('card:message') && created.clientSecret && (
              <p className="small muted">
                カードIDと秘密で、利用者の同意なしにメッセージを送れます（POST /oauth/messages/by-card）。秘密はサーバーの中だけに置いてください。送り方は mailguide.md を参照。
              </p>
            )}
          </div>
        )}
        {error && <p className="error">{error}</p>}
      </section>

      <section className="panel">
        <h2>登録済みの連携アプリ</h2>
        <ul className="list" style={{ marginTop: 12 }}>
          {clients.map((c) => (
            <li key={c.clientId} className="list__row">
              <div>
                <strong>{c.name}</strong>
                {c.revoked === 1 && <span className="badge badge--off">無効</span>}
                <div className="muted small">
                  {c.developer ? `開発者：${c.developer} ・ ` : ''}
                  {c.confidential ? '機密' : '公開（PKCE）'}
                  {' ・ '}
                  {c.scopes.map((x) => SCOPE_SHORT[x] ?? x).join(' / ')}
                </div>
                <div className="small">
                  <code>{c.clientId}</code>
                </div>
                <div className="muted small">{JSON.parse(c.redirectUris).join(' / ')}</div>
              </div>
              {c.revoked === 0 && (
                <button className="ghost" onClick={() => revoke(c.clientId)}>
                  無効にする
                </button>
              )}
            </li>
          ))}
          {clients.length === 0 && <li className="muted">まだ登録されていません</li>}
        </ul>
      </section>
    </div>
  );
}
