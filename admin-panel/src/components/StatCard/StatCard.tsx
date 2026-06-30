import { ReactNode } from 'react';

import styles from './StatCard.module.scss';

type StatTone = 'default' | 'pending' | 'approved' | 'rejected';

type StatCardProps = {
  label: string;
  value: number;
  tone?: StatTone;
  icon?: ReactNode;
};

export function StatCard({ label, value, tone = 'default', icon }: StatCardProps) {
  return (
    <article className={`${styles.card} ${styles[tone]}`}>
      <div className={styles.header}>
        <span className={styles.label}>{label}</span>
        {icon && <span className={styles.icon}>{icon}</span>}
      </div>
      <p className={styles.value}>{value}</p>
    </article>
  );
}
