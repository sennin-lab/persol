/** カードのデザイン：HTML テンプレート（html）と、テキスト項目 */
export interface TemplateDesign {
  html: string;
  title: string;
  company: string;
  overview: string;
  rules: string;
  contact: string;
  issuerInfo: string;
}

export const SAMPLE_HTML = `<style>
html,body{margin:0;width:91mm;height:55mm;overflow:hidden;background:#fff}
.face{position:absolute;left:0;top:0;width:91mm;height:55mm;font-family:"Noto Sans JP",sans-serif;color:#1f1f1f;display:flex;flex-direction:column;align-items:center;justify-content:center}
.t{font-size:16pt;font-weight:700;color:#173b67}
.qr{width:26mm;height:26mm;margin-top:3mm}
.qr svg{width:100%;height:100%}
.id{font-family:monospace;font-size:8pt;margin-top:2mm}
</style>
<div class="face front" data-face="front">
  <div class="t">{{title}}</div>
  <div class="qr">{{qr}}</div>
  <div class="id">{{id}}</div>
</div>
<div class="face back" data-face="back">
  <div style="font-size:11pt;font-weight:700">{{company}}</div>
  <div style="font-size:7.5pt;white-space:pre-wrap;margin-top:3mm;padding:0 6mm">{{overview}}</div>
  <div style="font-size:6.5pt;margin-top:4mm">有効期限：{{exp}} ／ 発行日：{{issueDate}}</div>
</div>`;

export const EMPTY_DESIGN: TemplateDesign = {
  html: SAMPLE_HTML,
  title: 'アクセス許可証',
  company: '',
  overview: '',
  rules: '',
  contact: '',
  issuerInfo: '',
};

export interface Template {
  id: string;
  name: string;
  design: TemplateDesign;
  createdAt: number;
  updatedAt: number;
}

export interface AuthKey {
  id: string;
  note: string | null;
  max_uses: number;
  used_count: number;
  expires_at: number | null;
  revoked: number;
  created_at: number;
}

export interface AdminUser {
  userId: string;
  disabled: boolean;
  createdAt: number;
}

export interface AdminCard {
  id: string;
  userId: string;
  templateId: string | null;
  status: 'active' | 'suspended' | 'revoked';
  issuedAt: number;
  expiresAt: number | null;
  failedAttempts: number;
  lockedUntil: number | null;
  userPaused: number;
  /** 1 なら利用者のウォレットに入っていない（登録コードでの登録待ち、または削除済み） */
  userHidden?: number;
  claimExpiresAt?: number | null;
}
