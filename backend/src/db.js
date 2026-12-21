import mysql from 'mysql2/promise';
import mongoose from 'mongoose';
export const sql = mysql.createPool({ uri: process.env.MYSQL_URL, allowPublicKeyRetrieval: true });;
export const rows = async (q, p = []) => (await sql.query(q, p))[0];
await mongoose.connect(process.env.MONGO_URL);

const { Schema, model } = mongoose;
export const Doc = model('Document', new Schema({
  schoolId: { type: Number, required: true, index: true },
  title: { type: String, required: true, maxlength: 200 },
  category: { type: String, enum: ['ELEARNING','HOMEWORK','CIRCULAR','REPORT_CARD','DOWNLOAD'], required: true },
  iv: String, authTag: String, keyVersion: { type: Number, default: 1 },
  access: { roles: [String], sectionIds: [Number], studentIds: [Number] },
  uploadedBy: Number
}, { timestamps: true }));
export const Annotation = model('Annotation', new Schema({
  schoolId: { type: Number, required: true },
  documentId: { type: Schema.Types.ObjectId, required: true, index: true },
  authorId: Number, authorRole: String,
  page: { type: Number, min: 1, required: true },
  x: { type: Number, min: 0, max: 1, required: true },
  y: { type: Number, min: 0, max: 1, required: true },
  text: { type: String, required: true, maxlength: 2000 }
}, { timestamps: true }));
export const Audit = model('Audit', new Schema(
  { schoolId: Number, userId: Number, action: String, target: String }, { timestamps: true }));
