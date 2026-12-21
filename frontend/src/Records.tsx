import { FormEvent, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import i18n from 'i18next';
import { api, useGet } from './api';
import { store, useApp } from './store';

i18n.addResources('en', 'translation', { news: 'News', remarks: 'Remarks', calendar: 'Calendar', achievements: 'Achievements', syllabus: 'Syllabus', people: 'Add students' });
i18n.addResources('hi', 'translation', { news: 'समाचार', remarks: 'टिप्पणियाँ', calendar: 'कैलेंडर', achievements: 'उपलब्धियाँ', syllabus: 'पाठ्यक्रम', people: 'छात्र जोड़ें' });

type Targets = { sections: { id: number; name: string }[]; students: { id: number; full_name: string }[] };
type Item = { _id: string; title: string; body?: string; date?: string; link?: string; tone?: string };

function useSubmit(send: (f: Record<string, string>, form: FormData) => Promise<unknown>) {
  const [msg, setMsg] = useState(''), qc = useQueryClient();
  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const el = e.currentTarget, form = new FormData(el);
    try { await send(Object.fromEntries(form) as Record<string, string>, form); el.reset(); setMsg('Saved'); qc.invalidateQueries(); }
    catch (x) { setMsg((x as Error).message); }
  }
  return { onSubmit, msg };
}
const Audience = ({ t }: { t?: Targets }) => <>
  <select name="sectionId"><option value="">Whole school / choose class</option>{t?.sections.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
  <select name="studentId"><option value="">All students</option>{t?.students.map(s => <option key={s.id} value={s.id}>{s.full_name}</option>)}</select>
</>;

function PostForm({ type }: { type: string }) {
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

export default function Records({ type }: { type: string }) {
  const role = useApp(s => s.auth.session!.role);
  const { data, error } = useGet<Item[]>(`/records/${type}`);
  const [q, setQ] = useState('');
  const shown = data?.filter(i => `${i.title} ${i.body}`.toLowerCase().includes(q.toLowerCase()));
  return <div className="space-y-3">
    {(role === 'TEACHER' || role === 'SCHOOL_ADMIN') && <PostForm type={type} />}
    <input className="w-full" placeholder="Search" value={q} onChange={e => setQ(e.target.value)} />
    {error && <p role="alert">{error.message}</p>}
    {shown?.length === 0 && <p>Nothing here yet.</p>}
    {shown?.map(i => <article key={i._id} className={`panel border-l-8 ${i.tone === 'negative' ? '!border-l-red-500' : i.tone === 'positive' ? '!border-l-green-500' : ''}`}>
      <h3 className="font-bold">{i.title}</h3><p className="text-sm text-slate-500">{i.date?.replace('T', ' ')}</p><p>{i.body}</p>
      {i.link && <a className="btn mt-2 inline-block" href={i.link} target="_blank" rel="noreferrer">Join</a>}
    </article>)}
  </div>;
}

export function People() {
  const targets = useGet<Targets>('/records/targets');
  const section = useSubmit(f => api('/admin/sections', f));
  const student = useSubmit(f => api('/admin/students', { ...f, sectionId: Number(f.sectionId),
    parent: { username: f.parent, password: f.password, relation: 'Parent' } }));
  return <div className="space-y-3">
    <form onSubmit={section.onSubmit} className="panel flex gap-2"><input name="name" required placeholder="Class, e.g. 1-B" /><button className="btn">Add class</button><p>{section.msg}</p></form>
    <form onSubmit={student.onSubmit} className="panel grid gap-2 sm:grid-cols-2">
      <input name="fullName" required placeholder="Student name" /><input name="admissionNo" required placeholder="Admission number" />
      <select name="sectionId" required><option value="">Class</option>{targets.data?.sections.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
      <input name="parent" required placeholder="Parent username (reuse for siblings)" />
      <input name="password" type="password" minLength={10} required placeholder="Parent password" />
      <button className="btn">Add student</button><p role="status">{student.msg}</p>
    </form>
  </div>;
}

export function Upload() {
  const targets = useGet<Targets>('/records/targets');
  const { onSubmit, msg } = useSubmit(async (f, form) => {
    form.set('sectionIds', f.sectionId); form.set('studentIds', f.studentId);
    const res = await fetch(`${import.meta.env.VITE_API_URL}/documents`, { method: 'POST', body: form,
      headers: { Authorization: `Bearer ${store.getState().auth.session!.token}` } });
    if (!res.ok) throw new Error((await res.json()).error);
  });
  return <form onSubmit={onSubmit} className="panel grid gap-2 sm:grid-cols-2">
    <input name="title" required placeholder="Title" />
    <select name="category">{['ELEARNING', 'HOMEWORK', 'CIRCULAR', 'REPORT_CARD', 'DOWNLOAD'].map(c => <option key={c}>{c}</option>)}</select>
    <Audience t={targets.data} />
    <input name="file" type="file" accept="application/pdf" required />
    <button className="btn">Upload PDF</button><p role="status">{msg}</p>
  </form>;
}
