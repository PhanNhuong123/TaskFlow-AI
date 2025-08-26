#!/usr/bin/env node

const { spawn } = require('child_process');
const path = require('path');

console.log('🚀 Starting AlPHA Development Environment...\n');

// Function to start a process
function startProcess(command, args, cwd, name, color) {
  const process = spawn(command, args, {
    cwd,
    stdio: 'pipe',
    shell: true
  });

  process.stdout.on('data', (data) => {
    console.log(`[${name}] ${data.toString().trim()}`);
  });

  process.stderr.on('data', (data) => {
    console.error(`[${name}] ERROR: ${data.toString().trim()}`);
  });

  process.on('close', (code) => {
    console.log(`[${name}] Process exited with code ${code}`);
  });

  return process;
}

// Start backend server
console.log('📡 Starting Backend Server...');
const backend = startProcess('npm', ['run', 'dev'], './server', 'BACKEND', 'blue');

// Wait a bit for backend to start
setTimeout(() => {
  console.log('\n🌐 Starting Frontend Client...');
  const frontend = startProcess('npm', ['start'], './client', 'FRONTEND', 'green');
  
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
