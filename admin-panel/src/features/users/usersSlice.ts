import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { api } from '../../services/api';
import type {
  AdminUser,
  CreateAdminUserPayload,
  UpdateAdminUserPayload,
} from '../../types';
import { getApiError } from '../../utils/getApiError';

interface UsersState {
  items: AdminUser[];
  loading: boolean;
  actionLoading: boolean;
  error: string | null;
}

const initialState: UsersState = {
  items: [],
  loading: false,
  actionLoading: false,
  error: null,
};

export const fetchAdminUsers = createAsyncThunk<AdminUser[], void, { rejectValue: string }>(
  'users/fetchAdminUsers',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get<AdminUser[]>('/admin/users');
      return data;
    } catch (err: unknown) {
      return rejectWithValue(getApiError(err, 'usersLoadFailed'));
    }
  },
);

export const createAdminUser = createAsyncThunk<
  AdminUser,
  CreateAdminUserPayload,
  { rejectValue: string }
>('users/createAdminUser', async (payload, { rejectWithValue }) => {
  try {
    const { data } = await api.post<AdminUser>('/admin/users', payload);
    return data;
  } catch (err: unknown) {
    return rejectWithValue(getApiError(err, 'userCreateFailed'));
  }
});

export const updateAdminUser = createAsyncThunk<
  AdminUser,
  { id: string; payload: UpdateAdminUserPayload },
  { rejectValue: string }
>('users/updateAdminUser', async ({ id, payload }, { rejectWithValue }) => {
  try {
    const { data } = await api.put<AdminUser>(`/admin/users/${id}`, payload);
    return data;
  } catch (err: unknown) {
    return rejectWithValue(getApiError(err, 'userUpdateFailed'));
  }
});

export const deleteAdminUser = createAsyncThunk<string, string, { rejectValue: string }>(
  'users/deleteAdminUser',
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`/admin/users/${id}`);
      return id;
    } catch (err: unknown) {
      return rejectWithValue(getApiError(err, 'userDeleteFailed'));
    }
  },
);

const usersSlice = createSlice({
  name: 'users',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAdminUsers.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAdminUsers.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchAdminUsers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'generic';
      })
      .addCase(createAdminUser.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
      })
      .addCase(createAdminUser.fulfilled, (state, action) => {
        state.actionLoading = false;
        state.items.push(action.payload);
      })
      .addCase(createAdminUser.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload ?? 'generic';
      })
      .addCase(updateAdminUser.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
      })
      .addCase(updateAdminUser.fulfilled, (state, action) => {
        state.actionLoading = false;
        const index = state.items.findIndex((u) => u.id === action.payload.id);
        if (index !== -1) state.items[index] = action.payload;
      })
      .addCase(updateAdminUser.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload ?? 'generic';
      })
      .addCase(deleteAdminUser.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
      })
      .addCase(deleteAdminUser.fulfilled, (state, action) => {
        state.actionLoading = false;
        state.items = state.items.filter((u) => u.id !== action.payload);
      })
      .addCase(deleteAdminUser.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload ?? 'generic';
      });
  },
});

export default usersSlice.reducer;
