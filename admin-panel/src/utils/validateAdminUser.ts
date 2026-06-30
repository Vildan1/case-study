import type { TFunction } from 'i18next';

import type { AdminRole } from '../types';

export type AdminUserFormValues = {
  name: string;
  email: string;
  password: string;
  role: AdminRole | '';
};

export type AdminUserFormErrors = Partial<Record<keyof AdminUserFormValues, string>>;

export function validateAdminUserForm(
  values: AdminUserFormValues,
  t: TFunction,
  isEditing: boolean,
): AdminUserFormErrors {
  const errors: AdminUserFormErrors = {};

  if (!values.name.trim()) {
    errors.name = t('users:validation.nameRequired');
  }
  if (!values.email.trim()) {
    errors.email = t('users:validation.emailRequired');
  }
  if (!isEditing && !values.password) {
    errors.password = t('users:validation.passwordRequired');
  }
  if (!values.role) {
    errors.role = t('users:validation.roleRequired');
  }

  return errors;
}
