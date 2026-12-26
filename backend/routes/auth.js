import { Router } from 'express';
import { register, login, me } from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
export default Router().post('/register', register).post('/login', login).get('/me', protect, me);
