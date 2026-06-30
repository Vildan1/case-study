export type TaskPriority = 'low' | 'normal' | 'high' | 'urgent';
export type TaskStatus = 'pending' | 'approved' | 'rejected';
export type TaskCategory =
  | 'Teknik Destek'
  | 'İzin Talebi'
  | 'Satın Alma'
  | 'Diğer';
export type AdminRole = 'Admin' | 'Moderator' | 'Viewer';

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: TaskPriority;
  category: TaskCategory;
  status: TaskStatus;
  createdBy: string;
  createdAt: string;
  updatedAt?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  rejectionReason?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  department: string;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  user: AdminUser;
}

export interface AdminDashboardStats {
  pendingTotal: number;
  approvedToday: number;
  rejectedToday: number;
  priorityDistribution: Record<TaskPriority, number>;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface CreateAdminUserPayload {
  name: string;
  email: string;
  password: string;
  role: AdminRole;
}

export interface UpdateAdminUserPayload {
  name?: string;
  email?: string;
  password?: string;
  role?: AdminRole;
}

export interface PendingTasksQuery {
  priority?: TaskPriority | '';
  category?: TaskCategory | '';
  search?: string;
  page?: number;
  limit?: number;
}
