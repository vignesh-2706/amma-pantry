
const encoder = new TextEncoder()

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map(byte => byte.toString(16).padStart(2, '0'))
    .join('')
}

function fromHex(value: string): Uint8Array {
  if (!/^[0-9a-f]+$/i.test(value) || value.length % 2 !== 0) {
    throw new Error('Invalid hexadecimal value')
  }

  return new Uint8Array(
    value.match(/.{2}/g)!.map(byte => parseInt(byte, 16))
  )
}

function constantTimeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false

  let difference = 0

  for (let i = 0; i < a.length; i++) {
    difference |= a[i] ^ b[i]
  }

  return difference === 0
}

export async function verifyPin(
  pin: string,
  storedHash: string
): Promise<boolean> {
  if (!/^\d{6}$/.test(pin)) return false

  try {
    const parts = storedHash.split(':')

    if (parts.length !== 3) return false

    const iterations = Number(parts[0])

    if (
      !Number.isInteger(iterations) ||
      iterations < 100000 ||
      iterations > 1000000
    ) {
      return false
    }

    const salt = fromHex(parts[1])
    const expectedHash = fromHex(parts[2])

    if (salt.length !== 16 || expectedHash.length !== 32) {
      return false
    }

    const key = await crypto.subtle.importKey(
      'raw',
      encoder.encode(pin),
      'PBKDF2',
      false,
      ['deriveBits']
    )

    const derivedBits = await crypto.subtle.deriveBits(
      {
        name: 'PBKDF2',
        salt,
        iterations,
        hash: 'SHA-256'
      },
      key,
      256
    )

    const actualHash = new Uint8Array(derivedBits)

    return constantTimeEqual(actualHash, expectedHash)
  } catch {
    return false
  }
}

export function generateSessionToken(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32))
  return toHex(bytes)
}

export async function hashSessionToken(
  token: string
): Promise<string> {
  const digest = await crypto.subtle.digest(
    'SHA-256',
    encoder.encode(token)
  )

  return toHex(new Uint8Array(digest))
}
