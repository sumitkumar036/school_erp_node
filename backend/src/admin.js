import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { sql, rows } from './db.js';
import { authenticate, allow } from './auth.js';

const r = Router();
r.use(authenticate, allow('SCHOOL_ADMIN'));

async function tx(res, work) {
  const db = await sql.getConnection();
  try {
    await db.beginTransaction();
    const out = await work(async (q, p) => (await db.query(q, p))[0]);
    await db.commit();
    res.status(201).json(out);
  } catch (e) {
    await db.rollback();
    if (e.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Already exists' });
    if (e.code === 'ER_NO_REFERENCED_ROW_2') return res.status(400).json({ error: 'Unknown section' });
    throw e;
  } finally { db.release(); }
}
async function addUser(q, schoolId, { username, password }, role) {
  if (!username || typeof password !== 'string' || password.length < 10)
    throw Object.assign(new Error('username and password (10+ chars) required'), { status: 400 });
  const u = await q('INSERT INTO users (school_id,username,password_hash,role) VALUES (?,?,?,?)',
    [schoolId, username, await bcrypt.hash(password, 12), role]);
  return u.insertId;
}

r.get('/sections', async (req, res) =>
  res.json(await rows('SELECT id,name FROM sections WHERE school_id=?', [req.auth.schoolId])));
r.post('/sections', (req, res) => tx(res, async q =>
  ({ id: (await q('INSERT INTO sections (school_id,name) VALUES (?,?)', [req.auth.schoolId, req.body.name])).insertId })));
r.post('/teachers', (req, res) => tx(res, async q => {
  const s = req.auth.schoolId, id = await addUser(q, s, req.body, 'TEACHER');
  for (const sec of req.body.sectionIds ?? []) await q('INSERT INTO teacher_sections VALUES (?,?,?)', [s, id, sec]);
  return { id };
}));
// Body: { admissionNo, fullName, sectionId, student?: {username,password}, parent?: {username,password,relation} }
// An existing parent username is linked, which is how siblings share one family login.
r.post('/students', (req, res) => tx(res, async q => {
  const s = req.auth.schoolId, { admissionNo, fullName, sectionId, student, parent } = req.body;
  const userId = student ? await addUser(q, s, student, 'STUDENT') : null;
  const st = await q('INSERT INTO students (school_id,user_id,section_id,admission_no,full_name) VALUES (?,?,?,?,?)',
    [s, userId, sectionId, admissionNo, fullName]);
  if (parent) {
    const [old] = await q("SELECT id FROM users WHERE school_id=? AND username=? AND role='PARENT'", [s, parent.username]);
    const pid = old?.id ?? await addUser(q, s, parent, 'PARENT');
    await q('INSERT INTO guardian_students VALUES (?,?,?,?)', [s, pid, st.insertId, parent.relation || 'Guardian']);
  }
  return { id: st.insertId };
}));
export default r;
