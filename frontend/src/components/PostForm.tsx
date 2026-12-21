import { useGet } from '../hooks/useGet';
import { useSubmit } from '../hooks/useSubmit';
import Audience from './Audience';
import type { Targets } from '../types';
import { api } from '../api/client';

export default function PostForm({ type }: { type: string }) {
  const targets = useGet<Targets>('/records/targets');
  const { onSubmit, msg } = useSubmit(f => api(`/records/${type}`, f));
  return <form onSubmit={onSubmit} className="panel grid gap-2 sm:grid-cols-2">
    <input name="title" required placeholder="Title" />
    <input name="date" type={type === 'econnect' ? 'datetime-local' : 'date'} />
    <input name="body" placeholder="Details" className="sm:col-span-2" />
    {type === 'econnect' && <input name="link" type="url" required placeholder="https:// meeting link" className="sm:col-span-2" />}
    {type === 'remarks' && <select name="tone"><option value="positive">Positive</option><option value="negative">Negative</option></select>}
    <Audience t={targets.data} />
    <button className="btn">Post</button><p role="status">{msg}</p>
  </form>;
}
