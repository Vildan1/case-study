import { describe, expect, it } from 'vitest';

import tasksReducer, { createTask } from './tasksSlice';
import type { Task } from '../../types';

describe('tasksSlice reducer', () => {
  const task: Task = {
    id: 't1',
    title: 'New request',
    description: 'Description here',
    priority: 'normal',
    category: 'Diğer',
    status: 'pending',
    createdBy: 'u1',
    createdAt: '2026-06-23T10:00:00.000Z',
  };

  it('prepends created task and updates stats', () => {
    const state = tasksReducer(
      {
        items: [],
        stats: { total: 2, pending: 1, approved: 1, rejected: 0 },
        loading: false,
        createLoading: true,
        error: null,
      },
      createTask.fulfilled(task, '', {
        title: task.title,
        description: task.description,
        priority: task.priority,
        category: task.category,
      }),
    );

    expect(state.createLoading).toBe(false);
    expect(state.items).toHaveLength(1);
    expect(state.items[0]).toEqual(task);
    expect(state.stats).toEqual({ total: 3, pending: 2, approved: 1, rejected: 0 });
  });

  it('does not mutate stats when stats is null', () => {
    const state = tasksReducer(
      {
        items: [],
        stats: null,
        loading: false,
        createLoading: true,
        error: null,
      },
      createTask.fulfilled(task, '', {
        title: task.title,
        description: task.description,
        priority: task.priority,
        category: task.category,
      }),
    );

    expect(state.stats).toBeNull();
    expect(state.items).toHaveLength(1);
  });
});
