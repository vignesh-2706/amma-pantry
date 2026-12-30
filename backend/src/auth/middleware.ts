
import type { Env } from '../types'
import { validateSession } from './authService'

export function getBearerToken(request: Request): string | null {
  const authorization = request.headers.get('Authorization')

  if (!authorization) return null

  const match = authorization.match(/^Bearer ([a-f0-9]{64})$/i)

  return match ? match[1] : null
}

export async function authenticateRequest(
  request: Request,
  env: Env
): Promise<boolean> {
  const token = getBearerToken(request)

  if (!token) return false

  return validateSession(env, token)
}
