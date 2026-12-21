import { createSlice } from '@reduxjs/toolkit';
const slice = createSlice({
  name: 'ui',
  initialState: { dark: localStorage.getItem('dark') === '1', lang: localStorage.getItem('lang') || 'en' },
  reducers: {
    toggleDark: s => { s.dark = !s.dark; },
    toggleLang: s => { s.lang = s.lang === 'en' ? 'hi' : 'en'; }
  }
});
export const { toggleDark, toggleLang } = slice.actions;
export default slice.reducer;
