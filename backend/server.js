import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import auth from './routes/auth.js';
import posts from './routes/posts.js';
import { notFound, errorHandler } from './middleware/errors.js';

console.log('[1] Server file loaded');
console.log('[2] Environment:', {
  PORT: process.env.PORT,
  MONGODB_URI: process.env.MONGODB_URI ? 'SET' : 'MISSING',
  CLIENT_URL: process.env.CLIENT_URL ? 'SET' : 'MISSING'
});

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL.split(',') }));
app.use(express.json({ limit: '20kb' }));
app.get('/api/health', (req, res) => res.json({ ok: mongoose.connection.readyState === 1 }));
app.use('/api/auth', auth);
app.use('/api/posts', posts);
app.use(notFound, errorHandler);

console.log('[3] Before MongoDB connection');
await connectDB();
console.log('[4] MongoDB connected');

const server = app.listen(process.env.PORT || 5000, () => {
  console.log('[5] API listening');
});

server.on('close', () => console.log('[6] HTTP server closed'));
server.on('error', (err) => console.error('[7] HTTP server error:', err));
