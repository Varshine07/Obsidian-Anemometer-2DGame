'use strict';

const { execFileSync } = require('child_process');
const path = require('path');

const suites = [
  'verify-physics.js',
  'verify-collision.js',
  'verify-levels.js',
  'verify-assets.js',
  'verify-mechanics.js',
  'verify-progression.js'
];

for (const file of suites) {
  const fullPath = path.join(__dirname, file);
  console.log(`\n=== Running ${file} ===`);
  execFileSync(process.execPath, [fullPath], { stdio: 'inherit' });
}

console.log('\nAll 6 verification suites passed successfully!');
