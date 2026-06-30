import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { api, TOKEN_KEY } from '../../services/api';
import { parseAuthToken } from '../../utils/authToken';
import { getApiError } from '../../utils/getApiError';
import type { AdminRole, AuthResponse, LoginCredentials, AdminUser } from '../../types';

interface AuthState {
  user: AdminUser | null;
  token: string | null;
  loading: boolean;
  error: string | null;
}

const storedToken = localStorage.getItem(TOKEN_KEY);
const tokenPayload = storedToken ? parseAuthToken(storedToken) : null;

const initialState: AuthState = {
  user:
    tokenPayload?.role && tokenPayload.panel === 'admin'
      ? {
          id: tokenPayload.id,
          name: tokenPayload.name,
          email: tokenPayload.email,
          role: tokenPayload.role as AdminRole,
        }
      : null,
  token: storedToken,
  loading: false,
  error: null,
};

export const login = createAsyncThunk<
  AuthResponse,
  LoginCredentials,
  { rejectValue: string }
>('auth/login', async (credentials, { rejectWithValue }) => {
  try {
    const { data } = await api.post<AuthResponse>('/auth/login', {
      ...credentials,
      panel: 'admin',
    });
    localStorage.setItem(TOKEN_KEY, data.token);
    return data;
  } catch (err: unknown) {
    return rejectWithValue(getApiError(err, 'loginFailed'));
  }
});

export const logout = createAsyncThunk('auth/logout', async () => {
  localStorage.removeItem(TOKEN_KEY);
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.loading = false;
        state.token = action.payload.token;
        state.user = action.payload.user;
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'loginRejected';
      })
      .addCase(logout.fulfilled, (state) => {
        state.user = null;
        state.token = null;
      });
  },
});

export const { clearError } = authSlice.actions;
export default authSlice.reducer;
