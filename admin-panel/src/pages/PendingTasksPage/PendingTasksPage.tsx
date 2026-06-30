import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useAppDispatch, useAppSelector } from '../../app/hooks';
import {
  approveTask,
  fetchPendingTasks,
  fetchUsers,
  rejectTask as rejectTaskThunk,
} from '../../features/tasks/tasksSlice';
import { Alert } from '../../components/Alert/Alert';
import { Badge } from '../../components/Badge/Badge';
import { Button } from '../../components/Button/Button';
import { Input } from '../../components/Input/Input';
import { RejectTaskModal } from '../../components/RejectTaskModal/RejectTaskModal';
import { Select } from '../../components/Select/Select';
import { Spinner } from '../../components/Spinner/Spinner';
import { TaskDetailModal } from '../../components/TaskDetailModal/TaskDetailModal';
import type { Task, TaskCategory, TaskPriority } from '../../types';
import { canModerate } from '../../utils/permissions';
import { useToast } from '../../hooks/useToast';
import { formatDate, getCategoryLabel, getCategoryOptions, getPriorityOptions } from '../../utils/labels';
import { translateError } from '../../utils/translateError';

import styles from './PendingTasksPage.module.scss';

export function PendingTasksPage() {
  const { t } = useTranslation(['pending', 'common', 'errors']);
  const dispatch = useAppDispatch();
  const toast = useToast();
  const { pendingItems, pendingPagination, users, loading, actionLoading, error } =
    useAppSelector((state) => state.tasks);
  const role = useAppSelector((state) => state.auth.user?.role);
  const canReview = canModerate(role);

  const [priority, setPriority] = useState<TaskPriority | ''>('');
  const [category, setCategory] = useState<TaskCategory | ''>('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [taskToReject, setTaskToReject] = useState<Task | null>(null);

  const priorityOptions = getPriorityOptions(t);
  const categoryOptions = getCategoryOptions(t);

  const userMap = new Map(users.map((user) => [user.id, user.name]));

  useEffect(() => {
    dispatch(fetchUsers());
  }, [dispatch]);

  useEffect(() => {
    dispatch(fetchPendingTasks({ priority, category, search, page, limit: 10 }));
  }, [dispatch, priority, category, search, page]);

  const handleApprove = async (taskId: string) => {
    const result = await dispatch(approveTask(taskId));
    if (approveTask.fulfilled.match(result)) {
      toast.success(t('pending:approvedSuccess'));
    }
  };

  const handleRejectConfirm = async (reason: string) => {
    if (!taskToReject) return;

    const result = await dispatch(
      rejectTaskThunk({ taskId: taskToReject.id, rejectionReason: reason }),
    );

    if (rejectTaskThunk.fulfilled.match(result)) {
      setTaskToReject(null);
      toast.success(t('pending:rejectedSuccess'));
    }
  };

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>{t('pending:title')}</h1>
        <p className={styles.subtitle}>{t('pending:subtitle')}</p>
      </header>

      {error && <Alert type="error" message={translateError(error, t)} />}

      <div className={styles.filters}>
        <Input
          label={t('pending:search')}
          value={search}
          onChange={setSearch}
          placeholder={t('pending:searchPlaceholder')}
        />
        <Select
          label={t('pending:filterPriority')}
          value={priority}
          onChange={(v) => {
            setPriority(v as TaskPriority | '');
            setPage(1);
          }}
          options={priorityOptions}
          placeholder={t('common:all')}
          allowEmpty
        />
        <Select
          label={t('pending:filterCategory')}
          value={category}
          onChange={(v) => {
            setCategory(v as TaskCategory | '');
            setPage(1);
          }}
          options={categoryOptions}
          placeholder={t('common:all')}
          allowEmpty
        />
      </div>

      <section className={styles.list}>
        {loading && pendingItems.length === 0 ? (
          <Spinner label={t('pending:loading')} />
        ) : pendingItems.length === 0 ? (
          <div className={styles.empty}>{t('pending:empty')}</div>
        ) : (
          <>
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>{t('pending:tableTitle')}</th>
                    <th>{t('pending:tableRequester')}</th>
                    <th>{t('pending:tablePriority')}</th>
                    <th>{t('pending:tableCategory')}</th>
                    <th>{t('pending:tableDate')}</th>
                    <th>{t('pending:tableActions')}</th>
                  </tr>
                </thead>
                <tbody>
                  {pendingItems.map((task) => (
                    <tr key={task.id}>
                      <td>
                        <button
                          type="button"
                          className={styles.titleBtn}
                          onClick={() => setSelectedTask(task)}
                        >
                          {task.title}
                        </button>
                      </td>
                      <td>{userMap.get(task.createdBy) ?? task.createdBy}</td>
                      <td>
                        <Badge type="priority" value={task.priority} />
                      </td>
                      <td>{getCategoryLabel(task.category)}</td>
                      <td>{formatDate(task.createdAt)}</td>
                      <td>
                        <div className={styles.actions}>
                          <Button
                            type="button"
                            variant="primary"
                            disabled={!canReview || actionLoading}
                            title={!canReview ? t('pending:noApprovePermission') : undefined}
                            onClick={() => handleApprove(task.id)}
                          >
                            {t('pending:approve')}
                          </Button>
                          <Button
                            type="button"
                            variant="danger"
                            disabled={!canReview || actionLoading}
                            title={!canReview ? t('pending:noRejectPermission') : undefined}
                            onClick={() => setTaskToReject(task)}
                          >
                            {t('pending:reject')}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {pendingPagination && pendingPagination.totalPages > 1 && (
              <div className={styles.pagination}>
                <Button
                  type="button"
                  variant="secondary"
                  disabled={page <= 1 || loading}
                  onClick={() => setPage((p) => p - 1)}
                >
                  {t('pending:prevPage')}
                </Button>
                <span>
                  {t('pending:pageOf', {
                    page: pendingPagination.page,
                    total: pendingPagination.totalPages,
                  })}
                </span>
                <Button
                  type="button"
                  variant="secondary"
                  disabled={page >= pendingPagination.totalPages || loading}
                  onClick={() => setPage((p) => p + 1)}
                >
                  {t('pending:nextPage')}
                </Button>
              </div>
            )}
          </>
        )}
      </section>

      <TaskDetailModal task={selectedTask} onClose={() => setSelectedTask(null)} />
      <RejectTaskModal
        open={Boolean(taskToReject)}
        taskTitle={taskToReject?.title}
        loading={actionLoading}
        onConfirm={handleRejectConfirm}
        onCancel={() => setTaskToReject(null)}
      />
    </main>
  );
}
