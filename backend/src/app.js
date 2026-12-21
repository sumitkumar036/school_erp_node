import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import accounts from './accounts.js';
import documents from './documents.js';
import admin from './admin.js';

const app = express();
app.use(helmet(), cors({ origin: process.env.CORS_ORIGIN }), express.json({ limit: '100kb' }));
app.use('/api/documents', documents);
app.use('/api/admin', admin);
app.use('/api', accounts);
app.use((e, req, res, next) => {
  const status = e.name === 'ValidationError' || e.name === 'MulterError' ? 400 : e.status || 500;
  if (status === 500) console.error(e);
  res.status(status).json({ error: status === 500 ? 'Server error' : e.message });
});
app.listen(process.env.PORT || 4000);
