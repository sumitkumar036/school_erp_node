import { useState } from 'react';
import { useGet } from '../hooks/useGet';
import PostForm from '../components/PostForm';
import { useAccess } from '../hooks/useAccess';
import type { Item } from '../types';

export default function Records({ type }: { type: string }) {
  const { staff } = useAccess();
  const { data, error } = useGet<Item[]>(`/records/${type}`);
  const [q, setQ] = useState('');
  const shown = data?.filter(i => `${i.title} ${i.body}`.toLowerCase().includes(q.toLowerCase()));
  return <div className="space-y-3">
    {staff && <PostForm type={type} />}
    <input className="w-full" placeholder="Search" value={q} onChange={e => setQ(e.target.value)} />
    {error && <p role="alert">{error.message}</p>}
    {shown?.length === 0 && <p>Nothing here yet.</p>}
    {shown?.map(i => <article key={i._id} className={`panel border-l-8 ${i.tone === 'negative' ? '!border-l-red-500' : i.tone === 'positive' ? '!border-l-green-500' : ''}`}>
      <h3 className="font-bold">{i.title}</h3><p className="text-sm text-slate-500">{i.date?.replace('T', ' ')}</p><p>{i.body}</p>
      {i.link && <a className="btn mt-2 inline-block" href={i.link} target="_blank" rel="noreferrer">Join</a>}
    </article>)}
  </div>;
}
