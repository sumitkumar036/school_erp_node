import bcrypt from 'bcryptjs';
import mysql from 'mysql2/promise';
const p = process.env.SUPER_ADMIN_PASSWORD;
if (!p || p.length < 10) throw new Error('Set SUPER_ADMIN_PASSWORD (10+ chars)');
const db = await mysql.createConnection({ uri: process.env.MYSQL_URL, allowPublicKeyRetrieval: true });
await db.query(`INSERT INTO users (school_id,username,password_hash,role)
  SELECT id,'superadmin',?,'SUPER_ADMIN' FROM schools WHERE code='PLATFORM'`, [await bcrypt.hash(p, 12)]);
await db.end();
