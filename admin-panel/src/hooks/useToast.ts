import { useAppDispatch } from '../app/hooks';
import { showToast } from '../features/toast/toastSlice';
import type { ToastType } from '../features/toast/toastSlice';

export function useToast() {
  const dispatch = useAppDispatch();

  const push = (message: string, type: ToastType = 'info') => {
    dispatch(showToast({ message, type }));
  };

  return {
    success: (message: string) => push(message, 'success'),
    error: (message: string) => push(message, 'error'),
    info: (message: string) => push(message, 'info'),
  };
}
