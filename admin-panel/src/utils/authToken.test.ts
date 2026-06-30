import { describe, expect, it } from 'vitest';

import { parseAuthToken, type TokenPayload } from './authToken';

function createTestToken(payload: TokenPayload): string {
  const bytes = new TextEncoder().encode(JSON.stringify(payload));
  let binary = '';
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

describe('parseAuthToken (admin)', () => {
  it('parses admin role from token', () => {
    const payload: TokenPayload = {
      id: 'a1',
      email: 'moderator@test.com',
      name: 'Mod User',
      panel: 'admin',
      role: 'Moderator',
    };

    expect(parseAuthToken(createTestToken(payload))).toEqual(payload);
  });
});
