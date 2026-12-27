import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { User } from '@/types/auth';
import { setAccessToken } from '@/lib/tokenStore';

export interface AuthState {
  user: User | null;
  accessToken: string | null;
  status: 'bootstrapping' | 'authenticated' | 'unauthenticated';
  notice: string | null;
}

const initialState: AuthState = {
  user: null,
  accessToken: null,
  status: 'bootstrapping',
  notice: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setSession(state, action: PayloadAction<{ user: User; accessToken: string }>) {
      state.user = action.payload.user;
      state.accessToken = action.payload.accessToken;
      state.status = 'authenticated';
      state.notice = null;
      setAccessToken(action.payload.accessToken);
    },
    setUser(state, action: PayloadAction<User>) {
      state.user = action.payload;
    },
    clearSession(state, action: PayloadAction<string | null | undefined>) {
      state.user = null;
      state.accessToken = null;
      state.status = 'unauthenticated';
      state.notice = action.payload ?? null;
      setAccessToken(null);
    },
    clearNotice(state) {
      state.notice = null;
    },
  },
});

export const { setSession, setUser, clearSession, clearNotice } = authSlice.actions;
export default authSlice.reducer;
