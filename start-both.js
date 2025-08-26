#!/usr/bin/env node

const { spawn } = require('child_process');

console.log('🚀 Starting AlPHA Development Environment...\n');

// Start backend server
console.log('📡 Starting Backend Server...');
const backend = spawn('npm', ['run', 'dev'], {
  cwd: './server',
  stdio: 'inherit',
  shell: true
});

// Wait a bit for backend to start
setTimeout(() => {
  console.log('\n🌐 Starting Frontend Client...');
  const frontend = spawn('npm', ['start'], {
    cwd: './client',
    stdio: 'inherit',
    shell: true
  });
  
  // Handle process termination
  process.on('SIGINT', () => {
    console.log('\n🛑 Shutting down development environment...');
    backend.kill();
    frontend.kill();
    process.exit(0);
  });
  
  process.on('SIGTERM', () => {
    console.log('\n🛑 Shutting down development environment...');
    backend.kill();
    frontend.kill();
    process.exit(0);
  });
}, 3000);

console.log('\n✅ Development environment starting...');
console.log('📱 Frontend will be available at: http://localhost:3000');
console.log('🔧 Backend API will be available at: http://localhost:3001');
console.log('📊 Health check: http://localhost:3001/health');
console.log('\nPress Ctrl+C to stop all processes');
