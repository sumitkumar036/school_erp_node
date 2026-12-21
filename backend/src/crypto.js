import crypto from 'node:crypto';
const key = Buffer.from(process.env.FILE_KEY || '', 'base64');
if (key.length !== 32) throw new Error('FILE_KEY must be 32 bytes, base64');

// aad ties ciphertext to one school and document, so swapped files fail to decrypt.
export function encrypt(plain, aad) {
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv('aes-256-gcm', key, iv).setAAD(Buffer.from(aad));
  const data = Buffer.concat([c.update(plain), c.final()]);
  return { data, iv: iv.toString('base64'), authTag: c.getAuthTag().toString('base64') };
}
export function decrypt(data, iv, authTag, aad) {
  const d = crypto.createDecipheriv('aes-256-gcm', key, Buffer.from(iv, 'base64'), { authTagLength: 16 });
  d.setAAD(Buffer.from(aad)).setAuthTag(Buffer.from(authTag, 'base64'));
  return Buffer.concat([d.update(data), d.final()]); // throws if tampered
}
