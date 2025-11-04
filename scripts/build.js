#!/usr/bin/env node

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🚀 Starting Vercel production build...');

// Install dependencies
console.log('📦 Installing dependencies...');
execSync('npm ci', { stdio: 'inherit' });

// Build client
console.log('🏗️  Building client...');
execSync('cd client && npm run build', { stdio: 'inherit' });

// Build server
console.log('🔧 Building server...');
execSync('cd server && npm run build', { stdio: 'inherit' });

// Copy client build to server public directory
console.log('📋 Copying client build...');
const clientDistPath = path.join(__dirname, '..', 'client', 'dist');
const serverPublicPath = path.join(__dirname, '..', 'server', 'public');

if (fs.existsSync(clientDistPath)) {
  if (fs.existsSync(serverPublicPath)) {
    fs.rmSync(serverPublicPath, { recursive: true });
  }
  fs.cpSync(clientDistPath, serverPublicPath, { recursive: true });
  console.log('✅ Client build copied to server public directory');
} else {
  console.error('❌ Client build not found');
  process.exit(1);
}

console.log('🎉 Build completed successfully!');