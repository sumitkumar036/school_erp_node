import { Router } from 'express';
import bcrypt from 'bcryptjs';
import rateLimit from 'express-rate-limit';
import { sql, rows } from './db.js';
import { sign, wardsOf, authenticate, allow } from './auth.js';

const r = Router();
const limit = rateLimit({ windowMs: 15 * 60e3, limit: 100 });
const strong = p => typeof p === 'string' && p.length >= 10 && Buffer.byteLength(p) <= 72;

r.get('/schools/:code', limit, async (req, res) => {
  const [s] = await rows('SELECT code, name, logo_url FROM schools WHERE code=?', [req.params.code.toUpperCase()]);
  s ? res.json(s) : res.status(404).json({ error: 'Unknown school code' });
});

r.post('/schools/onboard', authenticate, allow('SUPER_ADMIN'), async (req, res) => {
  const { name, city, adminUsername, adminPassword } = req.body ?? {};
  if (!name || !city || !adminUsername || !strong(adminPassword))
    return res.status(400).json({ error: 'name, city, adminUsername, adminPassword (10+ chars) required' });
  const code = (name.split(/\s+/).map(w => w[0]).join('') + city).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 40);
  const hash = await bcrypt.hash(adminPassword, 12);
  const db = await sql.getConnection();
  try {
    await db.beginTransaction();
    const [s] = await db.query('INSERT INTO schools (code,name) VALUES (?,?)', [code, name]);
    await db.query("INSERT INTO users (school_id,username,password_hash,role) VALUES (?,?,?,'SCHOOL_ADMIN')",
      [s.insertId, adminUsername, hash]);
    await db.commit();
    res.status(201).json({ schoolId: s.insertId, schoolCode: code });
  } catch (e) {
    await db.rollback();
    if (e.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: `School code ${code} already exists` });
    throw e;
  } finally { db.release(); }
});

r.post('/auth/login', limit, async (req, res) => {
  const { schoolCode, username, password } = req.body ?? {};
  const [u] = await rows(`SELECT u.* FROM users u JOIN schools s ON s.id=u.school_id
    WHERE s.code=? AND u.username=?`, [String(schoolCode).toUpperCase(), String(username)]);
  if (!u || !await bcrypt.compare(String(password), u.password_hash))
    return res.status(401).json({ error: 'Invalid credentials' });
  const wards = await wardsOf(u);
  res.json({ token: sign(u, wards[0]?.id ?? null), role: u.role, schoolId: u.school_id, wards,
    passwordExpired: Date.now() - u.password_changed_at > 90 * 864e5 });
});

r.post('/auth/switch-ward', authenticate, allow('PARENT'), async (req, res) => {
  const ward = (await wardsOf(req.auth.user)).find(w => w.id === Number(req.body?.wardId));
  if (!ward) return res.status(403).json({ error: 'Not your ward' });
  res.json({ token: sign(req.auth.user, ward.id), ward });
});

r.post('/auth/change-password', limit, authenticate, async (req, res) => {
  const { user, ward } = req.auth, { currentPassword, newPassword } = req.body ?? {};
  if (!strong(newPassword) || !await bcrypt.compare(String(currentPassword), user.password_hash))
    return res.status(400).json({ error: 'Wrong current password or weak new one' });
  await rows('UPDATE users SET password_hash=?, token_version=token_version+1, password_changed_at=NOW() WHERE id=? AND school_id=?',
    [await bcrypt.hash(newPassword, 12), user.id, user.school_id]);
  res.json({ token: sign({ ...user, token_version: user.token_version + 1 }, ward?.id ?? null) });
});

r.get('/attendance', authenticate, allow('PARENT', 'STUDENT'), async (req, res) => {
  const { schoolId, ward } = req.auth, month = String(req.query.month);
  if (!ward || !/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) return res.status(400).json({ error: 'ward and month=YYYY-MM required' });
  const days = await rows(`SELECT DATE_FORMAT(day,'%Y-%m-%d') day, status FROM attendance
    WHERE school_id=? AND student_id=? AND day BETWEEN ? AND LAST_DAY(?) ORDER BY day`,
    [schoolId, ward.id, `${month}-01`, `${month}-01`]);
  const working = days.filter(d => d.status !== 'HOLIDAY');
  res.json({ days, percentage: working.length
    ? +(100 * working.filter(d => d.status === 'PRESENT').length / working.length).toFixed(2) : null });
});
export default r;
