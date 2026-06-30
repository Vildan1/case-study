import { Navigate, Outlet } from 'react-router-dom';
import { useAppSelector } from '../app/hooks';
import type { AdminRole } from '../types';

type RoleGuardProps = {
  allowedRoles: AdminRole[];
};

export function RoleGuard({ allowedRoles }: RoleGuardProps) {
  const role = useAppSelector((state) => state.auth.user?.role);

  if (!role || !allowedRoles.includes(role)) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
