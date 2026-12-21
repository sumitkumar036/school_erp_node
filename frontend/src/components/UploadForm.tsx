import { useGet } from '../hooks/useGet';
import { useSubmit } from '../hooks/useSubmit';
import Audience from './Audience';
import type { Targets } from '../types';
import { upload } from '../api/client';

export default function Upload() {
  const targets = useGet<Targets>('/records/targets');
  const { onSubmit, msg } = useSubmit(async (f, form) => {
    form.set('sectionIds', f.sectionId); form.set('studentIds', f.studentId);
    await upload(form);
  });
  return <form onSubmit={onSubmit} className="panel grid gap-2 sm:grid-cols-2">
    <input name="title" required placeholder="Title" />
    <select name="category">{['ELEARNING', 'HOMEWORK', 'CIRCULAR', 'REPORT_CARD', 'DOWNLOAD'].map(c => <option key={c}>{c}</option>)}</select>
    <Audience t={targets.data} />
    <input name="file" type="file" accept="application/pdf" required />
    <button className="btn">Upload PDF</button><p role="status">{msg}</p>
  </form>;
}
