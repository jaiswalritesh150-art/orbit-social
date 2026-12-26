import mongoose from 'mongoose';
const ref = { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true };
const comment = new mongoose.Schema({
  user: ref,
  username: { type: String, required: true },
  text: { type: String, required: true, trim: true, maxlength: 500 },
  createdAt: { type: Date, default: Date.now },
});
export default mongoose.model('Post', new mongoose.Schema({
  user: ref,
  text: { type: String, trim: true, maxlength: 2000, default: '' },
  imageUrl: { type: String, default: '' },
  likes: [{ _id: false, user: ref, username: { type: String, required: true } }],
  comments: [comment],
}, { timestamps: true }));
