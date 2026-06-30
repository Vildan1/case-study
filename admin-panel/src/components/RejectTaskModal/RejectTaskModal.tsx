import { FormEvent, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button } from '../Button/Button';
import { Modal } from '../Modal/Modal';
import { Textarea } from '../Textarea/Textarea';

type RejectTaskModalProps = {
  open: boolean;
  taskTitle?: string;
  loading?: boolean;
  onConfirm: (reason: string) => void;
  onCancel: () => void;
};

export function RejectTaskModal({
  open,
  taskTitle,
  loading = false,
  onConfirm,
  onCancel,
}: RejectTaskModalProps) {
  const { t } = useTranslation(['pending', 'common']);
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!reason.trim()) {
      setError(t('pending:rejectReasonRequired'));
      return;
    }
    onConfirm(reason.trim());
  };

  const handleClose = () => {
    setReason('');
    setError('');
    onCancel();
  };

  return (
    <Modal
      open={open}
      title={t('pending:rejectModalTitle')}
      onClose={handleClose}
      footer={
        <>
          <Button type="button" variant="secondary" onClick={handleClose} disabled={loading}>
            {t('common:cancel')}
          </Button>
          <Button type="submit" form="reject-form" variant="danger" loading={loading}>
            {t('pending:reject')}
          </Button>
        </>
      }
    >
      <form id="reject-form" onSubmit={handleSubmit}>
        {taskTitle && (
          <p>
            {t('pending:rejectTaskLabel')}: <strong>{taskTitle}</strong>
          </p>
        )}
        <Textarea
          label={t('pending:rejectReason')}
          value={reason}
          onChange={(value) => {
            setReason(value);
            setError('');
          }}
          error={error}
          placeholder={t('pending:rejectReasonPlaceholder')}
          required
          disabled={loading}
        />
      </form>
    </Modal>
  );
}
