export interface TemplateDesign {
  title: string;
  company: string;
  overview: string;
  rules: string;
  contact: string;
  issuerInfo: string;
  issueDate: string;
  bgColor: string;
  textColor: string;
  accentColor: string;
  logoUrl: string;
}

export const EMPTY_DESIGN: TemplateDesign = {
  title: 'アクセス許可証',
  company: '',
  overview: '',
  rules: '',
  contact: '',
  issuerInfo: '',
  issueDate: '',
  bgColor: '#1c1b1f',
  textColor: '#ffffff',
  accentColor: '#d0bcff',
  logoUrl: '',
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
}
