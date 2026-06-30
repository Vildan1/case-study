import { useTranslation } from 'react-i18next';

import type { UserDashboardStats } from '../../../types';
import { StatCard } from '../../../components/StatCard/StatCard';

import styles from '../DashboardPage.module.scss';

type DashboardStatsProps = {
  stats: UserDashboardStats | null;
};

export function DashboardStats({ stats }: DashboardStatsProps) {
  const { t } = useTranslation('dashboard');

  return (
    <section className={styles.stats} aria-label={t('statsAria')}>
      <StatCard label={t('statsTotal')} value={stats?.total ?? 0} tone="default" icon="📋" />
      <StatCard label={t('statsPending')} value={stats?.pending ?? 0} tone="pending" icon="⏳" />
      <StatCard label={t('statsApproved')} value={stats?.approved ?? 0} tone="approved" icon="✓" />
      <StatCard label={t('statsRejected')} value={stats?.rejected ?? 0} tone="rejected" icon="✕" />
    </section>
  );
}
