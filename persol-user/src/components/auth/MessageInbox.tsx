import { useEffect, useMemo, useState } from 'react';
import { BottomSheet } from '../common/BottomSheet';
import { api, errorMessage } from '../../lib/api';
import { fmtDateTime } from '../../lib/format';
import { notify } from '../../lib/snackbar';
import type { Message } from '../../types';

type Filter = 'all' | 'unread' | 'code';

const FILTERS: Array<{ key: Filter; label: string }> = [
  { key: 'all', label: 'すべて' },
  { key: 'unread', label: '未読' },
  { key: 'code', label: '認証コード' },
];

/** 残り時間の表示用の円（MD3 の進捗インジケーターに近い見た目） */
const RING_R = 19;
const RING_C = 2 * Math.PI * RING_R;

const nowSec = () => Math.floor(Date.now() / 1000);

/** 送り手の頭文字の丸（管理者・連携アプリ・認証コードで色を変える） */
function SenderAvatar({ m, size = 'sm' }: { m: Message; size?: 'sm' | 'lg' }) {
  const tone =
    m.senderType === 'admin'
      ? 'bg-m3-secondaryContainer text-m3-onSecondaryContainer'
      : m.kind === 'auth_code'
        ? 'bg-m3-primaryContainer text-m3-onPrimaryContainer'
        : 'bg-m3-surfaceContainerHighest text-m3-onSurface';
  const dim = size === 'lg' ? 'h-11 w-11 text-[16px]' : 'h-10 w-10 text-[15px]';
  return (
    <span className={`flex shrink-0 items-center justify-center rounded-full font-semibold ${dim} ${tone}`} aria-hidden="true">
      {(m.senderName || '?').trim().charAt(0).toUpperCase()}
    </span>
  );
}

/** 認証コードの表示：大きく見せる・残り時間の輪・コピー。期限が切れたらコードを隠す */
function AuthCodePanel({ m }: { m: Message }) {
  const [now, setNow] = useState(nowSec);
  useEffect(() => {
    const t = window.setInterval(() => setNow(nowSec()), 1000);
    return () => window.clearInterval(t);
  }, []);

  const left = (m.expiresAt ?? 0) - now;
  const expired = m.expired || !m.code || left <= 0;
  const total = Math.max(1, (m.expiresAt ?? 0) - m.createdAt);
  const ratio = expired ? 0 : Math.min(1, left / total);

  if (expired) {
    return (
      <div className="rounded-[20px] bg-m3-errorContainer px-4 py-3.5 text-[13px] font-medium text-m3-onErrorContainer">
        この認証コードは有効期限が切れています
      </div>
    );
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(m.code ?? '');
      notify('認証コードをコピーしました', 'ok');
    } catch {
      notify('コピーできませんでした。コードを手で入力してください', 'err');
    }
  };

  return (
    <div className="space-y-3 rounded-[24px] bg-m3-primaryContainer p-5 text-m3-onPrimaryContainer">
      <div className="text-[12px] font-semibold tracking-wide">認証コード</div>
      <div className="flex items-center justify-between gap-3">
        <span className="font-mono text-[32px] font-bold tracking-[0.18em] tabular-nums">{m.code}</span>
        <span className="relative h-11 w-11 shrink-0" aria-label={`残り ${left} 秒`}>
          <svg width="44" height="44" viewBox="0 0 44 44" className="-rotate-90">
            <circle cx="22" cy="22" r={RING_R} fill="none" stroke="currentColor" strokeOpacity="0.18" strokeWidth="4" />
            <circle
              cx="22"
              cy="22"
              r={RING_R}
              fill="none"
              stroke="currentColor"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray={RING_C}
              strokeDashoffset={RING_C * (1 - ratio)}
              style={{ transition: 'stroke-dashoffset 0.9s linear' }}
            />
          </svg>
          <span className="absolute inset-0 flex items-center justify-center text-[12px] font-semibold tabular-nums">{left}</span>
        </span>
      </div>
      <div className="flex items-center justify-between gap-3">
        <span className="text-[12px] opacity-80">あと {left} 秒で有効期限が切れます</span>
        <button
          type="button"
          onClick={() => void copy()}
          className="m3-ripple-host rounded-full border border-current px-4 py-1.5 text-[13px] font-semibold"
        >
          コピー
        </button>
      </div>
    </div>
  );
}

/**
 * HTML の本文。sandbox="" の iframe に入れ、スクリプト・フォーム・外部との通信を禁止する。
 * 内容は保存時にサーバーで無害化済みだが、表示側でも二重に守る。
 */
function HtmlBody({ html, title }: { html: string; title: string }) {
  const srcDoc =
    '<!doctype html><html><head><meta charset="utf-8">' +
    '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src data:; style-src \'unsafe-inline\'">' +
    '<style>body{margin:0;padding:16px;font-family:"Plus Jakarta Sans","Noto Sans JP",sans-serif;font-size:15px;line-height:1.7;color:#1f1f1f;background:#fff;overflow-wrap:anywhere}' +
    'a{color:#0b57d0}table{border-collapse:collapse}td,th{border:1px solid #c4c7c5;padding:4px 8px}h1,h2,h3,h4{line-height:1.3}</style>' +
    `</head><body>${html}</body></html>`;
  return (
    <iframe
      title={title}
      sandbox=""
      referrerPolicy="no-referrer"
      srcDoc={srcDoc}
      className="h-[360px] w-full rounded-[20px] border border-m3-outlineVariant/60 bg-white"
    />
  );
}

