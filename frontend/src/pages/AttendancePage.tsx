import { useState } from 'react';
import { useGet } from '../hooks/useGet';


type Month = { days: { day: string; status: string }[]; percentage: number | null };

const tones: Record<string, string> = { PRESENT: 'bg-green-500 text-white', ABSENT: 'bg-red-500 text-white', LEAVE: 'bg-amber-400 text-black', HOLIDAY: 'bg-violet-500 text-white' };

export default function Attendance() {
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
  const { data, error } = useGet<Month>(`/attendance?month=${month}`);
  const [y, m] = month.split('-').map(Number);
  const blanks = new Date(y, m - 1, 1).getDay(), length = new Date(y, m, 0).getDate();
  return <section className="panel max-w-xl space-y-4">
    <div className="flex items-center justify-between"><input type="month" value={month} onChange={e => e.target.value && setMonth(e.target.value)} />
      <b className="text-4xl text-teal-700 dark:text-teal-300">{data?.percentage ?? '–'}%</b></div>
    {error && <p role="alert">{error.message}</p>}
    <div className="grid grid-cols-7 gap-2 text-center">
      {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => <b key={i} className="text-slate-400">{d}</b>)}
      {Array.from({ length: blanks }, (_, i) => <span key={`b${i}`} />)}
      {Array.from({ length }, (_, i) => { const s = data?.days.find(d => +d.day.slice(8) === i + 1)?.status;
        return <span key={i} title={s?.toLowerCase()} className={`grid aspect-square place-items-center rounded-full ${s ? tones[s] : ''}`}>{i + 1}</span>; })}
    </div>
    <div className="flex flex-wrap gap-4 text-sm">{Object.entries(tones).map(([k, c]) => <span key={k} className="flex items-center gap-2"><i className={`h-3 w-3 rounded-full ${c}`} />{k.toLowerCase()}: {data?.days.filter(d => d.status === k).length ?? 0}</span>)}</div>
  </section>;
}
