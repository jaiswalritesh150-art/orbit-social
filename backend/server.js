import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import auth from './routes/auth.js';
import posts from './routes/posts.js';
import { notFound, errorHandler } from './middleware/errors.js';

const missing = ['MONGODB_URI', 'JWT_SECRET', 'CLIENT_URL', 'CLOUDINARY_CLOUD_NAME', 'CLOUDINARY_API_KEY', 'CLOUDINARY_API_SECRET'].filter((k) => !process.env[k]);
if (missing.length) throw new Error(`Missing env: ${missing.join(', ')}`);

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL.split(',').map((u) => u.trim().replace(/\/+$/, '')) }));
app.use(express.json({ limit: '20kb' }));
app.get('/api/health', (req, res) => {
  const ok = mongoose.connection.readyState === 1;
  res.status(ok ? 200 : 503).json({ ok });
});
app.use('/api/auth', auth);
app.use('/api/posts', posts);
app.use(notFound, errorHandler);

await connectDB();
app.listen(process.env.PORT || 5000, () => console.log('API running'));
