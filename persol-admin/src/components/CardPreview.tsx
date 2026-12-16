import type { TemplateDesign } from '../lib/types';

/** テンプレートのデザインを、カードの見た目で表示する（編集中のプレビュー用） */
export function CardPreview({ design }: { design: TemplateDesign }) {
  return (
    <div className="card-preview" style={{ background: design.bgColor, color: design.textColor }}>
      <div className="card-preview__head">
        <span style={{ color: design.accentColor }}>{design.company || '発行元'}</span>
        {design.logoUrl && <img src={design.logoUrl} alt="" />}
      </div>
      <h3>{design.title || 'タイトル'}</h3>
      <p className="card-preview__overview">{design.overview || '概要'}</p>
      <pre className="card-preview__rules">{design.rules}</pre>
      <div className="card-preview__foot">
        <span>{design.contact}</span>
        <span>{design.issueDate}</span>
      </div>
    </div>
  );
}
