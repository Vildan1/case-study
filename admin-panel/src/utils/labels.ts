import type { TFunction } from 'i18next';
import i18n from '../i18n';
import { AdminRole, TaskCategory, TaskPriority, TaskStatus } from '../types';

export function getPriorityLabel(priority: TaskPriority): string {
  return i18n.t(`priority.${priority}`, { ns: 'tasks' });
}

export function getStatusLabel(status: TaskStatus): string {
  return i18n.t(`status.${status}`, { ns: 'tasks' });
}

export function getCategoryLabel(category: TaskCategory): string {
  return i18n.t(`category.${category}`, { ns: 'tasks' });
}

export function getRoleLabel(role: AdminRole): string {
  return i18n.t(`roles.${role}`, { ns: 'users' });
}

export function formatDate(iso: string): string {
  const locale = i18n.language === 'en' ? 'en-US' : 'tr-TR';
  return new Date(iso).toLocaleDateString(locale, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(iso: string): string {
  const locale = i18n.language === 'en' ? 'en-US' : 'tr-TR';
  return new Date(iso).toLocaleString(locale, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const PRIORITY_OPTIONS: { value: TaskPriority; labelKey: TaskPriority }[] = [
  { value: 'low', labelKey: 'low' },
  { value: 'normal', labelKey: 'normal' },
  { value: 'high', labelKey: 'high' },
  { value: 'urgent', labelKey: 'urgent' },
];

export const CATEGORY_OPTIONS: { value: TaskCategory; labelKey: TaskCategory }[] = [
  { value: 'Teknik Destek', labelKey: 'Teknik Destek' },
  { value: 'İzin Talebi', labelKey: 'İzin Talebi' },
  { value: 'Satın Alma', labelKey: 'Satın Alma' },
  { value: 'Diğer', labelKey: 'Diğer' },
];

export const ROLE_OPTIONS: AdminRole[] = ['Admin', 'Moderator', 'Viewer'];

export function getPriorityOptions(t: TFunction) {
  return PRIORITY_OPTIONS.map((o) => ({
    value: o.value,
    label: t(`priority.${o.labelKey}`, { ns: 'tasks' }),
  }));
}

export function getCategoryOptions(t: TFunction) {
  return CATEGORY_OPTIONS.map((o) => ({
    value: o.value,
    label: t(`category.${o.labelKey}`, { ns: 'tasks' }),
  }));
}

export function getStatusOptions(t: TFunction) {
  return [
    { value: 'pending' as const, label: t('status.pending', { ns: 'tasks' }) },
    { value: 'approved' as const, label: t('status.approved', { ns: 'tasks' }) },
    { value: 'rejected' as const, label: t('status.rejected', { ns: 'tasks' }) },
  ];
}

export function getRoleOptions(t: TFunction) {
  return ROLE_OPTIONS.map((role) => ({
    value: role,
    label: t(`roles.${role}`, { ns: 'users' }),
  }));
}
