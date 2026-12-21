import { useTranslation } from 'react-i18next';
import Latest from '../components/Latest';
import { useAccess } from '../hooks/useAccess';
import type { View } from '../config/navigation';

export default function HomePage({ go }: { go: (v: View) => void }) {
  const { t, i18n } = useTranslation(), { allowed, name } = useAccess();
  return <>
    <section className="rounded-3xl bg-gradient-to-br from-[#0f4c45] to-[#1b7a6c] p-6 text-white lg:p-10">
      <p className="text-teal-100">{new Date().toLocaleDateString(i18n.language === 'hi' ? 'hi-IN' : 'en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
      <h2 className="text-3xl font-extrabold capitalize lg:text-4xl">{name}</h2>
      <div className="mt-6 flex flex-wrap gap-3">{(['attendance', 'homework', 'documents', 'people'] as View[]).filter(allowed).map(v =>
        <button key={v} onClick={() => go(v)} className="rounded-xl bg-white/15 px-4 py-2 font-semibold hover:bg-white/25">{t(v)}</button>)}</div>
    </section>
    <div className="grid gap-5 md:grid-cols-3">{(['homework', 'circulars', 'calendar'] as View[]).map(v => <Latest key={v} type={v} go={go} />)}</div>
  </>;
}
