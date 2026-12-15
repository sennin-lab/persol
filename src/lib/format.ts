import type { AccessPass } from '../types';

export function cardSubtitle(pass: Pick<AccessPass, 'company' | 'exp'>): string {
  return `${pass.company}・有効期限 ${pass.exp || '指定なし'}`;
}
