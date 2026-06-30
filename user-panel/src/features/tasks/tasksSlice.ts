import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { api } from '../../services/api';
import type { RootState } from '../../app/store';
import type { CreateTaskPayload, Task, UserDashboardStats } from '../../types';
import { getApiError } from '../../utils/getApiError';

interface TasksState {
  items: Task[];
  stats: UserDashboardStats | null;
  loading: boolean;
  createLoading: boolean;
  error: string | null;
}

const initialState: TasksState = {
  items: [],
  stats: null,
  loading: false,
  createLoading: false,
  error: null,
};

function getUserId(getState: () => RootState): string | null {
  return getState().auth.user?.id ?? null;
}

export const fetchDashboardData = createAsyncThunk<
  { stats: UserDashboardStats; items: Task[] },
  void,
  { state: RootState; rejectValue: string }
>('tasks/fetchDashboardData', async (_, { getState, rejectWithValue }) => {
  const userId = getUserId(getState);
  if (!userId) return rejectWithValue('sessionNotFound');

  try {
    const [{ data: stats }, { data: items }] = await Promise.all([
      api.get<UserDashboardStats>('/dashboard/stats'),
      api.get<Task[]>('/tasks', { params: { createdBy: userId } }),
    ]);
    return { stats, items };
  } catch {
    return rejectWithValue('dashboardLoadFailed');
  }
});

export const fetchMyTasks = createAsyncThunk<
  Task[],
  void,
  { state: RootState; rejectValue: string }
>('tasks/fetchMyTasks', async (_, { getState, rejectWithValue }) => {
  const userId = getUserId(getState);
  if (!userId) return rejectWithValue('sessionNotFound');

  try {
    const { data } = await api.get<Task[]>('/tasks', {
      params: { createdBy: userId },
    });
    return data;
  } catch {
    return rejectWithValue('requestsLoadFailed');
  }
});

export const createTask = createAsyncThunk<
  Task,
  CreateTaskPayload,
  { rejectValue: string }
>('tasks/createTask', async (payload, { rejectWithValue }) => {
  try {
    const { data } = await api.post<Task>('/tasks', payload);
    return data;
  } catch (err: unknown) {
    return rejectWithValue(getApiError(err, 'createFailed'));
  }
});

const tasksSlice = createSlice({
  name: 'tasks',
  initialState,
  reducers: {
    clearTasksError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDashboardData.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDashboardData.fulfilled, (state, action) => {
        state.loading = false;
        state.stats = action.payload.stats;
        state.items = action.payload.items;
      })
      .addCase(fetchDashboardData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'generic';
      })
      .addCase(fetchMyTasks.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMyTasks.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchMyTasks.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'generic';
      })
      .addCase(createTask.pending, (state) => {
        state.createLoading = true;
        state.error = null;
      })
      .addCase(createTask.fulfilled, (state, action) => {
        state.createLoading = false;
        state.items = [action.payload, ...state.items];
        if (state.stats) {
          state.stats.total += 1;
          state.stats.pending += 1;
        }
      })
      .addCase(createTask.rejected, (state, action) => {
        state.createLoading = false;
        state.error = action.payload ?? 'createFailed';
      });
  },
});

export const { clearTasksError } = tasksSlice.actions;
export default tasksSlice.reducer;
