import { TextareaHTMLAttributes } from 'react';

import styles from './Textarea.module.scss';

type TextareaProps = Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'onChange'> & {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
};

export function Textarea({
  label,
  value,
  onChange,
  error,
  required,
  ...props
}: TextareaProps) {
  return (
    <label className={styles.field}>
      <span className={styles.label}>
        {label}
        {required && <span className={styles.required}>*</span>}
      </span>

      <textarea
        className={`${styles.textarea} ${error ? styles.textareaError : ''}`}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        {...props}
      />

      {error && <span className={styles.error}>{error}</span>}
    </label>
  );
}
