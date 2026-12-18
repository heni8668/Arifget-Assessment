import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { AuthResult, AuthUser } from '../../types/api';

export type AuthStatus = 'idle' | 'restoring' | 'authenticated' | 'guest';

export interface AuthState {
  user: AuthUser | null;
  /** Kept in memory only: never written to localStorage, so XSS cannot lift a stored token. */
  accessToken: string | null;
  status: AuthStatus;
}

const initialState: AuthState = { user: null, accessToken: null, status: 'idle' };

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    sessionRestoring(state) {
      state.status = 'restoring';
    },
    authenticated(state, action: PayloadAction<AuthResult>) {
      state.user = action.payload.user;
      state.accessToken = action.payload.accessToken;
      state.status = 'authenticated';
    },
    tokenRefreshed(state, action: PayloadAction<string>) {
      state.accessToken = action.payload;
    },
    loggedOut() {
      return { user: null, accessToken: null, status: 'guest' as const };
    },
  },
});

export const { sessionRestoring, authenticated, tokenRefreshed, loggedOut } = authSlice.actions;
export const authReducer = authSlice.reducer;
