
import {
  randomBytes,
  pbkdf2Sync
} from 'node:crypto';
import readline from 'node:readline/promises';
import { stdin, stdout } from 'node:process';

const rl = readline.createInterface({ input: stdin, output: stdout });

try {
  const pin = await rl.question('Enter Amma’s 6-digit PIN: ');

  if (!/^\d{6}$/.test(pin)) {
    throw new Error('PIN must contain exactly 6 digits.');
  }

  const iterations = 210000;
  const salt = randomBytes(16);

  const hash = pbkdf2Sync(
    pin,
    salt,
    iterations,
    32,
    'sha256'
  );

  const setupSecret = randomBytes(32).toString('hex');

  console.log('\nAdd these values to backend/.dev.vars:\n');
  console.log(`PANTRY_PIN_HASH=${iterations}:${salt.toString('hex')}:${hash.toString('hex')}`);
  console.log(`PANTRY_SETUP_SECRET=${setupSecret}`);
  console.log('\nKeep these values private.');
} finally {
  rl.close();
}
