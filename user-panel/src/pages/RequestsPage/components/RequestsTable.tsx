import { useTranslation } from 'react-i18next';

import { Badge } from '../../../components/Badge/Badge';
import type { Task } from '../../../types';
import { formatDate, getCategoryLabel } from '../../../utils/labels';

import styles from './RequestsTable.module.scss';

type RequestsTableProps = {
  tasks: Task[];
  onRowClick: (task: Task) => void;
};

export function RequestsTable({ tasks, onRowClick }: RequestsTableProps) {
  const { t } = useTranslation('dashboard');

  return (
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
            <tr
              key={task.id}
              className={styles.row}
              onClick={() => onRowClick(task)}
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onRowClick(task);
                }
              }}
            >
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
  );
}
