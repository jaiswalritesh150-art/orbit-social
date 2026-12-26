// Converts old likes (plain user IDs) to { user, username }. Safe to run more than once.
import 'dotenv/config';
import mongoose from 'mongoose';

await mongoose.connect(process.env.MONGODB_URI);
const { db } = mongoose.connection;
let changed = 0;
for await (const post of db.collection('posts').find({ 'likes.0': { $exists: true } })) {
  if (!post.likes.some((l) => l instanceof mongoose.mongo.ObjectId)) continue;
  const likes = [];
  for (const like of post.likes) {
    if (!(like instanceof mongoose.mongo.ObjectId)) { likes.push(like); continue; }
    const user = await db.collection('users').findOne({ _id: like }, { projection: { name: 1 } });
    likes.push({ user: like, username: user?.name || 'Deleted user' });
  }
  await db.collection('posts').updateOne({ _id: post._id }, { $set: { likes } });
  changed += 1;
}
console.log(`Updated ${changed} posts`);
await mongoose.disconnect();
