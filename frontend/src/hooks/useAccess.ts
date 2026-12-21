import { useApp } from '../store';
import type { View } from '../config/navigation';

export function useAccess() {
  const s = useApp(x => x.auth.session);
  const staff = s?.role === 'TEACHER' || s?.role === 'SCHOOL_ADMIN';
  const allowed = (v: View) => s?.role === 'SUPER_ADMIN' ? v === 'schools' : v === 'schools' ? false : v === 'attendance' ? !!s?.activeWardId : v === 'people' ? s?.role === 'SCHOOL_ADMIN' : true;
  const name = s?.wards.find(w => w.id === s.activeWardId)?.full_name ?? s?.role.replace('_', ' ').toLowerCase() ?? '';
  return { staff, allowed, name };
}
