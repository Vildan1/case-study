export type TaskPriority = 'low' | 'normal' | 'high' | 'urgent';
export type TaskStatus = 'pending' | 'approved' | 'rejected';
export type TaskCategory =
  | 'Teknik Destek'
  | 'İzin Talebi'
  | 'Satın Alma'
  | 'Diğer';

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

export interface AuthUser extends User {
  panel: 'user';
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface UserDashboardStats {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
}

export interface CreateTaskPayload {
  title: string;
  description: string;
  priority: TaskPriority;
  category: TaskCategory;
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
