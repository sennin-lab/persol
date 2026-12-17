import { useEffect, useState } from 'react';
import { api, errorMessage } from '../../lib/api';
import { fmtDate } from '../../lib/format';
import type { Message } from '../../types';

/** 受信箱：外部アプリからカード宛てに届いたメッセージ（認証コードを含む） */
export function MessageInbox() {
  const [items, setItems] = useState<Message[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);

  useEffect(() => {
    api<{ messages: Message[] }>('GET', '/api/messages')
      .then((r) => setItems(r.messages))
      .catch((e) => {
        setError(errorMessage(e));
        setItems([]);
      });
  }, []);

  const toggle = async (m: Message) => {
    setOpenId(openId === m.id ? null : m.id);
    if (m.readAt !== null) return;
    try {
      await api('POST', `/api/messages/${m.id}/read`);
      const at = Math.floor(Date.now() / 1000);
      setItems((cur) => cur?.map((x) => (x.id === m.id ? { ...x, readAt: at } : x)) ?? null);
    } catch {
      /* 既読にできなくても、内容は表示する */
    }
  };

  const unread = items?.filter((m) => m.readAt === null).length ?? 0;

  return (
    <section className="space-y-2.5 pt-2">
      <div className="flex items-center justify-between px-1">
        <span className="text-[13px] font-bold text-m3-onSurfaceVariant">受信メッセージ</span>
        {unread > 0 && (
          <span className="rounded-full bg-m3-primary px-2.5 py-0.5 text-[11px] font-semibold text-m3-onPrimary">
            未読 {unread}
          </span>
        )}
      </div>

      {items === null && <div className="px-1 text-[13px] text-m3-onSurfaceVariant">読み込み中…</div>}
      {error && <p className="px-1 text-[12px] font-medium text-m3-error">{error}</p>}
      {items?.length === 0 && !error && (
        <div className="rounded-[20px] bg-m3-surfaceContainerLow px-4 py-3.5 text-[13px] text-m3-onSurfaceVariant">
          届いたメッセージはありません
        </div>
      )}

      {items && items.length > 0 && (
        <ul className="divide-y divide-m3-outlineVariant/40 overflow-hidden rounded-[20px] bg-m3-surfaceContainerLow">
          {items.map((m) => {
            const isOpen = openId === m.id;
            return (
              <li key={m.id}>
                <button
                  type="button"
                  onClick={() => void toggle(m)}
                  className="flex w-full items-start gap-3 px-4 py-3.5 text-left hover:bg-m3-surfaceContainer"
                >
                  <span
                    className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${m.readAt === null ? 'bg-m3-primary' : 'bg-transparent'}`}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span className={`truncate text-[14px] ${m.readAt === null ? 'font-bold' : 'font-semibold'}`}>{m.title}</span>
                      {m.kind === 'auth_code' && (
                        <span className="shrink-0 rounded-full bg-m3-secondaryContainer px-2 py-0.5 text-[10px] font-semibold text-m3-onSecondaryContainer">
                          認証コード
                        </span>
                      )}
                    </span>
                    <span className="block truncate text-[11px] text-m3-onSurfaceVariant">
                      {m.appName} ・ {m.cardId} ・ {fmtDate(m.createdAt)}
                    </span>
                  </span>
                </button>

                {isOpen && (
                  <div className="space-y-3 px-4 pb-4 pl-9 text-[13px]">
                    {m.body && <p className="whitespace-pre-wrap leading-relaxed text-m3-onSurface">{m.body}</p>}
                    {m.kind === 'auth_code' &&
                      (m.code ? (
                        <div className="rounded-[16px] bg-m3-surfaceContainerHighest px-4 py-3 text-center">
                          <div className="font-mono text-[24px] font-bold tracking-[0.2em]">{m.code}</div>
                          <div className="mt-1 text-[11px] text-m3-onSurfaceVariant">
                            有効期限：{m.expiresAt ? fmtDate(m.expiresAt) : '—'}
                          </div>
                        </div>
                      ) : (
                        <div className="text-[12px] text-m3-error">この認証コードは期限が切れています</div>
                      ))}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
