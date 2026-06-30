import { describe, expect, it } from 'vitest';
import type { TFunction } from 'i18next';

import { validateCreateRequest } from './validateCreateRequest';

const t = ((key: string) => key) as TFunction;

const validForm = {
  title: 'VPN erişimi',
  description: 'Uzaktan çalışma için VPN hesabı açılması gerekiyor.',
  priority: 'high' as const,
  category: 'Teknik Destek' as const,
};

describe('validateCreateRequest', () => {
  it('returns no errors for valid input', () => {
    expect(validateCreateRequest(validForm, t)).toEqual({});
  });

  it('requires title with minimum length', () => {
    expect(validateCreateRequest({ ...validForm, title: '' }, t).title).toBe(
      'requests:validation.titleRequired',
    );
    expect(validateCreateRequest({ ...validForm, title: 'ab' }, t).title).toBe(
      'requests:validation.titleMin',
    );
  });

  it('requires description with minimum length', () => {
    expect(validateCreateRequest({ ...validForm, description: 'kısa' }, t).description).toBe(
      'requests:validation.descriptionMin',
    );
  });

  it('requires priority and category', () => {
    const errors = validateCreateRequest(
      { ...validForm, priority: '', category: '' },
      t,
    );
    expect(errors.priority).toBe('requests:validation.priorityRequired');
    expect(errors.category).toBe('requests:validation.categoryRequired');
  });
});
