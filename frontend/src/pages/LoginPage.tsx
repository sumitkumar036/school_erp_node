import { FormEvent, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { GraduationCap } from 'lucide-react';
import { api } from '../api/client';
import { queryClient } from '../store';
import { loggedIn, Session } from '../store/authSlice';
import Toggles from '../components/Toggles';

export default function Login() {
  const { t } = useTranslation(), dispatch = useDispatch();
  const [school, setSchool] = useState<{ code: string; name: string; logo_url?: string } | null>(null);
  const [error, setError] = useState(''), [busy, setBusy] = useState(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setError(''); setBusy(true);
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    try {
      if (!school) return setSchool(await api(`/schools/${encodeURIComponent(f.code.trim())}`));
      const r = await api<Session>('/auth/login', { ...f, schoolCode: school.code });
      queryClient.clear(); sessionStorage.setItem('schoolName', school.name);
      dispatch(loggedIn({ ...r, activeWardId: r.wards[0]?.id ?? null }));
    } catch (x) { setError((x as Error).message); } finally { setBusy(false); }
  }
  return <div className="grid min-h-screen lg:grid-cols-[1.2fr_1fr]">
    <div className="relative flex flex-col justify-between gap-8 overflow-hidden bg-[#0f4c45] p-8 text-white lg:p-16">
      <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full border-[48px] border-amber-400/20" />
      <GraduationCap size={56} className="text-amber-400" />
      <div><h1 className="text-4xl font-extrabold leading-tight lg:text-6xl">{school?.name ?? 'Your school, in one place'}</h1>
        <p className="mt-4 max-w-md text-lg text-teal-100">Attendance, homework, circulars and report cards for parents, students and teachers.</p></div>
      <ul className="hidden gap-6 text-teal-100 lg:flex"><li>Encrypted documents</li><li>One login for siblings</li><li>English and हिन्दी</li></ul>
    </div>
    <div className="flex flex-col p-6">
      <div className="self-end"><Toggles /></div>
      <form key={school ? 'login' : 'code'} onSubmit={submit} className="m-auto flex w-full max-w-sm flex-col gap-4 py-10">
        <h2 className="text-3xl font-bold">{t('signIn')}</h2>
        {school ? <>
          <input name="username" required autoFocus aria-label={t('username')} placeholder={t('username')} />
          <input name="password" type="password" required aria-label={t('password')} placeholder={t('password')} />
        </> : <input name="code" required autoFocus aria-label={t('schoolCode')} placeholder={t('schoolCode')} />}
        <button className="btn" disabled={busy}>{busy ? t('loading') : t(school ? 'signIn' : 'proceed')}</button>
        {school && <button type="button" className="text-teal-700 dark:text-teal-300" onClick={() => { setSchool(null); setError(''); }}>{t('changeSchool')}</button>}
        {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-red-700">{error}</p>}
      </form>
    </div>
  </div>;
}
