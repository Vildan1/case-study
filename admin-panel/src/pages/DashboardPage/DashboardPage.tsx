import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { fetchDashboardStats } from '../../features/tasks/tasksSlice';
import { Alert } from '../../components/Alert/Alert';
import { Spinner } from '../../components/Spinner/Spinner';
import { StatCard } from '../../components/StatCard/StatCard';
import { getPriorityLabel } from '../../utils/labels';
import { translateError } from '../../utils/translateError';
import type { TaskPriority } from '../../types';

import styles from './DashboardPage.module.scss';

export function DashboardPage() {
  const { t } = useTranslation(['dashboard', 'errors']);
  const dispatch = useAppDispatch();
  const { stats, loading, error } = useAppSelector((state) => state.tasks);
  const userName = useAppSelector((state) => state.auth.user?.name);

  useEffect(() => {
    dispatch(fetchDashboardStats());
  }, [dispatch]);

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
        <h1 className={styles.title}>{t('dashboard:title')}</h1>
        <p className={styles.subtitle}>
          {userName ? t('dashboard:welcomeUser', { name: userName }) : t('dashboard:welcome')}
        </p>
      </header>

      {error && <Alert type="error" message={translateError(error, t)} />}

      <section className={styles.stats} aria-label={t('dashboard:statsAria')}>
        <StatCard label={t('dashboard:statsPending')} value={stats?.pendingTotal ?? 0} tone="pending" icon="⏳" />
        <StatCard label={t('dashboard:statsApprovedToday')} value={stats?.approvedToday ?? 0} tone="approved" icon="✓" />
        <StatCard label={t('dashboard:statsRejectedToday')} value={stats?.rejectedToday ?? 0} tone="rejected" icon="✕" />
      </section>

      <section className={styles.prioritySection}>
        <h2 className={styles.sectionTitle}>{t('dashboard:priorityDistribution')}</h2>
        <div className={styles.priorityGrid}>
          {stats &&
            Object.entries(stats.priorityDistribution).map(([key, value]) => (
              <div key={key} className={styles.priorityItem}>
                <span>{getPriorityLabel(key as TaskPriority)}</span>
                <strong>{value}</strong>
              </div>
            ))}
        </div>
      </section>
    </main>
  );
}
