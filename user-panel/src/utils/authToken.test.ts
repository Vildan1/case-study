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

describe('parseAuthToken', () => {
  it('parses a valid user panel token', () => {
    const payload: TokenPayload = {
      id: 'u1',
      email: 'user1@test.com',
      name: 'User One',
      panel: 'user',
    };
    const token = createTestToken(payload);

    expect(parseAuthToken(token)).toEqual(payload);
  });

  it('preserves Turkish characters in name', () => {
    const payload: TokenPayload = {
      id: 'u2',
      email: 'user2@test.com',
      name: 'Öğür Çelik',
      panel: 'user',
    };
    const token = createTestToken(payload);

    expect(parseAuthToken(token)?.name).toBe('Öğür Çelik');
  });

  it('parses admin token with role', () => {
    const payload: TokenPayload = {
      id: 'a1',
      email: 'admin@test.com',
      name: 'Admin',
      panel: 'admin',
      role: 'Admin',
    };
    const token = createTestToken(payload);

    expect(parseAuthToken(token)).toEqual(payload);
  });

  it('returns null for invalid token', () => {
    expect(parseAuthToken('not-a-token')).toBeNull();
    expect(parseAuthToken('')).toBeNull();
  });
});
