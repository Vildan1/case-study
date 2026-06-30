import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { Badge } from '../../../components/Badge/Badge';
import type { Task } from '../../../types';
import { formatDate, getCategoryLabel } from '../../../utils/labels';

import styles from '../DashboardPage.module.scss';

type RecentTasksTableProps = {
  tasks: Task[];
  showViewAll: boolean;
};

export function RecentTasksTable({ tasks, showViewAll }: RecentTasksTableProps) {
  const { t } = useTranslation('dashboard');

  return (
    <section className={styles.recent}>
      <div className={styles.recentHeader}>
        <h2 className={styles.sectionTitle}>{t('recentTitle')}</h2>
        {showViewAll && (
          <Link to="/requests" className={styles.link}>
            {t('viewAll')}
          </Link>
        )}
      </div>

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>{t('tableTitle')}</th>
              <th>{t('tableCategory')}</th>
              <th>{t('tablePriority')}</th>
              <th>{t('tableStatus')}</th>
              <th>{t('tableDate')}</th>
            </tr>
          </thead>
          <tbody>
            {tasks.map((task) => (
              <tr key={task.id}>
                <td className={styles.titleCell}>{task.title}</td>
                <td>{getCategoryLabel(task.category)}</td>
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
    </section>
  );
}
