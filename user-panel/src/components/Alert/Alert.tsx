import styles from './Alert.module.scss';

type AlertType = 'error' | 'success' | 'warning' | 'info';

type AlertProps = {
  type?: AlertType;
  message: string;
};

export function Alert({ type = 'info', message }: AlertProps) {
  return <div className={`${styles.alert} ${styles[type]}`}>{message}</div>;
}
