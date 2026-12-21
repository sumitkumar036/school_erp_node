import { createSlice, PayloadAction } from '@reduxjs/toolkit';
export interface Ward { id: number; full_name: string }
export interface Session { token: string; role: string; schoolId: number; wards: Ward[]; activeWardId: number | null }
const saved = sessionStorage.getItem('session');
const slice = createSlice({
  name: 'auth',
  initialState: { session: (saved ? JSON.parse(saved) : null) as Session | null },
  reducers: {
    loggedIn: (s, a: PayloadAction<Session>) => { s.session = a.payload; },
    wardSwitched: (s, a: PayloadAction<{ token: string; wardId: number }>) => {
      if (s.session) { s.session.token = a.payload.token; s.session.activeWardId = a.payload.wardId; }
    },
    loggedOut: s => { s.session = null; }
  }
});
export const { loggedIn, wardSwitched, loggedOut } = slice.actions;
export default slice.reducer;
