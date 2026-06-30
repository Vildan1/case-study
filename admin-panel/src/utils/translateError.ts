import type { TFunction } from 'i18next';

const API_ERROR_MAP: Record<string, string> = {
  'Geçersiz email veya şifre': 'loginInvalid',
  'Giriş yapılamadı.': 'loginFailed',
  'Giriş yapılamadı. Lütfen tekrar deneyin.': 'loginFailed',
  'Email ve şifre zorunludur': 'loginFailed',
  Unauthorized: 'loginFailed',
};

export function translateError(error: string | null | undefined, t: TFunction) {
  if (!error) return '';
  const key = API_ERROR_MAP[error] ?? error;
  const translated = t(key, { ns: 'errors', defaultValue: '' });
  return translated || error;
}
