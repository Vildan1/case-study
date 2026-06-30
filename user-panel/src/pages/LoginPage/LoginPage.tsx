import { FormEvent, useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { clearError, login } from '../../features/auth/authSlice';
import { Alert } from '../../components/Alert/Alert';
import { Button } from '../../components/Button/Button';
import { Input } from '../../components/Input/Input';
import { LanguageSwitcher } from '../../components/LanguageSwitcher/LanguageSwitcher';
import { translateError } from '../../utils/translateError';

import styles from './LoginPage.module.scss';

export function LoginPage() {
  const { t } = useTranslation(['auth', 'errors']);
  const dispatch = useAppDispatch();
  const { loading, error, token } = useAppSelector((state) => state.auth);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  useEffect(() => {
    return () => {
      dispatch(clearError());
    };
  }, [dispatch]);

  if (token) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    await dispatch(login({ email: email.trim(), password }));
  };

  return (
    <main className={styles.page}>
      <div className={styles.lang}>
        <LanguageSwitcher compact />
      </div>
      <form className={styles.card} onSubmit={handleSubmit}>
        <div className={styles.header}>
          <h1 className={styles.title}>{t('auth:title')}</h1>
          <p className={styles.subtitle}>{t('auth:subtitle')}</p>
        </div>

        {error && <Alert type="error" message={translateError(error, t)} />}

        <Input
          label={t('auth:email')}
          type="email"
          value={email}
          onChange={setEmail}
          placeholder={t('auth:emailPlaceholder')}
          autoComplete="email"
          required
          disabled={loading}
        />

        <Input
          label={t('auth:password')}
          type="password"
          value={password}
          onChange={setPassword}
          placeholder="••••••"
          autoComplete="current-password"
          required
          disabled={loading}
        />

        <Button type="submit" fullWidth loading={loading}>
          {t('auth:submit')}
        </Button>
      </form>
    </main>
  );
}
