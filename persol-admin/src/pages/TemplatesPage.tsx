import { useEffect, useState } from 'react';
import { CardPreview } from '../components/CardPreview';
import { api, errorMessage } from '../lib/api';
import { EMPTY_DESIGN, type Template, type TemplateDesign } from '../lib/types';

const FIELDS: { key: keyof TemplateDesign; label: string; kind?: 'textarea' | 'color' }[] = [
  { key: 'title', label: 'タイトル' },
  { key: 'company', label: '発行元' },
  { key: 'overview', label: '概要', kind: 'textarea' },
  { key: 'rules', label: '注意事項', kind: 'textarea' },
  { key: 'contact', label: '連絡先' },
  { key: 'issuerInfo', label: '発行者情報' },
  { key: 'issueDate', label: '発行日表示' },
  { key: 'logoUrl', label: 'ロゴ画像URL' },
  { key: 'bgColor', label: '背景色', kind: 'color' },
  { key: 'textColor', label: '文字色', kind: 'color' },
  { key: 'accentColor', label: 'アクセント色', kind: 'color' },
];

interface Draft {
  id: string | null;
  name: string;
  design: TemplateDesign;
}

const newDraft = (): Draft => ({ id: null, name: '', design: { ...EMPTY_DESIGN } });

export function TemplatesPage() {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [draft, setDraft] = useState<Draft>(newDraft());
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const load = async () => {
    try {
      const r = await api<{ templates: Template[] }>('GET', '/api/admin/templates');
      setTemplates(r.templates);
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const edit = (t: Template) => {
    setSaved(false);
    setError(null);
    setDraft({ id: t.id, name: t.name, design: { ...EMPTY_DESIGN, ...t.design } });
  };

  const setField = (key: keyof TemplateDesign, value: string) =>
    setDraft((d) => ({ ...d, design: { ...d.design, [key]: value } }));

  const save = async () => {
    setError(null);
    setSaved(false);
    if (!draft.name.trim()) {
      setError('テンプレート名を入力してください');
      return;
    }
    try {
      if (draft.id) {
        await api('PUT', `/api/admin/templates/${draft.id}`, { name: draft.name, design: draft.design });
      } else {
        const r = await api<{ id: string }>('POST', '/api/admin/templates', { name: draft.name, design: draft.design });
        setDraft((d) => ({ ...d, id: r.id }));
      }
      setSaved(true);
      await load();
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  return (
    <div className="split">
      <section className="panel">
        <div className="row between">
          <h2>テンプレート</h2>
          <button className="ghost" onClick={() => setDraft(newDraft())}>
            + 新規
          </button>
        </div>
        <ul className="list" style={{ marginTop: 12 }}>
          {templates.map((t) => (
            <li key={t.id}>
              <button className={`list__item ${draft.id === t.id ? 'selected' : ''}`} onClick={() => edit(t)}>
                {t.name}
              </button>
            </li>
          ))}
          {templates.length === 0 && <li className="muted">テンプレートはまだありません</li>}
        </ul>
      </section>

      <section className="panel">
        <h2>{draft.id ? 'テンプレートを編集' : '新規テンプレート'}</h2>
        <div className="form-grid" style={{ marginTop: 12 }}>
          <label className="span2">
            テンプレート名（管理用）
            <input value={draft.name} onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))} />
          </label>
          {FIELDS.map((f) => (
            <label key={f.key} className={f.kind === 'textarea' ? 'span2' : ''}>
              {f.label}
              {f.kind === 'textarea' ? (
                <textarea rows={3} value={draft.design[f.key]} onChange={(e) => setField(f.key, e.target.value)} />
              ) : f.kind === 'color' ? (
                <input type="color" value={draft.design[f.key]} onChange={(e) => setField(f.key, e.target.value)} />
              ) : (
                <input value={draft.design[f.key]} onChange={(e) => setField(f.key, e.target.value)} />
              )}
            </label>
          ))}
        </div>
        <div className="row">
          <button onClick={save}>保存</button>
          {saved && <span className="ok">保存しました</span>}
        </div>
        {error && <p className="error">{error}</p>}
        <p className="muted small">※ 保存後も発行済みカードの見た目は変わりません（発行時のデザインを保持）。</p>

        <h3>プレビュー</h3>
        <CardPreview design={draft.design} />
      </section>
    </div>
  );
}
