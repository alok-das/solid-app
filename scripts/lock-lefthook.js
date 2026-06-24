import { execSync } from 'child_process';
import fs from 'fs';

const PROTECTED_FILE = 'lefthook.yml';

try {
  const platform = process.platform;

  if (platform === 'linux') execSync(`sudo chattr +i ${PROTECTED_FILE}`);
  else if (platform === 'darwin') execSync(`chflags uchg ${PROTECTED_FILE}`);
  else if (platform === 'win32') execSync(`icacls ${PROTECTED_FILE} /deny Everyone:W`);

  console.log('🔒 lefthook.yml is now locked.');
} catch (err) {
  console.error('❌ Failed to lock lefthook.yml:', err.message);
  process.exit(1);
}
