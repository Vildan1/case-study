import { FormEvent, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useAppDispatch, useAppSelector } from '../../app/hooks';
import {
  createAdminUser,
  deleteAdminUser,
  fetchAdminUsers,
  updateAdminUser,
} from '../../features/users/usersSlice';
import { Alert } from '../../components/Alert/Alert';
import { Button } from '../../components/Button/Button';
import { ConfirmModal } from '../../components/ConfirmModal/ConfirmModal';
import { Input } from '../../components/Input/Input';
import { Modal } from '../../components/Modal/Modal';
import { Select } from '../../components/Select/Select';
import { Spinner } from '../../components/Spinner/Spinner';
import type { AdminRole, AdminUser } from '../../types';
import { getRoleLabel, getRoleOptions } from '../../utils/labels';
import { useToast } from '../../hooks/useToast';
import { translateError } from '../../utils/translateError';
import {
  type AdminUserFormValues,
  validateAdminUserForm,
} from '../../utils/validateAdminUser';

import styles from './UserManagementPage.module.scss';

const emptyForm: AdminUserFormValues = { name: '', email: '', password: '', role: '' };

export function UserManagementPage() {
  const { t } = useTranslation(['users', 'common', 'errors']);
  const dispatch = useAppDispatch();
  const toast = useToast();
  const { items, loading, actionLoading, error } = useAppSelector((state) => state.users);
  const currentUserId = useAppSelector((state) => state.auth.user?.id);

  const [formOpen, setFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null);
  const [deleteUser, setDeleteUser] = useState<AdminUser | null>(null);
  const [form, setForm] = useState<AdminUserFormValues>(emptyForm);
  const [formErrors, setFormErrors] = useState<Partial<Record<keyof AdminUserFormValues, string>>>(
    {},
  );

  const roleOptions = getRoleOptions(t);

  useEffect(() => {
    dispatch(fetchAdminUsers());
  }, [dispatch]);

  const openCreate = () => {
    setEditingUser(null);
    setForm(emptyForm);
    setFormErrors({});
    setFormOpen(true);
  };

  const openEdit = (user: AdminUser) => {
    setEditingUser(user);
    setForm({ name: user.name, email: user.email, password: '', role: user.role });
    setFormErrors({});
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditingUser(null);
    setForm(emptyForm);
    setFormErrors({});
  };

  const validate = (): boolean => {
    const errors = validateAdminUserForm(form, t, Boolean(editingUser));
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    if (editingUser) {
      const result = await dispatch(
        updateAdminUser({
          id: editingUser.id,
          payload: {
            name: form.name.trim(),
            email: form.email.trim(),
            role: form.role as AdminRole,
            ...(form.password ? { password: form.password } : {}),
          },
        }),
      );

      if (updateAdminUser.fulfilled.match(result)) {
        closeForm();
        toast.success(t('users:updatedSuccess'));
      }
      return;
    }

    const result = await dispatch(
      createAdminUser({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        role: form.role as AdminRole,
      }),
    );

    if (createAdminUser.fulfilled.match(result)) {
      closeForm();
      toast.success(t('users:createdSuccess'));
    }
  };

  const handleDelete = async () => {
    if (!deleteUser) return;

    const result = await dispatch(deleteAdminUser(deleteUser.id));

    if (deleteAdminUser.fulfilled.match(result)) {
      setDeleteUser(null);
      toast.success(t('users:deletedSuccess'));
    }
  };

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>{t('users:title')}</h1>
          <p className={styles.subtitle}>{t('users:subtitle')}</p>
        </div>
        <Button type="button" onClick={openCreate}>
          {t('users:newUser')}
        </Button>
      </header>

      {error && <Alert type="error" message={translateError(error, t)} />}

      <section className={styles.list}>
        {loading && items.length === 0 ? (
          <Spinner label={t('users:loading')} />
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>{t('users:tableName')}</th>
                  <th>{t('users:tableEmail')}</th>
                  <th>{t('users:tableRole')}</th>
                  <th>{t('users:tableActions')}</th>
                </tr>
              </thead>
              <tbody>
                {items.map((user) => (
                  <tr key={user.id}>
                    <td>{user.name}</td>
                    <td>{user.email}</td>
                    <td>{getRoleLabel(user.role)}</td>
                    <td>
                      <div className={styles.actions}>
                        <Button type="button" variant="secondary" onClick={() => openEdit(user)}>
                          {t('users:edit')}
                        </Button>
                        <Button
                          type="button"
                          variant="danger"
                          disabled={user.id === currentUserId}
                          title={
                            user.id === currentUserId ? t('users:cannotDeleteSelf') : undefined
                          }
                          onClick={() => setDeleteUser(user)}
                        >
                          {t('users:delete')}
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <Modal
        open={formOpen}
        title={editingUser ? t('users:editTitle') : t('users:createTitle')}
        onClose={closeForm}
        footer={
          <>
            <Button type="button" variant="secondary" onClick={closeForm} disabled={actionLoading}>
              {t('common:cancel')}
            </Button>
            <Button type="submit" form="user-form" loading={actionLoading}>
              {t('common:save')}
            </Button>
          </>
        }
      >
        <form id="user-form" className={styles.form} onSubmit={handleSubmit}>
          <Input
            label={t('users:fieldName')}
            value={form.name}
            onChange={(v) => setForm((f) => ({ ...f, name: v }))}
            error={formErrors.name}
            required
            disabled={actionLoading}
          />
          <Input
            label={t('users:fieldEmail')}
            type="email"
            value={form.email}
            onChange={(v) => setForm((f) => ({ ...f, email: v }))}
            error={formErrors.email}
            required
            disabled={actionLoading}
          />
          <Input
            label={editingUser ? t('users:fieldPasswordOptional') : t('users:fieldPassword')}
            type="password"
            value={form.password}
            onChange={(v) => setForm((f) => ({ ...f, password: v }))}
            error={formErrors.password}
            required={!editingUser}
            disabled={actionLoading}
          />
          <Select
            label={t('users:fieldRole')}
            value={form.role}
            onChange={(v) => setForm((f) => ({ ...f, role: v as AdminRole | '' }))}
            options={roleOptions}
            error={formErrors.role}
            required
            disabled={actionLoading}
          />
        </form>
      </Modal>

      <ConfirmModal
        open={Boolean(deleteUser)}
        title={t('users:deleteTitle')}
        message={t('users:deleteMessage', { name: deleteUser?.name ?? '' })}
        confirmLabel={t('users:delete')}
        cancelLabel={t('common:cancel')}
        confirmVariant="danger"
        loading={actionLoading}
        onConfirm={handleDelete}
        onCancel={() => setDeleteUser(null)}
      />
    </main>
  );
}
