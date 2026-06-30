import type { AdminRole } from '../types';

export function canModerate(role: AdminRole | undefined): boolean {
  return role === 'Admin' || role === 'Moderator';
}

export function canManageUsers(role: AdminRole | undefined): boolean {
  return role === 'Admin';
}
