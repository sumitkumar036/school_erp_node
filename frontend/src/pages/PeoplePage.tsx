import { useGet } from '../hooks/useGet';
import { useSubmit } from '../hooks/useSubmit';
import { api } from '../api/client';
import type { Targets } from '../types';

export default function People() {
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
