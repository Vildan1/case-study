import type { TFunction } from 'i18next';

import type { TaskCategory, TaskPriority } from '../types';

export type CreateRequestFormValues = {
  title: string;
  description: string;
  priority: TaskPriority | '';
  category: TaskCategory | '';
};

export type CreateRequestFormErrors = Partial<Record<keyof CreateRequestFormValues, string>>;

export function validateCreateRequest(
  values: CreateRequestFormValues,
  t: TFunction,
): CreateRequestFormErrors {
  const errors: CreateRequestFormErrors = {};

  if (!values.title.trim()) {
    errors.title = t('requests:validation.titleRequired');
  } else if (values.title.trim().length < 3) {
    errors.title = t('requests:validation.titleMin');
  }

  if (!values.description.trim()) {
    errors.description = t('requests:validation.descriptionRequired');
  } else if (values.description.trim().length < 10) {
    errors.description = t('requests:validation.descriptionMin');
  }

  if (!values.priority) {
    errors.priority = t('requests:validation.priorityRequired');
  }

  if (!values.category) {
    errors.category = t('requests:validation.categoryRequired');
  }

  return errors;
}
