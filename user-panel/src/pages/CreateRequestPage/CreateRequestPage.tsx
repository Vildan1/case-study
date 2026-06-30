import { FormEvent, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { clearTasksError, createTask } from '../../features/tasks/tasksSlice';
import { useToast } from '../../hooks/useToast';
import { Alert } from '../../components/Alert/Alert';
import { Button } from '../../components/Button/Button';
import { Input } from '../../components/Input/Input';
import { Select } from '../../components/Select/Select';
import { Textarea } from '../../components/Textarea/Textarea';
import type { TaskCategory, TaskPriority } from '../../types';
import { getCategoryOptions, getPriorityOptions } from '../../utils/labels';
import { translateError } from '../../utils/translateError';
import {
  type CreateRequestFormErrors,
  type CreateRequestFormValues,
  validateCreateRequest,
} from '../../utils/validateCreateRequest';

import styles from './CreateRequestPage.module.scss';

const initialValues: CreateRequestFormValues = {
  title: '',
  description: '',
  priority: '',
  category: '',
};

export function CreateRequestPage() {
  const { t } = useTranslation(['requests', 'common', 'errors']);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const toast = useToast();
  const { createLoading, error } = useAppSelector((state) => state.tasks);

  const [values, setValues] = useState<CreateRequestFormValues>(initialValues);
  const [fieldErrors, setFieldErrors] = useState<CreateRequestFormErrors>({});

  const priorityOptions = getPriorityOptions(t);
  const categoryOptions = getCategoryOptions(t);

  useEffect(() => {
    return () => {
      dispatch(clearTasksError());
    };
  }, [dispatch]);

  const patchField = (key: keyof CreateRequestFormValues, value: string) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    setFieldErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const errors = validateCreateRequest(values, t);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    const result = await dispatch(
      createTask({
        title: values.title.trim(),
        description: values.description.trim(),
        priority: values.priority as TaskPriority,
        category: values.category as TaskCategory,
      }),
    );

    if (createTask.fulfilled.match(result)) {
      toast.success(t('requests:createdSuccess'));
      navigate('/requests');
    }
  };

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>{t('requests:createTitle')}</h1>
        <p className={styles.subtitle}>{t('requests:createSubtitle')}</p>
      </header>

      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        {error && <Alert type="error" message={translateError(error, t)} />}

        <Input
          label={t('requests:fieldTitle')}
          value={values.title}
          onChange={(value) => patchField('title', value)}
          placeholder={t('requests:fieldTitlePlaceholder')}
          error={fieldErrors.title}
          required
          disabled={createLoading}
        />

        <Textarea
          label={t('requests:fieldDescription')}
          value={values.description}
          onChange={(value) => patchField('description', value)}
          placeholder={t('requests:fieldDescriptionPlaceholder')}
          error={fieldErrors.description}
          required
          disabled={createLoading}
        />

        <div className={styles.row}>
          <Select
            label={t('requests:fieldPriority')}
            value={values.priority}
            onChange={(value) => patchField('priority', value)}
            options={priorityOptions}
            error={fieldErrors.priority}
            required
            disabled={createLoading}
          />

          <Select
            label={t('requests:fieldCategory')}
            value={values.category}
            onChange={(value) => patchField('category', value)}
            options={categoryOptions}
            error={fieldErrors.category}
            required
            disabled={createLoading}
          />
        </div>

        <div className={styles.actions}>
          <Button
            type="button"
            variant="secondary"
            onClick={() => navigate(-1)}
            disabled={createLoading}
          >
            {t('common:cancel')}
          </Button>
          <Button type="submit" loading={createLoading}>
            {t('requests:submit')}
          </Button>
        </div>
      </form>
    </main>
  );
}
