import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { QueryClientProvider } from '@tanstack/react-query';
import { store, queryClient } from './store';
import App from './App';
import './i18n';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <Provider store={store}><QueryClientProvider client={queryClient}><App /></QueryClientProvider></Provider>);