/** 受信箱：外部アプリや管理者からカード宛てに届いたメッセージ（認証コードを含む） */
export function MessageInbox() {
  const [items, setItems] = useState<Message[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>('all');
  const [openId, setOpenId] = useState<string | null>(null);

  const load = async () => {
    try {
      const r = await api<{ messages: Message[] }>('GET', '/api/messages');
      setItems(r.messages);
      setError(null);
    } catch (e) {
      setError(errorMessage(e));
      setItems((cur) => cur ?? []);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const unread = items?.filter((m) => m.readAt === null).length ?? 0;
  const visible = useMemo(() => {
    if (!items) return [];
    if (filter === 'unread') return items.filter((m) => m.readAt === null);
    if (filter === 'code') return items.filter((m) => m.kind === 'auth_code');
    return items;
  }, [items, filter]);
  const opened = items?.find((m) => m.id === openId) ?? null;

  /** 開いたら既読にする（失敗しても内容は見られる） */
  const open = async (m: Message) => {
    setOpenId(m.id);
    if (m.readAt !== null) return;
    try {
      await api('POST', `/api/messages/${m.id}/read`);
      const at = nowSec();
      setItems((cur) => cur?.map((x) => (x.id === m.id ? { ...x, readAt: at } : x)) ?? null);
    } catch {
      /* 既読にできなくても、内容は表示する */
    }
  };

  return (
    <section className="space-y-3 pt-2">
      <div className="flex items-center justify-between px-1">
        <span className="text-[13px] font-bold text-m3-onSurfaceVariant">受信メッセージ</span>
        <div className="flex items-center gap-2">
          {unread > 0 && (
            <span className="rounded-full bg-m3-primary px-2.5 py-0.5 text-[11px] font-semibold text-m3-onPrimary">未読 {unread}</span>
          )}
          <button
            type="button"
            onClick={() => void load()}
            aria-label="受信箱を更新"
            className="m3-ripple-host rounded-full px-2.5 py-1 text-[12px] font-semibold text-m3-primary hover:bg-m3-primary/10"
          >
            更新
          </button>
        </div>
      </div>

      {items && items.length > 0 && (
        <div role="group" aria-label="絞り込み" className="flex gap-2 overflow-x-auto px-1 pb-0.5">
          {FILTERS.map((f) => {
            const on = filter === f.key;
            return (
              <button
                key={f.key}
                type="button"
                aria-pressed={on}
                onClick={() => setFilter(f.key)}
                className={`m3-ripple-host shrink-0 rounded-lg border px-3.5 py-1.5 text-[13px] font-medium ${
                  on
                    ? 'border-transparent bg-m3-secondaryContainer text-m3-onSecondaryContainer'
                    : 'border-m3-outline text-m3-onSurfaceVariant'
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>
      )}

      {items === null && <div className="px-1 text-[13px] text-m3-onSurfaceVariant">読み込み中…</div>}
      {error && <p className="px-1 text-[12px] font-medium text-m3-error">{error}</p>}
      {items?.length === 0 && !error && (
        <div className="rounded-[20px] bg-m3-surfaceContainerLow px-4 py-3.5 text-[13px] text-m3-onSurfaceVariant">
          届いたメッセージはありません
        </div>
      )}
      {items && items.length > 0 && visible.length === 0 && (
        <div className="rounded-[20px] bg-m3-surfaceContainerLow px-4 py-3.5 text-[13px] text-m3-onSurfaceVariant">
          この条件のメッセージはありません
        </div>
      )}

      {visible.length > 0 && (
        <ul className="divide-y divide-m3-outlineVariant/40 overflow-hidden rounded-[24px] bg-m3-surfaceContainerLow">
          {visible.map((m) => {
            const unreadItem = m.readAt === null;
            return (
              <li key={m.id}>
                <button
                  type="button"
                  onClick={() => void open(m)}
                  className="m3-ripple-host flex w-full items-center gap-3.5 px-4 py-3.5 text-left hover:bg-m3-surfaceContainer"
                >
                  <SenderAvatar m={m} />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span className={`truncate text-[14px] ${unreadItem ? 'font-bold' : 'font-semibold'}`}>{m.title}</span>
                      {m.kind === 'auth_code' && (
                        <span className="shrink-0 rounded-full bg-m3-secondaryContainer px-2 py-0.5 text-[10px] font-semibold text-m3-onSecondaryContainer">
                          認証コード
                        </span>
                      )}
                    </span>
                    <span className="block truncate text-[12px] text-m3-onSurfaceVariant">
                      {m.senderName} ・ {fmtDateTime(m.createdAt)}
                    </span>
                  </span>
                  {m.kind === 'auth_code' && m.expired ? (
                    <span className="shrink-0 text-[11px] text-m3-error">期限切れ</span>
                  ) : (
                    unreadItem && <span className="h-2 w-2 shrink-0 rounded-full bg-m3-primary" aria-label="未読" />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <BottomSheet open={opened !== null} title={opened?.title ?? ''} onClose={() => setOpenId(null)}>
        {opened && (
          <div className="space-y-4 pb-2">
            <div className="flex items-center gap-3">
              <SenderAvatar m={opened} size="lg" />
              <div className="min-w-0">
                <div className="truncate text-[15px] font-semibold text-m3-onSurface">{opened.senderName}</div>
                <div className="truncate text-[12px] text-m3-onSurfaceVariant">
                  {opened.senderType === 'admin' ? '管理者からのお知らせ' : '連携アプリ'} ・ {opened.cardId} ・ {fmtDateTime(opened.createdAt)}
                </div>
              </div>
            </div>

            {opened.kind === 'auth_code' && <AuthCodePanel m={opened} />}

            {opened.body &&
              (opened.format === 'html' ? (
                <HtmlBody html={opened.body} title={opened.title} />
              ) : (
                <p className="whitespace-pre-wrap text-[14px] leading-relaxed text-m3-onSurface">{opened.body}</p>
              ))}
          </div>
        )}
      </BottomSheet>
    </section>
  );
}
