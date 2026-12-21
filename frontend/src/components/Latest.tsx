import { useTranslation } from 'react-i18next';
import { useGet } from '../hooks/useGet';
import { icons, View } from '../config/navigation';

export default function Latest({ type, go }: { type: View; go: (v: View) => void }) {
  const { t } = useTranslation();
  const { data } = useGet<{ _id: string; title: string; date?: string }[]>(`/records/${type}`);
  const Icon = icons[type];
  return <button onClick={() => go(type)} className="panel text-left hover:border-teal-600">
    <h3 className="mb-3 flex items-center gap-2 text-lg font-bold"><Icon size={20} className="text-amber-500" />{t(type)}</h3>
    {data?.length === 0 && <p className="text-slate-500">Nothing new.</p>}
    {data?.slice(0, 3).map(i => <p key={i._id} className="border-t border-slate-100 py-2 dark:border-slate-800">{i.title}<span className="block text-sm text-slate-500">{i.date?.replace('T', ' ')}</span></p>)}
  </button>;
}
