#!/usr/bin/env node

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🚀 EduConnect StudentTracker - Setup Script');
console.log('==========================================\n');

// Check if Node.js version is compatible
const nodeVersion = process.version;
const majorVersion = parseInt(nodeVersion.slice(1).split('.')[0]);

if (majorVersion < 18) {
  console.error('❌ Node.js version 18 or higher is required');
  console.error(`   Current version: ${nodeVersion}`);
  process.exit(1);
}

console.log(`✅ Node.js version: ${nodeVersion}`);

// Check if pnpm is installed
try {
  execSync('pnpm --version', { stdio: 'ignore' });
  console.log('✅ pnpm is installed');
} catch (error) {
  console.log('📦 Installing pnpm...');
  execSync('npm install -g pnpm', { stdio: 'inherit' });
  console.log('✅ pnpm installed successfully');
}

// Install dependencies
console.log('\n📦 Installing dependencies...');
try {
  execSync('pnpm install', { stdio: 'inherit' });
  console.log('✅ Dependencies installed successfully');
} catch (error) {
  console.error('❌ Failed to install dependencies');
  process.exit(1);
}

// Create environment file if it doesn't exist
const envFile = '.env.local';
if (!fs.existsSync(envFile)) {
  console.log('\n🔧 Creating environment configuration...');
  
  const envContent = `# EduConnect StudentTracker Environment Configuration

# MongoDB Configuration
MONGODB_URI=mongodb+srv://karang:karan003@cluster0.vyavkpz.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0
MONGODB_DB=studenttracker

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# Encryption Key (32 characters)
ENCRYPTION_KEY=your-32-character-secret-key-here

# Application Configuration
NODE_ENV=development
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-nextauth-secret-key

# Security Configuration
RATE_LIMIT_MAX_REQUESTS=100
RATE_LIMIT_WINDOW_MS=900000

# Performance Configuration
CACHE_TTL_DASHBOARD=300000
CACHE_TTL_STUDENTS=900000
CACHE_TTL_CLASSES=3600000
`;

  fs.writeFileSync(envFile, envContent);
  console.log('✅ Environment file created');
} else {
  console.log('✅ Environment file already exists');
}

// Initialize database
console.log('\n🗄️  Initializing database...');
try {
  execSync('node scripts/init-database.js', { stdio: 'inherit' });
  console.log('✅ Database initialized successfully');
} catch (error) {
  console.error('❌ Failed to initialize database');
  console.error('   Make sure MongoDB connection is working');
  process.exit(1);
}

// Build the application
console.log('\n🔨 Building application...');
try {
  execSync('pnpm build', { stdio: 'inherit' });
  console.log('✅ Application built successfully');
} catch (error) {
  console.error('❌ Failed to build application');
  process.exit(1);
}

// Create startup script
console.log('\n📝 Creating startup script...');
const startupScript = `#!/bin/bash

echo "🚀 Starting EduConnect StudentTracker..."
echo "======================================"

# Check if MongoDB is accessible
echo "🔍 Checking MongoDB connection..."
node -e "
const { MongoClient } = require('mongodb');
const uri = process.env.MONGODB_URI || 'mongodb+srv://karang:karan003@cluster0.vyavkpz.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0';
MongoClient.connect(uri, { serverSelectionTimeoutMS: 5000 })
  .then(() => {
    console.log('✅ MongoDB connection successful');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ MongoDB connection failed:', error.message);
    process.exit(1);
  });
"

if [ $? -eq 0 ]; then
  echo "🚀 Starting development server..."
  pnpm dev
else
  echo "❌ Cannot start server - MongoDB connection failed"
  exit 1
fi
`;

fs.writeFileSync('start.sh', startupScript);
fs.chmodSync('start.sh', '755');

// Create Windows batch file
const windowsScript = `@echo off
echo 🚀 Starting EduConnect StudentTracker...
echo ======================================

echo 🔍 Checking MongoDB connection...
node -e "const { MongoClient } = require('mongodb'); const uri = process.env.MONGODB_URI || 'mongodb+srv://karang:karan003@cluster0.vyavkpz.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0'; MongoClient.connect(uri, { serverSelectionTimeoutMS: 5000 }).then(() => { console.log('✅ MongoDB connection successful'); process.exit(0); }).catch((error) => { console.error('❌ MongoDB connection failed:', error.message); process.exit(1); });"

if %errorlevel% equ 0 (
  echo 🚀 Starting development server...
  pnpm dev
) else (
  echo ❌ Cannot start server - MongoDB connection failed
  exit /b 1
)
`;

fs.writeFileSync('start.bat', windowsScript);

console.log('✅ Startup scripts created');

// Display completion message
console.log('\n🎉 Setup completed successfully!');
console.log('================================');
console.log('\n📋 Next steps:');
console.log('1. Review the .env.local file and update configuration if needed');
console.log('2. Start the development server:');
console.log('   - On Unix/Linux/Mac: ./start.sh');
console.log('   - On Windows: start.bat');
console.log('   - Or manually: pnpm dev');
console.log('\n🌐 Application will be available at: http://localhost:3000');
console.log('\n👤 Demo Credentials:');
console.log('   Admin: admin@demo-school.edu / admin123');
console.log('   Principal: principal@demo-school.edu / principal123');
console.log('   Teacher: teacher@demo.com / password123');
console.log('   Parent: parent@demo.com / password123');
console.log('\n📚 Documentation:');
console.log('   - Database Schema: docs/Database_Schema_Documentation.md');
console.log('   - API Documentation: Check the API routes in app/api/');
console.log('\n🔧 Troubleshooting:');
console.log('   - Check MongoDB connection in .env.local');
console.log('   - Ensure all dependencies are installed: pnpm install');
console.log('   - Check logs for any errors');
console.log('\n✨ Happy coding!');
