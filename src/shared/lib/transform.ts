import type {
  AuditLog,
  Branch,
  Organization,
  OrganizationStatus,
  SubscriptionStatus,
  SubscriptionTier,
  User,
  UserRole,
  UserStatus,
} from '@/shared/types';

type AnyRecord = Record<string, any>;

const id = (raw: AnyRecord): string => String(raw?._id ?? raw?.id ?? '');

const upper = (v: unknown): string =>
  typeof v === 'string' ? v.toUpperCase() : '';

const toUserStatus = (raw: AnyRecord): UserStatus => {
  if (raw?.status) return upper(raw.status) as UserStatus;
  return raw?.isActive === false ? 'INACTIVE' : 'ACTIVE';
};

const toOrgStatus = (raw: AnyRecord): OrganizationStatus => {
  if (raw?.isActive === false) return 'SUSPENDED';
  const sub = upper(raw?.subscriptionStatus);
  if (sub === 'SUSPENDED' || sub === 'CANCELLED') return 'SUSPENDED';
  return 'ACTIVE';
};

export const toUser = (raw: unknown): User => {
  const r = (raw ?? {}) as AnyRecord;
  return {
    id: id(r),
    email: r.email ?? '',
    firstName: r.firstName ?? '',
    lastName: r.lastName ?? '',
    phone: r.phone ?? undefined,
    role: (r.role ?? 'manager') as UserRole,
    status: toUserStatus(r),
    organizationId: r.organizationId ? String(r.organizationId) : undefined,
    organization: r.organization ? toOrganization(r.organization) : undefined,
    branchId: r.branchId ? String(r.branchId) : undefined,
    lastLoginAt: r.lastLoginAt ?? undefined,
    createdAt: r.createdAt ?? '',
    updatedAt: r.updatedAt ?? '',
  };
};

export const toBranch = (raw: unknown, organizationId: string, fallbackIndex = 0): Branch => {
  const r = (raw ?? {}) as AnyRecord;
  return {
    id: r._id ? String(r._id) : r.id ? String(r.id) : `${organizationId}:${fallbackIndex}`,
    name: r.name ?? '',
    address: r.address ?? undefined,
    phone: r.phone ?? undefined,
    organizationId,
    isActive: r.isActive ?? true,
    createdAt: r.createdAt ?? '',
    updatedAt: r.updatedAt ?? '',
  };
};

export const toOrganization = (raw: unknown): Organization => {
  const r = (raw ?? {}) as AnyRecord;
  const orgId = id(r);
  const tier = upper(r.subscriptionTier) as SubscriptionTier;
  const subStatus = upper(r.subscriptionStatus) as SubscriptionStatus;
  const limits = (r.limits ?? {}) as AnyRecord;
  const counts = (r._count ?? {}) as AnyRecord;
  const rawBranches = Array.isArray(r.branches) ? r.branches : [];
  const branches = rawBranches.map((b: unknown, i: number) => toBranch(b, orgId, i));

  return {
    id: orgId,
    name: r.name ?? '',
    slug: r.slug ?? '',
    subscriptionTier: tier || 'BASIC',
    subscriptionStatus: subStatus || 'ACTIVE',
    status: toOrgStatus(r),
    ownerId: r.ownerId ? String(r.ownerId) : '',
    owner: r.owner ? toUser(r.owner) : undefined,
    maxUsers: limits.maxUsers ?? r.maxUsers ?? 0,
    maxBranches: r.maxBranches ?? branches.length,
    maxDealsPerMonth: limits.maxDeals ?? r.maxDealsPerMonth ?? 0,
    branches,
    trialEndsAt: r.trialEndsAt ?? undefined,
    subscriptionEndsAt: r.subscriptionExpiresAt ?? r.subscriptionEndsAt ?? undefined,
    createdAt: r.createdAt ?? '',
    updatedAt: r.updatedAt ?? '',
    _count: {
      users: counts.users ?? 0,
      branches: counts.branches ?? branches.length,
      clients: counts.clients ?? 0,
      deals: counts.deals ?? 0,
    },
  };
};

export const toAuditLog = (raw: unknown): AuditLog => {
  const r = (raw ?? {}) as AnyRecord;
  return {
    id: id(r),
    userId: r.userId ? String(r.userId) : '',
    user: r.user ? toUser(r.user) : undefined,
    action: r.action,
    entityType: r.entityType,
    entityId: r.entityId ? String(r.entityId) : undefined,
    organizationId: r.organizationId ? String(r.organizationId) : undefined,
    organization: r.organization ? toOrganization(r.organization) : undefined,
    details: r.details ?? undefined,
    ipAddress: r.ipAddress ?? undefined,
    userAgent: r.userAgent ?? undefined,
    createdAt: r.createdAt ?? '',
  };
};

