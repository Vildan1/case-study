import { describe, expect, it } from 'vitest';
import type { TFunction } from 'i18next';

import { validateAdminUserForm } from './validateAdminUser';

const t = ((key: string) => key) as TFunction;

const validForm = {
  name: 'Jane Doe',
  email: 'jane@test.com',
  password: 'secret123',
  role: 'Moderator' as const,
};

describe('validateAdminUserForm', () => {
  it('returns no errors for valid create form', () => {
    expect(validateAdminUserForm(validForm, t, false)).toEqual({});
  });

  it('requires password on create but not on edit', () => {
    expect(validateAdminUserForm({ ...validForm, password: '' }, t, false).password).toBe(
      'users:validation.passwordRequired',
    );
    expect(validateAdminUserForm({ ...validForm, password: '' }, t, true).password).toBeUndefined();
  });

  it('requires name, email and role', () => {
    const errors = validateAdminUserForm(
      { name: '', email: '', password: 'x', role: '' },
      t,
      false,
    );
    expect(errors.name).toBe('users:validation.nameRequired');
    expect(errors.email).toBe('users:validation.emailRequired');
    expect(errors.role).toBe('users:validation.roleRequired');
  });
});
