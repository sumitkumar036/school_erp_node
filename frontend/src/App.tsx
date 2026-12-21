import { useEffect } from 'react';
import i18n from './i18n';
import { useApp } from './store';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';

export default function App() {
  const session = useApp(s => s.auth.session), { dark, lang } = useApp(s => s.ui);
  useEffect(() => { document.documentElement.classList.toggle('dark', dark); }, [dark]);
  useEffect(() => { i18n.changeLanguage(lang); document.documentElement.lang = lang; }, [lang]);
  return session ? <DashboardPage key={session.schoolId} session={session} /> : <LoginPage />;
}
