import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { api } from '../../services/api';
import type {
  AdminDashboardStats,
  PaginatedResponse,
  PendingTasksQuery,
  Task,
  User,
} from '../../types';
import { getApiError } from '../../utils/getApiError';

interface TasksState {
  pendingItems: Task[];
  pendingPagination: PaginatedResponse<Task>['pagination'] | null;
  allItems: Task[];
  stats: AdminDashboardStats | null;
  users: User[];
  loading: boolean;
  actionLoading: boolean;
  error: string | null;
}

const initialState: TasksState = {
  pendingItems: [],
  pendingPagination: null,
  allItems: [],
  stats: null,
  users: [],
  loading: false,
  actionLoading: false,
  error: null,
};

export const fetchUsers = createAsyncThunk<User[], void, { rejectValue: string }>(
  'tasks/fetchUsers',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get<User[]>('/users');
      return data;
    } catch (err: unknown) {
      return rejectWithValue(getApiError(err, 'usersLoadFailed'));
    }
  },
);

export const fetchDashboardStats = createAsyncThunk<
  AdminDashboardStats,
  void,
  { rejectValue: string }
>('tasks/fetchDashboardStats', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get<AdminDashboardStats>('/dashboard/stats');
    return data;
  } catch (err: unknown) {
    return rejectWithValue(getApiError(err, 'statsLoadFailed'));
  }
});

export const fetchPendingTasks = createAsyncThunk<
  PaginatedResponse<Task>,
  PendingTasksQuery,
  { rejectValue: string }
>('tasks/fetchPendingTasks', async (query, { rejectWithValue }) => {
  try {
    const { data } = await api.get<PaginatedResponse<Task>>('/tasks', {
      params: {
        status: 'pending',
        priority: query.priority || undefined,
        category: query.category || undefined,
        search: query.search || undefined,
        page: query.page ?? 1,
        limit: query.limit ?? 10,
      },
    });
    return data;
  } catch (err: unknown) {
    return rejectWithValue(getApiError(err, 'requestsLoadFailed'));
  }
});

export const fetchAllTasks = createAsyncThunk<
  Task[],
  { status?: string; priority?: string; category?: string },
  { rejectValue: string }
>('tasks/fetchAllTasks', async (query, { rejectWithValue }) => {
  try {
    const { data } = await api.get<Task[]>('/tasks', { params: query });
    return data;
  } catch (err: unknown) {
    return rejectWithValue(getApiError(err, 'requestsLoadFailed'));
  }
});

export const approveTask = createAsyncThunk<Task, string, { rejectValue: string }>(
  'tasks/approveTask',
  async (taskId, { rejectWithValue }) => {
    try {
      const { data } = await api.patch<Task>(`/tasks/${taskId}/approve`);
      return data;
    } catch (err: unknown) {
      return rejectWithValue(getApiError(err, 'approveFailed'));
    }
  },
);

export const rejectTask = createAsyncThunk<
  Task,
  { taskId: string; rejectionReason: string },
  { rejectValue: string }
>('tasks/rejectTask', async ({ taskId, rejectionReason }, { rejectWithValue }) => {
  try {
    const { data } = await api.patch<Task>(`/tasks/${taskId}/reject`, {
      rejectionReason,
    });
    return data;
  } catch (err: unknown) {
    return rejectWithValue(getApiError(err, 'rejectFailed'));
  }
});

const tasksSlice = createSlice({
  name: 'tasks',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.users = action.payload;
      })
      .addCase(fetchDashboardStats.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDashboardStats.fulfilled, (state, action) => {
        state.loading = false;
        state.stats = action.payload;
      })
      .addCase(fetchDashboardStats.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'generic';
      })
      .addCase(fetchPendingTasks.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPendingTasks.fulfilled, (state, action) => {
        state.loading = false;
        state.pendingItems = action.payload.data;
        state.pendingPagination = action.payload.pagination;
      })
      .addCase(fetchPendingTasks.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'generic';
      })
      .addCase(fetchAllTasks.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAllTasks.fulfilled, (state, action) => {
        state.loading = false;
        state.allItems = action.payload;
      })
      .addCase(fetchAllTasks.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'generic';
      })
      .addCase(approveTask.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
      })
      .addCase(approveTask.fulfilled, (state, action) => {
        state.actionLoading = false;
        state.pendingItems = state.pendingItems.filter((t) => t.id !== action.payload.id);
        if (state.pendingPagination) {
          state.pendingPagination.total = Math.max(0, state.pendingPagination.total - 1);
        }
      })
      .addCase(approveTask.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload ?? 'approveFailed';
      })
      .addCase(rejectTask.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
      })
      .addCase(rejectTask.fulfilled, (state, action) => {
        state.actionLoading = false;
        state.pendingItems = state.pendingItems.filter((t) => t.id !== action.payload.id);
        if (state.pendingPagination) {
          state.pendingPagination.total = Math.max(0, state.pendingPagination.total - 1);
        }
      })
      .addCase(rejectTask.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload ?? 'rejectFailed';
      });
  },
});

export default tasksSlice.reducer;
