import { Router } from 'express';
import * as c from '../controllers/postController.js';
import { protect } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';
export default Router()
  .get('/', c.list)
  .get('/:id', c.getOne)
  .post('/', protect, upload, c.create)
  .delete('/:id', protect, c.remove)
  .post('/:id/like', protect, c.like)
  .post('/:id/comments', protect, c.addComment);
