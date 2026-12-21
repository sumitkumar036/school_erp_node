import { configureStore } from '@reduxjs/toolkit';
import { useSelector } from 'react-redux';
import { QueryClient } from '@tanstack/react-query';
import auth from './authSlice';
import ui from './uiSlice';
export const store = configureStore({ reducer: { auth, ui } });
export type State = ReturnType<typeof store.getState>;
export const useApp = useSelector.withTypes<State>();
export const queryClient = new QueryClient();
store.subscribe(() => {
  const { auth, ui } = store.getState();
  auth.session ? sessionStorage.setItem('session', JSON.stringify(auth.session)) : sessionStorage.removeItem('session');
  localStorage.setItem('dark', ui.dark ? '1' : '0');
  localStorage.setItem('lang', ui.lang);
});
