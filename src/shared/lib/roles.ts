import type { User, UserRole } from '@/shared/types';

const norm = (role?: string | null) => role?.toLowerCase() ?? '';

export const isSuperAdmin = (user?: Pick<User, 'role'> | null): boolean =>
  norm(user?.role) === 'super_admin';

export const isAdminPartner = (user?: Pick<User, 'role'> | null): boolean =>
  norm(user?.role) === 'admin_partner';

export const isPlatformAdmin = (user?: Pick<User, 'role'> | null): boolean =>
  isSuperAdmin(user) || isAdminPartner(user);

/** Convert any role spelling to the lowercase form the backend expects. */
export const normalizeRole = (role: UserRole | string): string => norm(role);
