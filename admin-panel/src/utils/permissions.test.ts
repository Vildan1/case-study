import { describe, expect, it } from 'vitest';

import { canManageUsers, canModerate } from './permissions';

describe('permissions', () => {
  describe('canModerate', () => {
    it('allows Admin and Moderator', () => {
      expect(canModerate('Admin')).toBe(true);
      expect(canModerate('Moderator')).toBe(true);
    });

    it('denies Viewer and undefined', () => {
      expect(canModerate('Viewer')).toBe(false);
      expect(canModerate(undefined)).toBe(false);
    });
  });

  describe('canManageUsers', () => {
    it('allows Admin only', () => {
      expect(canManageUsers('Admin')).toBe(true);
      expect(canManageUsers('Moderator')).toBe(false);
      expect(canManageUsers('Viewer')).toBe(false);
    });
  });
});
