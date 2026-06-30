import styles from './Spinner.module.scss';

type SpinnerProps = {
  label?: string;
};

export function Spinner({ label = 'Yükleniyor...' }: SpinnerProps) {
  return (
    <div className={styles.wrapper} role="status" aria-live="polite">
      <div className={styles.spinner} aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}
