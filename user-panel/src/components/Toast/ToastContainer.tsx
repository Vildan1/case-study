import { useEffect } from 'react';

import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { removeToast } from '../../features/toast/toastSlice';

import styles from './ToastContainer.module.scss';

const AUTO_DISMISS_MS = 4000;

function ToastItemView({
  id,
  message,
  type,
}: {
  id: string;
  message: string;
  type: string;
}) {
  const dispatch = useAppDispatch();

  useEffect(() => {
    const timer = window.setTimeout(() => {
      dispatch(removeToast(id));
    }, AUTO_DISMISS_MS);
    return () => window.clearTimeout(timer);
  }, [dispatch, id]);

  return (
    <div className={`${styles.toast} ${styles[type]}`} role="status">
      {message}
    </div>
  );
}

export function ToastContainer() {
  const items = useAppSelector((state) => state.toast.items);

  if (items.length === 0) return null;

  return (
    <div className={styles.container} aria-live="polite">
      {items.map((item) => (
        <ToastItemView key={item.id} {...item} />
      ))}
    </div>
  );
}
