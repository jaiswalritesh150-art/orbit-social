import mongoose from 'mongoose';
export const fail = (status, message) => Object.assign(new Error(message), { status });
export const str = (v) => (typeof v === 'string' ? v.trim() : '');
export const validId = (id) => { if (!mongoose.isValidObjectId(id)) throw fail(400, 'Invalid post ID'); return id; };
