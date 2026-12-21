import jwt from 'jsonwebtoken';
import { rows } from './db.js';

export const sign = (u, activeWardId = null) => jwt.sign(
  { userId: u.id, schoolId: u.school_id, role: u.role, activeWardId, v: u.token_version },
  process.env.JWT_SECRET, { expiresIn: '1h' });

export const wardsOf = (u) => u.role === 'PARENT'
  ? rows(`SELECT s.id, s.full_name, s.section_id FROM guardian_students g
          JOIN students s ON s.school_id=g.school_id AND s.id=g.student_id
          WHERE g.school_id=? AND g.user_id=? ORDER BY s.id`, [u.school_id, u.id])
  : u.role === 'STUDENT'
    ? rows('SELECT id, full_name, section_id FROM students WHERE school_id=? AND user_id=?', [u.school_id, u.id])
    : Promise.resolve([]);

export async function authenticate(req, res, next) {
  let t;
  try {
    t = jwt.verify(req.headers.authorization?.split(' ')[1], process.env.JWT_SECRET, { algorithms: ['HS256'] });
  } catch { return res.status(401).json({ error: 'Invalid token' }); }
  const [u] = await rows('SELECT * FROM users WHERE id=? AND school_id=?', [t.userId, t.schoolId]);
  if (!u || u.token_version !== t.v) return res.status(401).json({ error: 'Session revoked' });
  // Ward links are re-read on every request, so unlinking takes effect immediately.
  const ward = (await wardsOf(u)).find(w => w.id === t.activeWardId) ?? null;
  const sectionIds = u.role === 'TEACHER'
    ? (await rows('SELECT section_id FROM teacher_sections WHERE school_id=? AND user_id=?', [u.school_id, u.id])).map(r => r.section_id)
    : [];
  req.auth = { user: u, userId: u.id, schoolId: u.school_id, role: u.role, ward, sectionIds };
  next();
}
export const allow = (...roles) => (req, res, next) =>
  roles.includes(req.auth.role) ? next() : res.status(403).json({ error: 'Forbidden' });
