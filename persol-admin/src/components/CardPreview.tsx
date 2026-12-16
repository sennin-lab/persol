import { useMemo } from 'react';
import { buildFaceDoc } from '../lib/template';
import type { TemplateDesign } from '../lib/types';

/** テンプレートを、カードの表面・裏面として表示する（編集中のプレビュー） */
export function CardPreview({ design, values }: { design: TemplateDesign; values?: Record<string, string> }) {
  const key = JSON.stringify(values ?? {});
  const front = useMemo(() => buildFaceDoc(design, 'front', values), [design, key]);
  const back = useMemo(() => buildFaceDoc(design, 'back', values), [design, key]);
  return (
    <div className="preview-faces">
      <div className="card-frame-box">
        <iframe title="表面プレビュー" sandbox="" srcDoc={front} />
      </div>
      <div className="card-frame-box">
        <iframe title="裏面プレビュー" sandbox="" srcDoc={back} />
      </div>
    </div>
  );
}
