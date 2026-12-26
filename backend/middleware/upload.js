import multer from 'multer';
import { fail } from '../utils/http.js';
export const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) =>
    /^image\/(jpeg|png|webp|gif)$/.test(file.mimetype) ? cb(null, true) : cb(fail(400, 'Use a JPG, PNG, WEBP or GIF image')),
}).single('image');
