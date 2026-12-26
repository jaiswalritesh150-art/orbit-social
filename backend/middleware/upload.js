import multer from 'multer';
import { fail } from '../utils/http.js';
const receive = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) =>
    /^image\/(jpeg|png|webp|gif)$/.test(file.mimetype) ? cb(null, true) : cb(fail(400, 'Use a JPG, PNG, WEBP or GIF image')),
}).single('image');

// The browser-reported type can be faked, so also check the file's first bytes.
const isImage = (b) => /^(ffd8ff|89504e470d0a1a0a|47494638)/.test(b.toString('hex', 0, 8))
  || (b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP');
export const upload = (req, res, next) => receive(req, res, (err) => {
  if (err) return next(err);
  if (req.file && !isImage(req.file.buffer)) return next(fail(400, 'That file is not a valid image'));
  next();
});
