// ===== User & Auth =====

export type UserRole = 'SUPER_ADMIN' | 'ADMIN_PARTNER' | 'super_admin' | 'admin_partner' | 'director' | 'manager' | 'cashier' | 'accountant' | 'security';

export type UserStatus = 'ACTIVE' | 'INACTIVE' | 'INVITED';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  role: UserRole;
  status: UserStatus;
  organizationId?: string;
  organization?: Organization;
  branchId?: string;
  branch?: Branch;
  lastLoginAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  user: User;
  tokens: AuthTokens;
}

// ===== Organization =====

export type SubscriptionTier = 'BASIC' | 'PRO' | 'PREMIUM';

export type SubscriptionStatus = 'ACTIVE' | 'TRIAL' | 'SUSPENDED' | 'EXPIRED';

export type OrganizationStatus = 'ACTIVE' | 'SUSPENDED' | 'DELETED';

export interface Organization {
  id: string;
  name: string;
  slug: string;
  subscriptionTier: SubscriptionTier;
  subscriptionStatus: SubscriptionStatus;
  status: OrganizationStatus;
  ownerId: string;
  owner?: User;
  maxUsers: number;
  maxBranches: number;
  maxDealsPerMonth: number;
  branches?: Branch[];
  trialEndsAt?: string;
  subscriptionEndsAt?: string;
  createdAt: string;
  updatedAt: string;
  _count?: {
    users: number;
    branches: number;
    clients: number;
    deals: number;
  };
}

// ===== Branch =====

export interface Branch {
  id: string;
  name: string;
  address?: string;
  phone?: string;
  organizationId: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  _count?: {
    users: number;
    clients: number;
    deals: number;
  };
}

// ===== Audit Log =====

export type AuditAction =
  | 'LOGIN'
  | 'LOGOUT'
  | 'CREATE'
  | 'UPDATE'
  | 'DELETE'
  | 'SUSPEND'
  | 'ACTIVATE'
  | 'INVITE'
  | 'SUBSCRIPTION_CHANGE';

export type AuditEntityType =
  | 'USER'
  | 'ORGANIZATION'
  | 'BRANCH'
  | 'CLIENT'
  | 'DEAL'
  | 'PAYMENT'
  | 'SUBSCRIPTION';

export interface AuditLog {
  id: string;
  userId: string;
  user?: User;
  action: AuditAction;
  entityType: AuditEntityType;
  entityId?: string;
  organizationId?: string;
  organization?: Organization;
  details?: Record<string, unknown>;
  ipAddress?: string;
  userAgent?: string;
  createdAt: string;
}

// ===== Dashboard / Reports =====

export interface GlobalDashboardStats {
  totalOrganizations: number;
  activeOrganizations: number;
  suspendedOrganizations: number;
  totalUsers: number;
  totalDeals: number;
  totalRevenue: number;
  totalClients: number;
  orgsByTier: { tier: SubscriptionTier; count: number }[];
  recentActivity: AuditLog[];
  monthlyGrowth: { month: string; orgs: number; users: number; revenue: number }[];
  topOrganizations: { id: string; name: string; deals: number; revenue: number }[];
}

// ===== API =====

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

// ===== Partner Invite =====

export interface InvitePartnerRequest {
  email: string;
  firstName: string;
  lastName: string;
}

// ===== Tariff =====

export interface TariffFeature {
  name: string;
  basic: boolean | string;
  pro: boolean | string;
  premium: boolean | string;
}

export interface TariffPlan {
  tier: SubscriptionTier;
  name: string;
  price: number;
  maxUsers: number;
  maxBranches: number;
  maxDealsPerMonth: number;
  features: string[];
}
