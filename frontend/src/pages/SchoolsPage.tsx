import { useGet } from '../hooks/useGet';
import { useSubmit } from '../hooks/useSubmit';
import { api } from '../api/client';

export default function SchoolsPage() {
  const schools = useGet<{ code: string; name: string }[]>('/schools');
  const { onSubmit, msg } = useSubmit(f => api('/schools/onboard', f));
  return <>
    <form onSubmit={onSubmit} className="panel grid gap-3 sm:grid-cols-2">
      <h2 className="text-xl font-bold sm:col-span-2">Onboard a school</h2>
      <input name="name" required maxLength={150} placeholder="School name" />
      <input name="city" required placeholder="City" />
      <input name="adminUsername" required maxLength={80} placeholder="School admin username" />
      <input name="adminPassword" type="password" required minLength={10} autoComplete="new-password" placeholder="Admin password (10+ characters)" />
      <button className="btn">Create school</button>
      <p role="status" className="self-center">{msg}</p>
    </form>
    <section className="panel">
      <h2 className="mb-2 text-xl font-bold">Schools</h2>
      {schools.error && <p role="alert">{schools.error.message}</p>}
      {schools.data?.length === 0 && <p>No schools yet. Create the first one above.</p>}
      {schools.data?.map(s => <p key={s.code} className="flex justify-between gap-3 border-t border-slate-100 py-2 dark:border-slate-800"><span>{s.name}</span><b>{s.code}</b></p>)}
    </section>
  </>;
}
