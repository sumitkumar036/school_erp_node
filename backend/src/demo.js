// Fills DWPSBODHGAYA with fictional data. Backend must be running.
import mysql from 'mysql2/promise';
import { createInterface } from 'node:readline/promises';

const API = `http://localhost:${process.env.PORT || 4000}/api`;
const rl = createInterface({ input: process.stdin, output: process.stdout });
const adminPassword = await rl.question('School admin (dwpsadmin) password: ');
const parentPassword = await rl.question('Choose a demo parent password (10+ characters): ');
rl.close();
if (parentPassword.length < 10) throw new Error('Parent password is too short');

let token;
async function call(path, body) {
  const form = body instanceof FormData;
  const res = await fetch(API + path, { method: body ? 'POST' : 'GET',
    headers: { ...(token && { Authorization: `Bearer ${token}` }), ...(body && !form && { 'Content-Type': 'application/json' }) },
    body: form ? body : body && JSON.stringify(body) });
  const data = await res.json();
  if (!res.ok) throw new Error(`${path}: ${data.error}`);
  return data;
}
const login = await call('/auth/login', { schoolCode: 'DWPSBODHGAYA', username: 'dwpsadmin', password: adminPassword });
token = login.token;

const { id: sectionId } = await call('/admin/sections', { name: 'Demo 5-A' });
const kids = [];
for (const [fullName, admissionNo] of [['Aarav Demo', 'DEMO001'], ['Anaya Demo', 'DEMO002']])
  kids.push((await call('/admin/students', { fullName, admissionNo, sectionId,
    parent: { username: 'demoparent', password: parentPassword, relation: 'Parent' } })).id);

const day = n => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
const post = (type, title, body, date, extra = {}) => call(`/records/${type}`, { title, body, date, sectionId, ...extra });
await post('homework', 'Maths: Fractions worksheet', 'Solve questions 1 to 10.', day(2));
await post('homework', 'Hindi: Paragraph writing', 'Write 100 words on your school.', day(4));
await post('syllabus', 'Science: Term 2', 'Plants, matter and the solar system.', day(0));
await post('circulars', 'Winter break notice', 'Sample notice for demonstration.', day(0));
await post('news', 'Annual sports day', 'Practice begins next week.', day(-1));
await post('calendar', 'Parent-teacher meeting', '10 am to 1 pm.', day(7));
await post('econnect', 'Online maths class', 'Sample link.', `${day(1)}T10:00`, { link: 'https://meet.google.com/' });
for (const studentId of kids) {
  await post('remarks', 'Class participation', 'Answers confidently in class.', day(-2), { studentId, tone: 'positive' });
  await post('achievements', 'Drawing competition', 'Second prize (sample).', day(-10), { studentId });
}
await post('remarks', 'Homework pending', 'Please complete the English worksheet.', day(-3), { studentId: kids[0], tone: 'negative' });

// Attendance has no API yet, so it is written directly.
const db = await mysql.createConnection({ uri: process.env.MYSQL_URL, allowPublicKeyRetrieval: true });
for (const id of kids)
  for (let d = 1; d <= new Date().getDate(); d++) {
    const date = new Date(Date.UTC(new Date().getFullYear(), new Date().getMonth(), d));
    const status = date.getUTCDay() === 0 ? 'HOLIDAY' : d === 9 ? 'ABSENT' : d === 15 ? 'LEAVE' : 'PRESENT';
    await db.query('INSERT IGNORE INTO attendance VALUES (?,?,?,?)', [login.schoolId, id, date.toISOString().slice(0, 10), status]);
  }
await db.end();

// A one-page sample PDF, uploaded through the encrypted document API.
const text = 'BT /F1 20 Tf 60 750 Td (Sample study material - demonstration only) Tj ET';
const objects = ['<</Type/Catalog/Pages 2 0 R>>', '<</Type/Pages/Kids[3 0 R]/Count 1>>',
  '<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</Font<</F1 5 0 R>>>>/Contents 4 0 R>>',
  `<</Length ${text.length}>>stream\n${text}\nendstream`, '<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>'];
let pdf = '%PDF-1.4\n';
const offsets = objects.map((o, i) => { const at = pdf.length; pdf += `${i + 1} 0 obj${o}endobj\n`; return at; });
const xref = pdf.length;
pdf += `xref\n0 6\n0000000000 65535 f \n${offsets.map(o => `${String(o).padStart(10, '0')} 00000 n \n`).join('')}trailer<</Size 6/Root 1 0 R>>\nstartxref\n${xref}\n%%EOF`;
const form = new FormData();
for (const [k, v] of Object.entries({ title: 'Science chapter 1', category: 'ELEARNING', sectionIds: sectionId, studentIds: '' })) form.set(k, v);
form.set('file', new Blob([pdf], { type: 'application/pdf' }), 'sample.pdf');
await call('/documents', form);
console.log('Done. Sign in as demoparent with the password you chose.');
