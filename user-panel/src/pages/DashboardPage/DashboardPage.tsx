import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { fetchDashboardData } from '../../features/tasks/tasksSlice';
import { Alert } from '../../components/Alert/Alert';
import { Spinner } from '../../components/Spinner/Spinner';
import { sortByCreatedAt } from '../../utils/sortTasks';
import { translateError } from '../../utils/translateError';
import { DashboardStats } from './components/DashboardStats';
import { RecentTasksTable } from './components/RecentTasksTable';

import styles from './DashboardPage.module.scss';

const RECENT_LIMIT = 5;

export function DashboardPage() {
  const { t } = useTranslation(['dashboard', 'common', 'errors']);
  const dispatch = useAppDispatch();
  const { stats, items, loading, error } = useAppSelector((state) => state.tasks);
  const userName = useAppSelector((state) => state.auth.user?.name);

  useEffect(() => {
    dispatch(fetchDashboardData());
  }, [dispatch]);

  const recentTasks = sortByCreatedAt(items).slice(0, RECENT_LIMIT);

  if (loading && !stats) {
    return (
      <main className={styles.page}>
        <Spinner label={t('dashboard:loading')} />
      </main>
    );
  }

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>{t('dashboard:title')}</h1>
          <p className={styles.subtitle}>
            {userName ? t('dashboard:welcomeUser', { name: userName }) : t('dashboard:welcome')}
          </p>
        </div>
      </header>

      {error && <Alert type="error" message={translateError(error, t)} />}

      <DashboardStats stats={stats} />

      {recentTasks.length === 0 ? (
        <div className={styles.empty}>
          <p>{t('dashboard:empty')}</p>
          <Link to="/requests/new" className={styles.link}>
            {t('common:createFirst')}
          </Link>
        </div>
      ) : (
        <RecentTasksTable
          tasks={recentTasks}
          showViewAll={items.length > RECENT_LIMIT}
        />
      )}
    </main>
  );
}
