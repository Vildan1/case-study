import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { fetchAllTasks, fetchUsers } from '../../features/tasks/tasksSlice';
import { Alert } from '../../components/Alert/Alert';
import { Badge } from '../../components/Badge/Badge';
import { Select } from '../../components/Select/Select';
import { Spinner } from '../../components/Spinner/Spinner';
import { TaskDetailModal } from '../../components/TaskDetailModal/TaskDetailModal';
import type { Task, TaskCategory, TaskPriority, TaskStatus } from '../../types';
import {
  formatDate,
  getCategoryOptions,
  getPriorityOptions,
  getStatusOptions,
} from '../../utils/labels';
import { sortByCreatedAt } from '../../utils/sortTasks';
import { translateError } from '../../utils/translateError';

import styles from './AllTasksPage.module.scss';

type StatusFilter = TaskStatus | '';

export function AllTasksPage() {
  const { t } = useTranslation(['allTasks', 'common', 'errors']);
  const dispatch = useAppDispatch();
  const { allItems, users, loading, error } = useAppSelector((state) => state.tasks);

  const [status, setStatus] = useState<StatusFilter>('');
  const [priority, setPriority] = useState<TaskPriority | ''>('');
  const [category, setCategory] = useState<TaskCategory | ''>('');
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  const statusOptions = getStatusOptions(t);
  const priorityOptions = getPriorityOptions(t);
  const categoryOptions = getCategoryOptions(t);

  const userMap = new Map(users.map((user) => [user.id, user.name]));

  useEffect(() => {
    dispatch(fetchUsers());
  }, [dispatch]);

  useEffect(() => {
    dispatch(
      fetchAllTasks({
        status: status || undefined,
        priority: priority || undefined,
        category: category || undefined,
      }),
    );
  }, [dispatch, status, priority, category]);

  const sortedTasks = sortByCreatedAt(allItems);

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>{t('allTasks:title')}</h1>
        <p className={styles.subtitle}>{t('allTasks:subtitle')}</p>
      </header>

      {error && <Alert type="error" message={translateError(error, t)} />}

      <div className={styles.filters}>
        <Select
          label={t('allTasks:filterStatus')}
          value={status}
          onChange={(v) => setStatus(v as StatusFilter)}
          options={statusOptions}
          placeholder={t('common:all')}
          allowEmpty
        />
        <Select
          label={t('allTasks:filterPriority')}
          value={priority}
          onChange={(v) => setPriority(v as TaskPriority | '')}
          options={priorityOptions}
          placeholder={t('common:all')}
          allowEmpty
        />
        <Select
          label={t('allTasks:filterCategory')}
          value={category}
          onChange={(v) => setCategory(v as TaskCategory | '')}
          options={categoryOptions}
          placeholder={t('common:all')}
          allowEmpty
        />
      </div>

      <section className={styles.list}>
        {loading && allItems.length === 0 ? (
          <Spinner label={t('allTasks:loading')} />
        ) : sortedTasks.length === 0 ? (
          <div className={styles.empty}>{t('allTasks:empty')}</div>
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>{t('allTasks:tableTitle')}</th>
                  <th>{t('allTasks:tableRequester')}</th>
                  <th>{t('allTasks:tablePriority')}</th>
                  <th>{t('allTasks:tableStatus')}</th>
                  <th>{t('allTasks:tableDate')}</th>
                </tr>
              </thead>
              <tbody>
                {sortedTasks.map((task) => (
                  <tr key={task.id} className={styles.row} onClick={() => setSelectedTask(task)}>
                    <td>{task.title}</td>
                    <td>{userMap.get(task.createdBy) ?? task.createdBy}</td>
                    <td>
                      <Badge type="priority" value={task.priority} />
                    </td>
                    <td>
                      <Badge type="status" value={task.status} />
                    </td>
                    <td>{formatDate(task.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <TaskDetailModal task={selectedTask} onClose={() => setSelectedTask(null)} />
    </main>
  );
}
