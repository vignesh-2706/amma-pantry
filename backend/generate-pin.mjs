
import { randomBytes, pbkdf2Sync } from 'node:crypto'
import { createInterface } from 'node:readline/promises'
import { stdin, stdout } from 'node:process'

const rl = createInterface({ input: stdin, output: stdout })

const pin = await rl.question('Enter a new four-digit PIN: ')

if (!/^\d{4}$/.test(pin)) {
  console.error('PIN must contain exactly four digits.')
  rl.close()
  process.exit(1)
}

const salt = randomBytes(16)
const iterations = 310000

const hash = pbkdf2Sync(
  pin,
  salt,
  iterations,
  32,
  'sha256'
)

console.log('\nYour PIN hash:')
console.log(
  `${iterations}:${salt.toString('hex')}:${hash.toString('hex')}`
)

rl.close()
