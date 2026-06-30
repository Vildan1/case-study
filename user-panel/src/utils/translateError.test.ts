import { describe, expect, it, vi } from 'vitest';
import type { TFunction } from 'i18next';

import { translateError } from './translateError';

const mockT = vi.fn((key: string, opts?: { ns?: string; defaultValue?: string }) => {
  if (key === 'loginInvalid') return 'Invalid credentials';
  if (key === 'sessionNotFound') return 'Session not found';
  return opts?.defaultValue ?? '';
}) as unknown as TFunction;

describe('translateError', () => {
  it('returns empty string for null/undefined', () => {
    expect(translateError(null, mockT)).toBe('');
    expect(translateError(undefined, mockT)).toBe('');
  });

  it('maps known API Turkish errors to i18n keys', () => {
    expect(translateError('Geçersiz email veya şifre', mockT)).toBe('Invalid credentials');
  });

  it('translates error keys directly', () => {
    expect(translateError('sessionNotFound', mockT)).toBe('Session not found');
  });

  it('falls back to raw message when key is unknown', () => {
    expect(translateError('Custom server error', mockT)).toBe('Custom server error');
  });
});
