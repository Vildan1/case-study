import { SelectHTMLAttributes } from 'react';
import { useTranslation } from 'react-i18next';

import styles from './Select.module.scss';

export type SelectOption = {
  value: string;
  label: string;
};

type SelectProps = Omit<SelectHTMLAttributes<HTMLSelectElement>, 'onChange'> & {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  error?: string;
  allowEmpty?: boolean;
};

export function Select({
  label,
  value,
  onChange,
  options,
  placeholder,
  error,
  required,
  allowEmpty = false,
  ...props
}: SelectProps) {
  const { t } = useTranslation('common');

  return (
    <label className={styles.field}>
      <span className={styles.label}>
        {label}
        {required && <span className={styles.required}>*</span>}
      </span>

      <select
        className={`${styles.select} ${error ? styles.selectError : ''}`}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        {...props}
      >
        <option value="" disabled={!allowEmpty}>
          {placeholder ?? t('select')}
        </option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>

      {error && <span className={styles.error}>{error}</span>}
    </label>
  );
}
