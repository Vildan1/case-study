import { describe, expect, it } from 'vitest';

import authReducer, { clearError, login } from './authSlice';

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

  it('stores user and token on login.fulfilled', () => {
    const user = {
      id: 'u1',
      name: 'Test User',
      email: 'user1@test.com',
      department: 'IT',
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

  it('clearError resets error', () => {
    const state = authReducer({ ...baseState, error: 'loginFailed' }, clearError());
    expect(state.error).toBeNull();
  });
});
