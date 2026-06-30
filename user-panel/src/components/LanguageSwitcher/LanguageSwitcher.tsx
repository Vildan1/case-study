import { useTranslation } from 'react-i18next';

import { changeLanguage, supportedLanguages, type AppLanguage } from '../../i18n';

import styles from './LanguageSwitcher.module.scss';

type LanguageSwitcherProps = {
  compact?: boolean;
};

export function LanguageSwitcher({ compact = false }: LanguageSwitcherProps) {
  const { i18n, t } = useTranslation('common');
  const current: AppLanguage = i18n.language.startsWith('en') ? 'en' : 'tr';

  return (
    <div
      className={`${styles.switcher} ${compact ? styles.compact : ''}`}
      role="group"
      aria-label={t('language')}
    >
      {supportedLanguages.map((lang) => (
        <button
          key={lang}
          type="button"
          className={`${styles.button} ${current === lang ? styles.active : ''}`}
          aria-pressed={current === lang}
          onClick={() => void changeLanguage(lang)}
        >
          {lang.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
