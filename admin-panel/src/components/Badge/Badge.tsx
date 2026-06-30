import { useTranslation } from 'react-i18next';
import { TaskPriority, TaskStatus } from '../../types';
import { getPriorityLabel, getStatusLabel } from '../../utils/labels';

import styles from './Badge.module.scss';

type PriorityBadgeProps = {
  type: 'priority';
  value: TaskPriority;
};

type StatusBadgeProps = {
  type: 'status';
  value: TaskStatus;
};

type BadgeProps = PriorityBadgeProps | StatusBadgeProps;

export function Badge(props: BadgeProps) {
  useTranslation('tasks');
  const label =
    props.type === 'priority'
      ? getPriorityLabel(props.value)
      : getStatusLabel(props.value);

  return (
    <span className={`${styles.badge} ${styles[props.type]} ${styles[props.value]}`}>
      {label}
    </span>
  );
}
