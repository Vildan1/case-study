import { describe, expect, it } from 'vitest';

import authReducer, { clearError, login, logout } from './authSlice';

describe('authSlice reducer', () => {
  const baseState = {
    user: null,
    token: null,
    loading: false,
    error: null,
  };

  it('sets loading on login.pending', () => {
    const state = authReducer(baseState, login.pending('', { email: '', password: '' }));
    expect(state.loading).toBe(true);
    expect(state.error).toBeNull();
  });

  it('stores admin user and token on login.fulfilled', () => {
    const user = {
      id: 'adm-1',
      name: 'Admin User',
      email: 'admin@test.com',
      role: 'Admin' as const,
    };
    const state = authReducer(
      { ...baseState, loading: true },
      login.fulfilled({ token: 'abc', user }, '', { email: '', password: '' }),
    );
    expect(state.loading).toBe(false);
    expect(state.token).toBe('abc');
    expect(state.user).toEqual(user);
  });

  it('stores error key on login.rejected', () => {
    const state = authReducer(
      { ...baseState, loading: true },
      login.rejected(new Error('fail'), '', { email: '', password: '' }, 'loginInvalid'),
    );
    expect(state.loading).toBe(false);
    expect(state.error).toBe('loginInvalid');
  });

  it('falls back to loginRejected when payload is missing', () => {
    const state = authReducer(
      { ...baseState, loading: true },
      login.rejected(new Error('fail'), '', { email: '', password: '' }),
    );
    expect(state.error).toBe('loginRejected');
  });

  it('clears session on logout.fulfilled', () => {
    const state = authReducer(
      {
        user: { id: 'adm-1', name: 'Admin', email: 'a@test.com', role: 'Admin' },
        token: 'abc',
        loading: false,
        error: null,
      },
      logout.fulfilled(undefined, ''),
    );
    expect(state.user).toBeNull();
    expect(state.token).toBeNull();
  });

  it('clearError resets error', () => {
    const state = authReducer({ ...baseState, error: 'loginFailed' }, clearError());
    expect(state.error).toBeNull();
  });
});
