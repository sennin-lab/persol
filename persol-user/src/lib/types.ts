export interface PassDesign {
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

export interface UserCard {
  id: string;
  status: 'active' | 'suspended' | 'revoked';
  issuedAt: number;
  expiresAt: number | null;
  design: Partial<PassDesign>;
  qr: string;
}
