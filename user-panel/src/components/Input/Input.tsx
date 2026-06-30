import { InputHTMLAttributes } from 'react';

import styles from './Input.module.scss';

type InputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange'> & {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
};

export function Input({
  label,
  value,
  onChange,
  error,
  required,
  ...props
}: InputProps) {
  return (
    <label className={styles.field}>
      <span className={styles.label}>
        {label}
        {required && <span className={styles.required}>*</span>}
      </span>

      <input
        className={`${styles.input} ${error ? styles.inputError : ''}`}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        {...props}
      />

      {error && <span className={styles.error}>{error}</span>}
    </label>
  );
}
