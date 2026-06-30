import { beforeEach, describe, expect, it } from 'vitest';
import type { TFunction } from 'i18next';

import i18n from '../i18n';
import {
  formatDate,
  getCategoryLabel,
  getPriorityLabel,
  getPriorityOptions,
  getStatusFilterOptions,
  getStatusLabel,
} from './labels';

describe('labels', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('tr');
  });

  it('returns Turkish priority labels', () => {
    expect(getPriorityLabel('urgent')).toBe('Acil');
    expect(getStatusLabel('pending')).toBe('Bekliyor');
    expect(getCategoryLabel('İzin Talebi')).toBe('İzin Talebi');
  });

  it('returns English labels when language is en', async () => {
    await i18n.changeLanguage('en');
    expect(getPriorityLabel('urgent')).toBe('Urgent');
    expect(getStatusLabel('approved')).toBe('Approved');
  });

  it('formats dates according to locale', async () => {
    const iso = '2026-06-23T10:00:00.000Z';
    await i18n.changeLanguage('tr');
    const trDate = formatDate(iso);
    await i18n.changeLanguage('en');
    const enDate = formatDate(iso);
    expect(trDate).not.toBe(enDate);
  });

  it('builds filter options with translated labels', () => {
    const t = i18n.t.bind(i18n) as TFunction;
    const options = getStatusFilterOptions(t);
    expect(options).toHaveLength(4);
    expect(options[0]).toEqual({ value: 'all', label: 'Tümü' });
    expect(options[1].label).toBe('Bekliyor');
  });

  it('builds priority select options', () => {
    const t = i18n.t.bind(i18n) as TFunction;
    const options = getPriorityOptions(t);
    expect(options.map((o) => o.value)).toEqual(['low', 'normal', 'high', 'urgent']);
    expect(options[0].label).toBe('Düşük');
  });
});
