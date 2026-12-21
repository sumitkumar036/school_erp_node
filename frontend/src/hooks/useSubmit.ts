import { FormEvent, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';

export function useSubmit(send: (f: Record<string, string>, form: FormData) => Promise<unknown>) {
  const [msg, setMsg] = useState(''), qc = useQueryClient();
  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const el = e.currentTarget, form = new FormData(el);
    try { await send(Object.fromEntries(form) as Record<string, string>, form); el.reset(); setMsg('Saved'); qc.invalidateQueries(); }
    catch (x) { setMsg((x as Error).message); }
  }
  return { onSubmit, msg };
}
