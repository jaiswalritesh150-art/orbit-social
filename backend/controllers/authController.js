import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { fail, str } from '../utils/http.js';

const publicUser = (u) => ({ id: u.id, name: u.name, email: u.email });
const session = (u) => ({ user: publicUser(u), token: jwt.sign({ id: u.id }, process.env.JWT_SECRET, { expiresIn: '7d' }) });

export async function register(req, res) {
  const body = req.body || {};
  const name = str(body.name), email = str(body.email).toLowerCase();
  const password = typeof body.password === 'string' ? body.password : '';
  if (name.length < 2) throw fail(400, 'Enter your name (2 characters or more)');
  if (!/^\S+@\S+\.\S+$/.test(email)) throw fail(400, 'Enter a valid email');
  if (password.length < 8 || Buffer.byteLength(password) > 72) throw fail(400, 'Password must be 8 to 72 characters');
  if (await User.exists({ email })) throw fail(409, 'That email is already registered');
  const user = await User.create({ name, email, password: await bcrypt.hash(password, 12) });
  res.status(201).json(session(user));
}

export async function login(req, res) {
  const email = str(req.body?.email).toLowerCase();
  const password = req.body?.password;
  const user = await User.findOne({ email }).select('+password');
  if (!user || typeof password !== 'string' || !(await bcrypt.compare(password, user.password)))
    throw fail(401, 'Wrong email or password');
  res.json(session(user));
}

export const me = (req, res) => res.json({ user: publicUser(req.user) });
