import { useEffect, useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { logout } from '../../features/auth/authSlice';
import { ConfirmModal } from '../ConfirmModal/ConfirmModal';
import { LanguageSwitcher } from '../LanguageSwitcher/LanguageSwitcher';
import { canManageUsers, canModerate } from '../../utils/permissions';
import { getRoleLabel } from '../../utils/labels';

import styles from './AppLayout.module.scss';

function MenuIcon() {
  return (
    <span className={styles.menuIcon} aria-hidden="true">
      <span />
      <span />
      <span />
    </span>
  );
}

export function AppLayout() {
  const { t } = useTranslation(['nav', 'auth', 'common']);
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);

  const handleLogoutConfirm = () => {
    dispatch(logout());
    setLogoutOpen(false);
    closeMenu();
  };

  return (
    <div className={styles.layout}>
      <button
        type="button"
        className={`${styles.overlay} ${menuOpen ? styles.overlayVisible : ''}`}
        aria-label={t('nav:closeMenu')}
        onClick={closeMenu}
        tabIndex={menuOpen ? 0 : -1}
      />

      <aside className={`${styles.sidebar} ${menuOpen ? styles.sidebarOpen : ''}`}>
        <div className={styles.sidebarTop}>
          <div className={styles.brand}>
            <span className={styles.brandMark}>TF</span>
            <span className={styles.brandText}>
              <span className={styles.brandName}>{t('nav:brand')}</span>
              <span className={styles.brandTagline}>{t('nav:tagline')}</span>
            </span>
          </div>
          <button
            type="button"
            className={styles.closeButton}
            aria-label={t('nav:closeMenu')}
            onClick={closeMenu}
          >
            ×
          </button>
        </div>

        {user?.role && <div className={styles.role}>{getRoleLabel(user.role)}</div>}

        <nav className={styles.nav}>
          <NavLink
            to="/"
            end
            className={({ isActive }) => (isActive ? styles.active : '')}
            onClick={closeMenu}
          >
            {t('nav:dashboard')}
          </NavLink>
          <NavLink
            to="/pending"
            className={({ isActive }) => (isActive ? styles.active : '')}
            onClick={closeMenu}
          >
            {t('nav:pending')}
          </NavLink>
          {canModerate(user?.role) && (
            <NavLink
              to="/tasks"
              end
              className={({ isActive }) => (isActive ? styles.active : '')}
              onClick={closeMenu}
            >
              {t('nav:allTasks')}
            </NavLink>
          )}
          {canManageUsers(user?.role) && (
            <NavLink
              to="/users"
              className={({ isActive }) => (isActive ? styles.active : '')}
              onClick={closeMenu}
            >
              {t('nav:users')}
            </NavLink>
          )}
        </nav>
      </aside>

      <div className={styles.main}>
        <header className={styles.header}>
          <div className={styles.headerStart}>
            <button
              type="button"
              className={styles.menuButton}
              aria-label={t('nav:openMenu')}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen(true)}
            >
              <MenuIcon />
            </button>
            <span className={styles.userName}>{user?.name ?? t('nav:admin')}</span>
          </div>
          <div className={styles.headerActions}>
            <LanguageSwitcher compact />
            <button type="button" onClick={() => setLogoutOpen(true)}>
              {t('nav:logout')}
            </button>
          </div>
        </header>
        <main className={styles.content}>
          <Outlet />
        </main>
      </div>

      <ConfirmModal
        open={logoutOpen}
        title={t('auth:logoutTitle')}
        message={t('auth:logoutMessage')}
        confirmLabel={t('common:yes')}
        cancelLabel={t('common:no')}
        onConfirm={handleLogoutConfirm}
        onCancel={() => setLogoutOpen(false)}
      />
    </div>
  );
}
