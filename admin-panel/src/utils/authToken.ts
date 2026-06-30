import type { AdminRole } from '../types';

export type TokenPayload = {
  id: string;
  email: string;
  name: string;
  panel: 'user' | 'admin';
  role?: AdminRole;
};

export function parseAuthToken(token: string): TokenPayload | null {
  try {
    const base64 = token.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    const json = new TextDecoder('utf-8').decode(bytes);
    return JSON.parse(json) as TokenPayload;
  } catch {
    return null;
  }
}
