import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

await mongoose.connect(process.env.MONGO_URI);
const db = mongoose.connection.db;

const users = await db.collection('users').find({ role: 'doctor' }).toArray();
for (const u of users) {
  if (u.verificationStatus === 'verified') {
    await db.collection('doctors').updateMany(
      { $or: [{ user: u._id }, { email: u.email }] },
      { $set: { verificationStatus: 'verified', isApproved: true } }
    );
  }
}

const docs = await db.collection('doctors').find({}).toArray();
console.log('UPDATED DOCTORS:');
docs.forEach(d => console.log({
  name: d.name,
  email: d.email,
  consultationFee: d.consultationFee,
  verificationStatus: d.verificationStatus,
  isApproved: d.isApproved
}));

await mongoose.disconnect();
