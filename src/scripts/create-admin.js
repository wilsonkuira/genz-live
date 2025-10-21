import dotenv from 'dotenv';
dotenv.config();
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';

const MONGO_URI = process.env.MONGO_URI || 'mongodb+srv://genzadmin:genzadmin@cluster0.zgm70pl.mongodb.net/genzlive?retryWrites=true&w=majority&appName=Cluster0';

async function createAdmin() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(MONGO_URI, { dbName: 'genzlive' });
    console.log('✅ Connected to MongoDB');

    const adminEmail = 'wilsonwaigwa@gmail.com';
    const adminPassword = 'genzadmin';

    // Check if admin already exists
    const existingAdmin = await User.findOne({ email: adminEmail });
    if (existingAdmin) {
      console.log('⚠️ Admin user already exists');
      console.log('Admin details:', {
        email: existingAdmin.email,
        displayName: existingAdmin.displayName,
        isStreamer: existingAdmin.isStreamer,
        createdAt: existingAdmin.createdAt
      });
    } else {
      // Create admin user
      const passwordHash = await bcrypt.hash(adminPassword, 10);
      const admin = await User.create({
        email: adminEmail,
        passwordHash,
        displayName: 'Admin',
        country: 'KE',
        isStreamer: true,
        balance: 1000 // Give admin some starting balance
      });

      console.log('✅ Admin user created successfully');
      console.log('Admin details:', {
        email: admin.email,
        displayName: admin.displayName,
        isStreamer: admin.isStreamer,
        balance: admin.balance,
        _id: admin._id
      });
    }

    // Verify admin can login
    const testAdmin = await User.findOne({ email: adminEmail });
    const passwordMatch = await bcrypt.compare(adminPassword, testAdmin.passwordHash);
    
    if (passwordMatch) {
      console.log('✅ Admin login verification successful');
    } else {
      console.log('❌ Admin login verification failed');
    }

  } catch (error) {
    console.error('❌ Error creating admin:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
}

createAdmin();
