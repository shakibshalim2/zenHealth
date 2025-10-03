require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

const createSuperAdmin = async () => {
  try {
    // Connect to MongoDB
    console.log('🔄 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('✅ Connected to MongoDB');

    // Check if super admin already exists
    const existingAdmin = await User.findOne({ role: 'admin' });
    
    if (existingAdmin) {
      console.log('⚠️  Super Admin already exists!');
      console.log('📋 Existing Admin Details:');
      console.log('   Name:', existingAdmin.name);
      console.log('   Phone:', existingAdmin.phone);
      console.log('   Email:', existingAdmin.email);
      console.log('\n💡 If you want to create a new admin, delete the existing one first.');
      await mongoose.connection.close();
      process.exit(0);
    }

    // Create Super Admin
    console.log('🔄 Creating Super Admin...');
    const admin = new User({
      name: 'Super Admin',
      phone: '1234567890',
      email: 'admin@doctime.com',
      password: 'admin123', // Will be hashed automatically by User model pre-save hook
      role: 'admin',
      permissions: ['view_users', 'edit_users', 'delete_users', 'create_subadmin'],
      isVerified: true,
      isActive: true
    });

    await admin.save();
    
    console.log('\n✅ Super Admin created successfully!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📋 Login Credentials:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('   Phone/Username: 1234567890');
    console.log('   Password:       admin123');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('\n⚠️  IMPORTANT: Change the password after first login!');
    console.log('🔒 For security, delete or comment out this script after use.\n');

    // Close connection
    await mongoose.connection.close();
    console.log('✅ Database connection closed');
    process.exit(0);

  } catch (error) {
    console.error('\n❌ Error creating Super Admin:');
    console.error('   ', error.message);
    
    if (error.code === 11000) {
      console.error('\n💡 Duplicate key error: User with this phone or email already exists.');
    }
    
    await mongoose.connection.close();
    process.exit(1);
  }
};

// Run the function
createSuperAdmin();
