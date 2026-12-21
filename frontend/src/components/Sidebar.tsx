import { useTranslation } from 'react-i18next';
import { GraduationCap } from 'lucide-react';
import { groups, icons, View } from '../config/navigation';
import { useAccess } from '../hooks/useAccess';

export default function Sidebar({ view, open, go }: { view: View; open: boolean; go: (v: View) => void }) {
  const { t } = useTranslation(), { allowed } = useAccess();
  const link = (v: View) => { const Icon = icons[v]; return <button key={v} onClick={() => go(v)} className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left ${view === v ? 'bg-amber-400 font-bold text-[#0f4c45]' : 'text-teal-50 hover:bg-white/10'}`}><Icon size={19} />{t(v)}</button>; };
  return <aside className={`${open ? 'block' : 'hidden'} fixed inset-0 z-20 overflow-y-auto bg-[#0f4c45] p-4 lg:sticky lg:top-0 lg:block lg:h-screen lg:w-64 lg:shrink-0`}>
    <div className="mb-6 flex gap-3 text-white"><GraduationCap className="shrink-0 text-amber-400" size={32} /><b>{sessionStorage.getItem('schoolName') ?? 'School ERP'}</b></div>
    {allowed('home') && link('home')}
    {groups.map(([g, items]) => items.some(allowed) && <div key={g} className="mt-5"><p className="px-3 pb-1 text-sm text-teal-300">{t(g)}</p>{items.filter(allowed).map(link)}</div>)}
  </aside>;
}
