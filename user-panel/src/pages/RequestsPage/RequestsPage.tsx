import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { fetchMyTasks } from '../../features/tasks/tasksSlice';
import { Alert } from '../../components/Alert/Alert';
import { Spinner } from '../../components/Spinner/Spinner';
import { TaskDetailModal } from '../../components/TaskDetailModal/TaskDetailModal';
import type { Task, TaskStatus } from '../../types';
import { getStatusFilterOptions } from '../../utils/labels';
import { sortByCreatedAt } from '../../utils/sortTasks';
import { translateError } from '../../utils/translateError';
import { RequestsTable } from './components/RequestsTable';

import styles from './RequestsPage.module.scss';

type StatusFilter = 'all' | TaskStatus;

export function RequestsPage() {
  const { t } = useTranslation(['requests', 'common', 'errors']);
  const dispatch = useAppDispatch();
  const { items, loading, error } = useAppSelector((state) => state.tasks);

  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  const filterOptions = getStatusFilterOptions(t) as { value: StatusFilter; label: string }[];

  useEffect(() => {
    dispatch(fetchMyTasks());
  }, [dispatch]);

  const sortedTasks = sortByCreatedAt(items);
  const filteredTasks =
    statusFilter === 'all'
      ? sortedTasks
      : sortedTasks.filter((task) => task.status === statusFilter);

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>{t('requests:listTitle')}</h1>
          <p className={styles.subtitle}>{t('requests:listSubtitle')}</p>
        </div>
        <Link to="/requests/new" className={styles.createLink}>
          {t('requests:newRequest')}
        </Link>
      </header>

      {error && <Alert type="error" message={translateError(error, t)} />}

      <div className={styles.filters} role="tablist" aria-label={t('requests:filterAria')}>
        {filterOptions.map((option) => (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={statusFilter === option.value}
            className={
              statusFilter === option.value ? styles.filterActive : styles.filter
            }
            onClick={() => setStatusFilter(option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>

      <section className={styles.list}>
        {loading && items.length === 0 ? (
          <Spinner label={t('requests:loading')} />
        ) : filteredTasks.length === 0 ? (
          <div className={styles.empty}>
            <p>
              {statusFilter === 'all'
                ? t('requests:emptyAll')
                : t('requests:emptyFiltered')}
            </p>
            {statusFilter === 'all' && (
              <Link to="/requests/new" className={styles.link}>
                {t('common:createFirst')}
              </Link>
            )}
          </div>
        ) : (
          <RequestsTable tasks={filteredTasks} onRowClick={setSelectedTask} />
        )}
      </section>

      <TaskDetailModal task={selectedTask} onClose={() => setSelectedTask(null)} />
    </main>
  );
}
