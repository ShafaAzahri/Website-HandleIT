import 'server-only'
import { SignJWT, jwtVerify } from 'jose'
import type { JWTPayload } from 'jose'

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

/** Role values for CMS users */
export type UserRole = 'admin' | 'editor'

/**
 * The data encoded inside the session JWT.
 * Extends JWTPayload so jose's standard claims (iat, exp, …) are included.
 */
export interface SessionPayload extends JWTPayload {
  /** Supabase Auth user UUID */
  userId: string
  /** User's email address */
  email: string
  /** CMS role */
  role: UserRole
  /** Unix timestamp (seconds) — when the session expires */
  exp: number
}

// ---------------------------------------------------------------------------
// Key setup
// ---------------------------------------------------------------------------

const SESSION_SECRET = process.env.SESSION_SECRET

if (!SESSION_SECRET) {
  throw new Error('SESSION_SECRET environment variable is not set')
}

const encodedKey = new TextEncoder().encode(SESSION_SECRET)

// ---------------------------------------------------------------------------
// Session duration
// ---------------------------------------------------------------------------

/** Default session lifetime: 7 days in seconds */
const SESSION_DURATION_SECONDS = 7 * 24 * 60 * 60

// ---------------------------------------------------------------------------
// encrypt
// ---------------------------------------------------------------------------

/**
 * Encrypts (signs) a session payload into a compact JWS (HS256 JWT).
 *
 * @param payload - Must include `userId`, `email`, and `role`.
 *                  `exp` is set automatically to 7 days from now unless
 *                  already present in the payload.
 * @returns A signed JWT string suitable for storing in an HttpOnly cookie.
 */
export async function encrypt(
  payload: Omit<SessionPayload, 'exp' | 'iat'> & { exp?: number }
): Promise<string> {
  const expiresAt = payload.exp ?? Math.floor(Date.now() / 1000) + SESSION_DURATION_SECONDS

  return new SignJWT({ ...payload, exp: expiresAt })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(expiresAt)
    .sign(encodedKey)
}

// ---------------------------------------------------------------------------
// decrypt
// ---------------------------------------------------------------------------

/**
 * Decrypts (verifies) a session JWT and returns the payload.
 *
 * Returns `null` when the token is missing, malformed, expired, or the
 * signature does not match — callers should treat `null` as "no valid session".
 *
 * @param token - The raw JWT string from the session cookie.
 */
export async function decrypt(token: string | undefined): Promise<SessionPayload | null> {
  if (!token) return null

  try {
    const { payload } = await jwtVerify(token, encodedKey, {
      algorithms: ['HS256'],
    })

    // Validate that the required custom claims are present
    if (
      typeof payload['userId'] !== 'string' ||
      typeof payload['email'] !== 'string' ||
      typeof payload['role'] !== 'string'
    ) {
      return null
    }

    return payload as SessionPayload
  } catch {
    // Token is expired, tampered with, or otherwise invalid
    return null
  }
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Returns the expiration Date for a new session (7 days from now).
 * Useful when setting the cookie `expires` option.
 */
export function getSessionExpiry(): Date {
  return new Date(Date.now() + SESSION_DURATION_SECONDS * 1000)
}
