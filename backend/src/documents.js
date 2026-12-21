import { Router } from 'express';
import multer from 'multer';
import fs from 'node:fs/promises';
import path from 'node:path';
import mongoose from 'mongoose';
import { Doc, Annotation, Audit, rows } from './db.js';
import { encrypt, decrypt } from './crypto.js';
import { authenticate, allow } from './auth.js';

const r = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 20 * 1024 * 1024, files: 1 } });
const file = (s, id) => path.join(process.env.STORAGE_DIR, String(s), `${id}.bin`);
const aad = (s, id) => `${s}:${id}`;
const ids = v => [...new Set(String(v || '').split(',').filter(Boolean).map(Number))];

function canView(a, d) {
  if (a.role === 'SCHOOL_ADMIN') return true;
  if (!d.access.roles.includes(a.role)) return false;
  const { sectionIds: secs, studentIds: studs } = d.access;
  if (!secs.length && !studs.length) return true;
  if (a.role === 'TEACHER') return d.uploadedBy === a.userId || secs.some(s => a.sectionIds.includes(s));
  if (!a.ward) return false;
  return studs.length ? studs.includes(a.ward.id) : secs.includes(a.ward.section_id);
}
async function load(req, res, next) {
  const d = mongoose.isValidObjectId(req.params.id)
    && await Doc.findOne({ _id: req.params.id, schoolId: req.auth.schoolId });
  if (!d || !canView(req.auth, d)) return res.status(404).json({ error: 'Not found' });
  req.doc = d; next();
}

r.post('/', authenticate, allow('SCHOOL_ADMIN', 'TEACHER'), upload.single('file'), async (req, res) => {
  const a = req.auth, b = req.body ?? {};
  if (req.file?.buffer.subarray(0, 5).toString() !== '%PDF-') return res.status(400).json({ error: 'PDF required' });
  const sectionIds = ids(b.sectionIds), studentIds = ids(b.studentIds);
  if (a.role === 'TEACHER' && (!sectionIds.length || !sectionIds.every(s => a.sectionIds.includes(s))))
    return res.status(403).json({ error: 'Choose only your own sections' });
  if (b.category === 'REPORT_CARD' && !studentIds.length) return res.status(400).json({ error: 'studentIds required' });
  if (sectionIds.length) {
    const found = await rows('SELECT id FROM sections WHERE school_id=? AND id IN (?)', [a.schoolId, sectionIds]);
    if (found.length !== sectionIds.length) return res.status(400).json({ error: 'Bad section' });
  }
  if (studentIds.length) {
    const found = await rows('SELECT section_id FROM students WHERE school_id=? AND id IN (?)', [a.schoolId, studentIds]);
    if (found.length !== studentIds.length || (sectionIds.length && !found.every(s => sectionIds.includes(s.section_id))))
      return res.status(400).json({ error: 'Bad student' });
  }
  const doc = new Doc({ schoolId: a.schoolId, title: b.title, category: b.category, uploadedBy: a.userId,
    access: { roles: ['TEACHER', 'PARENT', 'STUDENT'], sectionIds, studentIds } });
  await doc.validate();
  const { data, iv, authTag } = encrypt(req.file.buffer, aad(a.schoolId, doc.id));
  Object.assign(doc, { iv, authTag });
  const target = file(a.schoolId, doc.id);
  await fs.mkdir(path.dirname(target), { recursive: true });
  await fs.writeFile(target, data, { flag: 'wx' });
  try { await doc.save(); } catch (e) { await fs.unlink(target); throw e; }
  res.status(201).json({ id: doc.id });
});

r.get('/', authenticate, async (req, res) => {
  const docs = await Doc.find({ schoolId: req.auth.schoolId }).sort('-createdAt');
  res.json(docs.filter(d => canView(req.auth, d)).map(d => ({ id: d.id, title: d.title, category: d.category })));
});

r.get('/:id/stream', authenticate, load, async (req, res) => {
  const { schoolId, userId } = req.auth, d = req.doc;
  const plain = decrypt(await fs.readFile(file(schoolId, d.id)), d.iv, d.authTag, aad(schoolId, d.id));
  await Audit.create({ schoolId, userId, action: 'VIEW', target: d.id });
  res.set({ 'Content-Type': 'application/pdf', 'Content-Disposition': 'inline', 'Cache-Control': 'private, no-store' }).send(plain);
});

// Staff notes are visible to every viewer; a student's notes only to that student and staff.
r.get('/:id/annotations', authenticate, load, async (req, res) => {
  const a = req.auth, q = { schoolId: a.schoolId, documentId: req.doc._id };
  if (['PARENT', 'STUDENT'].includes(a.role)) q.$or = [{ authorRole: { $in: ['TEACHER', 'SCHOOL_ADMIN'] } }, { authorId: a.userId }];
  res.json(await Annotation.find(q).sort('createdAt'));
});
r.post('/:id/annotations', authenticate, allow('TEACHER', 'STUDENT'), load, async (req, res) => {
  const { page, x, y, text } = req.body ?? {};
  res.status(201).json(await Annotation.create({ page, x, y, text, schoolId: req.auth.schoolId,
    documentId: req.doc._id, authorId: req.auth.userId, authorRole: req.auth.role }));
});
export default r;
