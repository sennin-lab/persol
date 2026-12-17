import { useMemo, useState } from 'react';
import { api, errorMessage } from '../lib/api';
import type { AdminCard } from '../lib/types';

type Kind = 'text' | 'auth_code';
type Format = 'text' | 'html';

const TEXT_MAX = 1000;
const HTML_MAX = 20000;
const TITLE_MAX = 60;
const EXPIRES_CHOICES = [60, 120, 300, 600, 900];

/** ラジオボタンは全体の input 指定（幅100%）を打ち消して、横並びの一行にする */
const RADIO_LABEL = { flexDirection: 'row' as const, alignItems: 'center', gap: 6, whiteSpace: 'nowrap' as const, width: 'auto' };
const RADIO_INPUT = { width: 'auto', padding: 0, margin: 0 };

/** 6桁の認証コードを、暗号乱数で作る（送信前の入力補助） */
function randomCode(): string {
  const buf = new Uint32Array(1);
  crypto.getRandomValues(buf);
  return String(buf[0] % 1_000_000).padStart(6, '0');
}

/**
 * カード宛てにメッセージを送るフォーム（管理者）。
 * テキスト・HTML・認証コードに対応。HTML は保存時にサーバーで無害化される。
 */
export function SendMessagePanel({ card, onClose }: { card: AdminCard; onClose: () => void }) {
  const [senderName, setSenderName] = useState('管理者');
  const [kind, setKind] = useState<Kind>('text');
  const [format, setFormat] = useState<Format>('text');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [code, setCode] = useState('');
  const [expiresIn, setExpiresIn] = useState(300);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState<{ id: string; expiresAt: number | null } | null>(null);

  const bodyMax = format === 'html' ? HTML_MAX : TEXT_MAX;
  const codeOk = /^[A-Za-z0-9]{4,10}$/.test(code.trim());
  const titleOk = title.trim().length >= 1 && title.trim().length <= TITLE_MAX;
  const bodyOk = body.length <= bodyMax;
  const canSend = titleOk && bodyOk && (kind === 'text' || codeOk) && !busy;

  // HTML のプレビュー（sandbox 付き・スクリプトは動かない）
  const preview = useMemo(
    () =>
      '<!doctype html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src data:; style-src \'unsafe-inline\'">' +
      `<style>body{margin:0;padding:12px;font-family:sans-serif;font-size:14px;line-height:1.6;color:#1f1f1f}</style></head><body>${body}</body></html>`,
    [body],
  );

  const send = async () => {
    setBusy(true);
    setError(null);
    setSent(null);
    try {
      const r = await api<{ id: string; expiresAt: number | null }>('POST', `/api/admin/cards/${card.id}/messages`, {
        kind,
        format,
        title: title.trim(),
        body,
        code: kind === 'auth_code' ? code.trim() : undefined,
        expiresIn: kind === 'auth_code' ? expiresIn : undefined,
        senderName: senderName.trim() || undefined,
      });
      setSent(r);
      setBody('');
      setTitle('');
      if (kind === 'auth_code') setCode('');
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="panel" aria-label="メッセージを送る">
      <div className="row between">
        <h2>{card.id} へメッセージを送る</h2>
        <button className="ghost" onClick={onClose}>
          閉じる
        </button>
      </div>
      <p className="muted small" style={{ marginTop: 4 }}>
        利用者の受信箱に届きます。{card.userHidden === 1 && 'このカードはまだ登録されていないため、登録後に見えるようになります。'}
      </p>

      <div className="form-grid" style={{ marginTop: 12 }}>
        <label>
          送り手の表示名（1〜40文字）
          <input value={senderName} onChange={(e) => setSenderName(e.target.value)} maxLength={40} />
        </label>
        <label>
          形式
          <select value={format} onChange={(e) => setFormat(e.target.value as Format)}>
            <option value="text">文字（テキスト）</option>
            <option value="html">HTML</option>
          </select>
        </label>
        <div className="span2">
          <div className="small muted" style={{ marginBottom: 6 }}>
            種類
          </div>
          <div className="row" style={{ gap: 20 }}>
            <label style={RADIO_LABEL}>
              <input type="radio" name="kind" style={RADIO_INPUT} checked={kind === 'text'} onChange={() => setKind('text')} />
              通常のお知らせ
            </label>
            <label style={RADIO_LABEL}>
              <input type="radio" name="kind" style={RADIO_INPUT} checked={kind === 'auth_code'} onChange={() => setKind('auth_code')} />
              認証コード付き
            </label>
          </div>
        </div>
        <label className="span2">
          件名（1〜{TITLE_MAX}文字）
          <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={TITLE_MAX} />
        </label>

        {kind === 'auth_code' && (
          <>
            <label>
              認証コード（英数字4〜10文字）
              <span className="row">
                <input value={code} onChange={(e) => setCode(e.target.value)} maxLength={10} style={{ flex: 1 }} />
                <button className="ghost" type="button" onClick={() => setCode(randomCode())}>
                  作る
                </button>
              </span>
            </label>
            <label>
              有効時間
              <select value={expiresIn} onChange={(e) => setExpiresIn(Number(e.target.value))}>
                {EXPIRES_CHOICES.map((sec) => (
                  <option key={sec} value={sec}>
                    {sec >= 60 ? `${sec / 60}分` : `${sec}秒`}
                  </option>
                ))}
              </select>
            </label>
          </>
        )}

        <label className="span2">
          <span className="row between">
            <span>本文</span>
            <span className={`small ${bodyOk ? 'muted' : 'error'}`}>
              {body.length} / {bodyMax}
            </span>
          </span>
          <textarea
            rows={format === 'html' ? 8 : 4}
            className={format === 'html' ? 'code' : undefined}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder={format === 'html' ? '<p>本文</p>' : 'お知らせの本文'}
          />
        </label>
      </div>

      {format === 'html' && (
        <div style={{ marginTop: 10 }}>
          <p className="small muted" style={{ margin: '0 0 6px' }}>
            HTML は保存時に安全な形に整えられます（script・style・iframe・onクリックなどの属性、javascript: のリンクは取り除かれます）。下はプレビューです。
          </p>
          {body.trim() && (
            <iframe
              title="HTML のプレビュー"
              sandbox=""
              srcDoc={preview}
              style={{ width: '100%', height: 200, border: '1px solid var(--line)', borderRadius: 10, background: '#fff' }}
            />
          )}
        </div>
      )}

      <div className="row" style={{ marginTop: 14 }}>
        <button onClick={send} disabled={!canSend}>
          {busy ? '送信中…' : '送る'}
        </button>
        {kind === 'auth_code' && !codeOk && code.length > 0 && <span className="small error">認証コードの形式を確認してください</span>}
      </div>

      {sent && (
        <div className="panel-note" style={{ marginTop: 12 }}>
          <strong>送信しました</strong>
          <p className="small muted" style={{ margin: '4px 0 0' }}>
            {sent.expiresAt ? `認証コードの有効期限：${new Date(sent.expiresAt * 1000).toLocaleTimeString('ja-JP')}` : '（管理者からの通知）'}
          </p>
        </div>
      )}
      {error && <p className="error" style={{ marginTop: 10 }}>{error}</p>}
    </section>
  );
}
