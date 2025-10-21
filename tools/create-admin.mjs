// tools/create-admin.mjs
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/genz_live';

// --- Define a minimal User model for admin creation ---
const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  username: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  createdAt: { type: Date, default: Date.now },
});

const User = mongoose.model('User', userSchema);

async function createAdmin(email, password) {
  try {
    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(MONGO_URI, { dbName: process.env.MONGO_DB || 'genz_live' });
    console.log('✅ Connected to MongoDB');

    const existing = await User.findOne({ email });
    if (existing) {
      console.log(`⚠️ Admin already exists: ${email}`);
      process.exit(0);
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const username = email.split('@')[0]; // create username from email

    const admin = new User({ email, username, passwordHash, role: 'admin' });
    await admin.save();

    console.log(`🎉 Admin created successfully: ${email}`);
    process.exit(0);
  } catch (err) {
    console.error('❌ Error creating admin:', err);
    process.exit(1);
  }
}

const email = process.argv[2];
const password = process.argv[3];

if (!email || !password) {
  console.error('Usage: node tools/create-admin.mjs <email> <password>');
  process.exit(1);
}

createAdmin(email, password);
