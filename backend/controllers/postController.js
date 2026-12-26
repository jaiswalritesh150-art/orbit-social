import Post from '../models/Post.js';
import cloudinary from '../config/cloudinary.js';
import { fail, str, validId } from '../utils/http.js';

const withNames = (q) => q.populate('user', 'name');
const find = async (id) => {
  const post = await withNames(Post.findById(validId(id)));
  if (!post) throw fail(404, 'Post not found');
  return post;
};
const uploadImage = (buffer) => new Promise((resolve, reject) => {
  cloudinary.uploader.upload_stream(
    { folder: 'social', allowed_formats: ['jpg', 'png', 'webp', 'gif'] },
    (err, result) => (err ? reject(fail(502, 'Image upload failed')) : resolve(result.secure_url)),
  ).end(buffer);
});

// Cursor pagination: new or deleted posts never shift later pages.
export async function list(req, res) {
  const limit = Math.min(Math.max(parseInt(req.query.limit) || 10, 1), 30);
  const filter = req.query.before ? { _id: { $lt: validId(req.query.before) } } : {};
  const found = await withNames(Post.find(filter).sort({ _id: -1 }).limit(limit + 1));
  res.json({ posts: found.slice(0, limit), hasMore: found.length > limit });
}

export const getOne = async (req, res) => res.json(await find(req.params.id));

export async function create(req, res) {
  const text = str(req.body?.text);
  if (!text && !req.file) throw fail(400, 'Add some text or an image');
  if (text.length > 2000) throw fail(400, 'Keep posts under 2000 characters');
  const imageUrl = req.file ? await uploadImage(req.file.buffer) : '';
  const post = await Post.create({ user: req.user.id, text, imageUrl });
  res.status(201).json(await find(post.id));
}

export async function remove(req, res) {
  const post = await find(req.params.id);
  if (post.user?.id !== req.user.id) throw fail(403, 'You can only delete your own posts');
  await post.deleteOne();
  if (post.imageUrl) {
    const publicId = post.imageUrl.split('/').slice(-2).join('/').replace(/\.\w+$/, '');
    await cloudinary.uploader.destroy(publicId).catch(console.error);
  }
  res.status(204).end();
}

// The client sends the state it wants, so repeated requests are harmless.
export async function like(req, res) {
  const liked = req.body?.liked;
  if (typeof liked !== 'boolean') throw fail(400, 'liked must be true or false');
  const _id = validId(req.params.id);
  // The filter and the write are one atomic operation, so a user cannot be added twice.
  if (liked) await Post.updateOne({ _id, 'likes.user': { $ne: req.user._id } }, { $push: { likes: { user: req.user._id, username: req.user.name } } });
  else await Post.updateOne({ _id }, { $pull: { likes: { user: req.user._id } } });
  res.json(await find(req.params.id));
}

export async function addComment(req, res) {
  const text = str(req.body?.text);
  if (!text || text.length > 500) throw fail(400, 'Comments need 1 to 500 characters');
  await Post.updateOne({ _id: validId(req.params.id) },
    { $push: { comments: { user: req.user._id, username: req.user.name, text } } });
  res.status(201).json(await find(req.params.id));
}
