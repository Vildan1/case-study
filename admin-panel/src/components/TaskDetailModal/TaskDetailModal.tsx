import { useTranslation } from 'react-i18next';

import { Button } from '../Button/Button';
import { Badge } from '../Badge/Badge';
import { Modal } from '../Modal/Modal';
import { Alert } from '../Alert/Alert';
import type { Task } from '../../types';
import { formatDateTime, getCategoryLabel } from '../../utils/labels';

import styles from './TaskDetailModal.module.scss';

type TaskDetailModalProps = {
  task: Task | null;
  onClose: () => void;
};

export function TaskDetailModal({ task, onClose }: TaskDetailModalProps) {
  const { t } = useTranslation(['tasks', 'common']);

  if (!task) return null;

  return (
    <Modal
      open={Boolean(task)}
      title={t('tasks:detailTitle')}
      onClose={onClose}
      footer={
        <Button type="button" variant="secondary" onClick={onClose}>
          {t('common:close')}
        </Button>
      }
    >
      <div className={styles.content}>
        <div className={styles.badges}>
          <Badge type="priority" value={task.priority} />
          <Badge type="status" value={task.status} />
        </div>

        <h3 className={styles.taskTitle}>{task.title}</h3>

        <dl className={styles.meta}>
          <div>
            <dt>{t('tasks:detailCategory')}</dt>
            <dd>{getCategoryLabel(task.category)}</dd>
          </div>
          <div>
            <dt>{t('tasks:detailCreatedAt')}</dt>
            <dd>{formatDateTime(task.createdAt)}</dd>
          </div>
          {task.reviewedAt && (
            <div>
              <dt>{t('tasks:detailReviewedAt')}</dt>
              <dd>{formatDateTime(task.reviewedAt)}</dd>
            </div>
          )}
        </dl>

        <div className={styles.section}>
          <span className={styles.sectionLabel}>{t('tasks:detailDescription')}</span>
          <p className={styles.description}>{task.description}</p>
        </div>

        {task.status === 'rejected' && task.rejectionReason && (
          <Alert
            type="error"
            message={t('tasks:rejectionPrefix', { reason: task.rejectionReason })}
          />
        )}
      </div>
    </Modal>
  );
}
