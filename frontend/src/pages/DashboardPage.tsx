import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { LogOut, Menu } from 'lucide-react';
import { api } from '../api/client';
import { queryClient } from '../store';
import { loggedOut, wardSwitched, Session } from '../store/authSlice';
import Sidebar from '../components/Sidebar';
import Toggles from '../components/Toggles';
import type { View } from '../config/navigation';
import HomePage from './HomePage';
import AttendancePage from './AttendancePage';
import DocumentsPage from './DocumentsPage';
import SchoolsPage from './SchoolsPage';
import PeoplePage from './PeoplePage';
import RecordsPage from './RecordsPage';

export default function DashboardPage({ session: s }: { session: Session }) {
  const { t } = useTranslation(), dispatch = useDispatch();
  const [view, setView] = useState<View>(s.role === 'SUPER_ADMIN' ? 'schools' : 'home'), [menu, setMenu] = useState(false);
  const go = (v: View) => { setView(v); setMenu(false); };
  async function switchWard(wardId: number) {
    const r = await api<{ token: string }>('/auth/switch-ward', { wardId });
    go('home'); queryClient.removeQueries(); dispatch(wardSwitched({ token: r.token, wardId }));
  }
  const page = view === 'schools' ? <SchoolsPage /> : view === 'home' ? <HomePage go={go} /> : view === 'attendance' ? <AttendancePage />
    : view === 'documents' ? <DocumentsPage /> : view === 'people' ? <PeoplePage /> : <RecordsPage key={view} type={view} />;
  return <div className="min-h-screen lg:flex">
    <Sidebar view={view} open={menu} go={go} />
    <div className="min-w-0 flex-1">
      <header className="flex items-center gap-4 border-b border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-[#111d21]">
        <button className="lg:hidden" aria-label="Menu" onClick={() => setMenu(true)}><Menu /></button>
        <h1 className="flex-1 truncate text-xl font-bold">{t(view)}</h1>
        {s.wards.length > 1 && <select className="!py-1" aria-label={t('ward')} value={s.activeWardId ?? ''} onChange={e => switchWard(+e.target.value)}>{s.wards.map(w => <option key={w.id} value={w.id}>{w.full_name}</option>)}</select>}
        <Toggles />
        <button aria-label={t('logout')} onClick={() => { queryClient.clear(); dispatch(loggedOut()); }}><LogOut size={20} /></button>
      </header>
      <main className="mx-auto max-w-5xl space-y-5 p-4 lg:p-8">{page}</main>
    </div>
  </div>;
}
