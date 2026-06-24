// scripts/generate-hash.js
import crypto from 'crypto';
import fs from 'fs';

const HASH_FILE = '.lefthook-password.sha256';

// Block if hash already exists
if (fs.existsSync(HASH_FILE)) {
  console.error('❌ Password hash already exists! Cannot regenerate.');
  console.error('If you need to change it, delete the hash file first with proper authorization.');
  process.exit(1);
}

if (!process.argv[2]) {
  console.error('❌ Please provide a password: node scripts/generate-hash.js <password>');
  process.exit(1);
}

const hash = crypto.createHash('sha256').update(process.argv[2]).digest('hex');
fs.writeFileSync(HASH_FILE, hash);
console.log('✅ Hash stored in .lefthook-password.sha256');
