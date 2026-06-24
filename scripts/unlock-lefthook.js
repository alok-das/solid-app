import crypto from 'crypto';
import { execSync } from 'child_process';

const HASH_FILE = '.lefthook-password.sha256';
const PROTECTED_FILE = 'lefthook.yml';

// Always fetch hash from remote — never trust local
let storedHash;
try {
  storedHash = execSync(`git show origin/main:${HASH_FILE}`).toString().trim();
} catch {
  console.error('❌ Cannot reach remote. Unlock requires internet connection.');
  console.error('   This is intentional — offline unlock is not permitted.');
  process.exit(1);
}

process.stdout.write('🔑 Enter password to unlock lefthook.yml: ');
process.stdin.setRawMode(true);
process.stdin.resume();

let input = '';
process.stdin.on('data', (char) => {
  char = char.toString();
  if (char === '\n' || char === '\r') {
    process.stdin.setRawMode(false);
    process.stdin.pause();
    console.log('');
    verifyAndUnlock(input);
  } else if (char === '\u0003') {
    process.exit();
  } else {
    input += char;
  }
});

function verifyAndUnlock(password) {
  const inputHash = crypto.createHash('sha256').update(password).digest('hex');

  if (inputHash !== storedHash) {
    console.error('❌ Wrong password! Access denied.');
    process.exit(1);
  }

  console.log('✅ Password correct! Unlocking lefthook.yml...');

  try {
    const platform = process.platform;

    if (platform === 'linux') execSync(`sudo chattr -i ${PROTECTED_FILE}`);
    else if (platform === 'darwin') execSync(`chflags nouchg ${PROTECTED_FILE}`);
    else if (platform === 'win32') execSync(`icacls ${PROTECTED_FILE} /grant Everyone:W`);

    console.log('✅ lefthook.yml is unlocked. Make your changes, then run lock-lefthook.');
  } catch (err) {
    console.error('❌ Failed to unlock lefthook.yml:', err.message);
    process.exit(1);
  }
}
