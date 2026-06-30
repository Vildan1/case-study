import { describe, expect, it } from 'vitest';

import tasksReducer, {
  approveTask,
  fetchDashboardStats,
  fetchPendingTasks,
  rejectTask,
} from './tasksSlice';
import type { Task } from '../../types';

describe('tasksSlice reducer', () => {
  const task: Task = {
    id: 't-pending',
    title: 'Pending task',
    description: 'Needs review',
    priority: 'high',
    category: 'Diğer',
    status: 'pending',
    createdBy: 'u1',
    createdAt: '2026-06-23T10:00:00.000Z',
  };

  const baseState = {
    pendingItems: [task],
    pendingPagination: { page: 1, limit: 10, total: 3, totalPages: 1 },
    allItems: [],
    stats: null,
    users: [],
    loading: false,
    actionLoading: false,
    error: null,
  };

  it('stores dashboard stats on fetchDashboardStats.fulfilled', () => {
    const stats = {
      pendingTotal: 5,
      approvedToday: 2,
      rejectedToday: 1,
      priorityDistribution: { low: 1, normal: 2, high: 1, urgent: 1 },
    };
    const state = tasksReducer(
      { ...baseState, loading: true },
      fetchDashboardStats.fulfilled(stats, ''),
    );
    expect(state.loading).toBe(false);
    expect(state.stats).toEqual(stats);
  });

  it('stores paginated pending tasks on fetchPendingTasks.fulfilled', () => {
    const payload = {
      data: [task],
      pagination: { page: 1, limit: 10, total: 1, totalPages: 1 },
    };
    const state = tasksReducer(
      { ...baseState, loading: true },
      fetchPendingTasks.fulfilled(payload, '', { page: 1, limit: 10 }),
    );
    expect(state.loading).toBe(false);
    expect(state.pendingItems).toEqual([task]);
    expect(state.pendingPagination).toEqual(payload.pagination);
  });

  it('removes approved task from pending list and decrements total', () => {
    const approved = { ...task, status: 'approved' as const, reviewedAt: '2026-06-23T11:00:00.000Z' };
    const state = tasksReducer(
      { ...baseState, actionLoading: true },
      approveTask.fulfilled(approved, '', task.id),
    );
    expect(state.actionLoading).toBe(false);
    expect(state.pendingItems).toHaveLength(0);
    expect(state.pendingPagination?.total).toBe(2);
  });

  it('removes rejected task from pending list', () => {
    const rejected = {
      ...task,
      status: 'rejected' as const,
      rejectionReason: 'Eksik bilgi',
      reviewedAt: '2026-06-23T11:00:00.000Z',
    };
    const state = tasksReducer(
      { ...baseState, actionLoading: true },
      rejectTask.fulfilled(rejected, '', { taskId: task.id, rejectionReason: 'Eksik bilgi' }),
    );
    expect(state.actionLoading).toBe(false);
    expect(state.pendingItems).toHaveLength(0);
    expect(state.pendingPagination?.total).toBe(2);
  });

  it('stores error on approveTask.rejected', () => {
    const state = tasksReducer(
      { ...baseState, actionLoading: true },
      approveTask.rejected(new Error('fail'), '', task.id, 'approveFailed'),
    );
    expect(state.actionLoading).toBe(false);
    expect(state.error).toBe('approveFailed');
  });
});
