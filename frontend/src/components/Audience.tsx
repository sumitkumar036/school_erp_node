import type { Targets } from '../types';

const Audience = ({ t }: { t?: Targets }) => <>
  <select name="sectionId"><option value="">Whole school / choose class</option>{t?.sections.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
  <select name="studentId"><option value="">All students</option>{t?.students.map(s => <option key={s.id} value={s.id}>{s.full_name}</option>)}</select>
</>;
export default Audience;
