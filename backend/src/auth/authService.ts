
import type { Env } from '../types'
import {
  generateSessionToken,
  hashSessionToken,
  verifyPin
} from './crypto'

const HOUSEHOLD_ID = 'home-001'
const MAX_FAILED_ATTEMPTS = 5
const LOGIN_WINDOW_MS = 15 * 60 * 1000
const BLOCK_DURATION_MS = 5 * 60 * 1000

interface SessionRow {
  id: string
  expires_at: string
}

function validPinHash(value: string): boolean {
  const parts = value.split(':')

  return (
    parts.length === 3 &&
    /^\d+$/.test(parts[0]) &&
    /^[0-9a-f]{32}$/i.test(parts[1]) &&
    /^[0-9a-f]{64}$/i.test(parts[2])
  )
}

async function secureStringEqual(
  a: string,
  b: string
): Promise<boolean> {
  const encoder = new TextEncoder()

  const [hashA, hashB] = await Promise.all([
    crypto.subtle.digest('SHA-256', encoder.encode(a)),
    crypto.subtle.digest('SHA-256', encoder.encode(b))
  ])

  return crypto.subtle.timingSafeEqual(hashA, hashB)
}

export async function initializeAuthentication(
  env: Env,
  setupSecret: string
) {
  if (!env.PANTRY_SETUP_SECRET || !env.PANTRY_PIN_HASH) {
    return {
      success: false,
      message: 'Authentication configuration is incomplete'
    }
  }

  if (!validPinHash(env.PANTRY_PIN_HASH)) {
    return {
      success: false,
      message: 'Invalid PIN hash configuration'
    }
  }

  if (
    !(await secureStringEqual(
      setupSecret,
      env.PANTRY_SETUP_SECRET
    ))
  ) {
    return {
      success: false,
      message: 'Invalid setup credentials'
    }
  }

  const result = await env.DB.prepare(`
    INSERT OR IGNORE INTO auth_config (
      id,
      initialized_at
    )
    VALUES ('primary', ?)
  `).bind(new Date().toISOString()).run()

  if ((result.meta?.changes ?? 0) === 0) {
    return {
      success: false,
      message: 'Authentication has already been initialized'
    }
  }

  return {
    success: true,
    message: 'Authentication initialized successfully'
  }
}

export async function login(
  env: Env,
  pin: string,
  clientKey: string
) {
  const now = Date.now()
  const nowIso = new Date(now).toISOString()

  const initialized = await env.DB.prepare(`
    SELECT id FROM auth_config
    WHERE id = 'primary'
  `).first()

  if (!initialized) {
    return {
      success: false,
      status: 403,
      message: 'Authentication setup is required'
    }
  }

  const attempt = await env.DB.prepare(`
    SELECT failed_attempts, window_started_at, blocked_until
    FROM login_attempts
    WHERE client_key = ?
  `).bind(clientKey).first<{
    failed_attempts: number
    window_started_at: string
    blocked_until: string | null
  }>()

  if (
    attempt?.blocked_until &&
    Date.parse(attempt.blocked_until) > now
  ) {
    return {
      success: false,
      status: 429,
      message: 'Too many attempts. Please try again later.'
    }
  }

  const windowStart = attempt
    ? Date.parse(attempt.window_started_at)
    : now

  const windowExpired =
    !Number.isFinite(windowStart) ||
    now - windowStart > LOGIN_WINDOW_MS

  const failedAttempts = windowExpired
    ? 0
    : attempt?.failed_attempts ?? 0
  const windowStartedAt =
    !attempt || windowExpired
      ? nowIso
      : attempt.window_started_at

  const valid = await verifyPin(pin, env.PANTRY_PIN_HASH)

  if (!valid) {
    const nextAttempts = failedAttempts + 1
    const blockedUntil =
      nextAttempts >= MAX_FAILED_ATTEMPTS
        ? new Date(now + BLOCK_DURATION_MS).toISOString()
        : null

    await env.DB.prepare(`
      INSERT INTO login_attempts (
        client_key,
        failed_attempts,
        window_started_at,
        blocked_until
      )
      VALUES (?, ?, ?, ?)
      ON CONFLICT(client_key) DO UPDATE SET
        failed_attempts = excluded.failed_attempts,
        window_started_at = excluded.window_started_at,
        blocked_until = excluded.blocked_until
    `).bind(
      clientKey,
      nextAttempts,
      windowStartedAt,
      blockedUntil
    ).run()

    return {
      success: false,
      status: blockedUntil ? 429 : 401,
      message: blockedUntil
        ? 'Too many attempts. Please try again later.'
        : 'Incorrect PIN'
    }
  }

  const token = generateSessionToken()
  const tokenHash = await hashSessionToken(token)

  const days = Number(env.SESSION_DURATION_DAYS ?? '7')
  const durationDays =
    Number.isInteger(days) && days >= 1 && days <= 30
      ? days
      : 7

  const expiresAt = new Date(
    now + durationDays * 24 * 60 * 60 * 1000
  ).toISOString()

  await env.DB.batch([
    env.DB.prepare(`
      INSERT INTO sessions (
        id,
        token_hash,
        expires_at
      )
      VALUES (?, ?, ?)
    `).bind(crypto.randomUUID(), tokenHash, expiresAt),

    env.DB.prepare(`
      DELETE FROM login_attempts
      WHERE client_key = ?
    `).bind(clientKey)
  ])

  return {
    success: true,
    token,
    expiresAt
  }
}

export async function validateSession(
  env: Env,
  token: string
): Promise<boolean> {
  if (!token || token.length !== 64) return false

  const tokenHash = await hashSessionToken(token)

  const session = await env.DB.prepare(`
    SELECT id, expires_at
    FROM sessions
    WHERE token_hash = ?
      AND expires_at > ?
  `).bind(
    tokenHash,
    new Date().toISOString()
  ).first<SessionRow>()

  return Boolean(session)
}

export async function logout(
  env: Env,
  token: string
): Promise<void> {
  if (!token || token.length !== 64) return

  const tokenHash = await hashSessionToken(token)

  await env.DB.prepare(`
    DELETE FROM sessions
    WHERE token_hash = ?
  `).bind(tokenHash).run()
}
