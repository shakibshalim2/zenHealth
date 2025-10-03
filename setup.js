const fs = require('fs');
const path = require('path');

// Create .env file if it doesn't exist
const envPath = path.join(__dirname, '.env');
if (!fs.existsSync(envPath)) {
  const envContent = `NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/doctime
JWT_SECRET=your_jwt_secret_key_here_change_this_in_production
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_email_password
PORT=5000`;

  fs.writeFileSync(envPath, envContent);
  console.log('✅ Created .env file with default values');
  console.log('⚠️  Please update the .env file with your actual values');
}

console.log('🚀 DocTime Healthcare Platform Setup Complete!');
console.log('');
console.log('📋 Next Steps:');
console.log('1. Install dependencies: npm install');
console.log('2. Install client dependencies: cd client && npm install && cd ..');
console.log('3. Update .env file with your MongoDB URI and other settings');
console.log('4. Start MongoDB service');
console.log('5. Run the application: npm run dev');
console.log('');
console.log('🌐 Access the application at:');
console.log('   Frontend: http://localhost:3000');
console.log('   Backend:  http://localhost:5000');
console.log('');
console.log('📚 Check README.md for detailed setup instructions');
