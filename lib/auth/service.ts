import "server-only"

import {
  createHmac,
  randomBytes,
  scryptSync,
  timingSafeEqual,
} from "node:crypto"
import { cookies } from "next/headers"

import {
  createStaffUser,
  getAuthDb,
  getPublicUser,
  getUserByEmail,
  getUserById,
  listStaff,
  setStaffActive,
  type AuthUser,
  type UserRole,
} from "@/lib/auth/database"

const ACCESS_TTL_SECONDS = 15 * 60
const REFRESH_TTL_SECONDS = 7 * 24 * 60 * 60
export const ACCESS_COOKIE = "kcap_access"
export const REFRESH_COOKIE = "kcap_refresh"

type AccessClaims = { sub: string; role: UserRole; iat: number; exp: number }
export type AuthTokens = {
  accessToken: string
  refreshToken: string
  role: UserRole
  user: Pick<AuthUser, "id" | "name" | "email">
}

function tokenSecret() {
  const secret = process.env.AUTH_TOKEN_SECRET
  if (!secret || secret.length < 32) {
    throw new Error("AUTH_TOKEN_SECRET must contain at least 32 characters")
  }
  return secret
}

function sign(value: string) {
  return createHmac("sha256", tokenSecret()).update(value).digest("base64url")
}

function safeEqual(left: string, right: string) {
  const a = Buffer.from(left)
  const b = Buffer.from(right)
  return a.length === b.length && timingSafeEqual(a, b)
}

function hashToken(token: string) {
  return createHmac("sha256", tokenSecret()).update(`refresh:${token}`).digest("hex")
}

function makeAccessToken(user: AuthUser) {
  const now = Math.floor(Date.now() / 1000)
  const header = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url")
  const payload = Buffer.from(JSON.stringify({ sub: user.id, role: user.role, iat: now, exp: now + ACCESS_TTL_SECONDS })).toString("base64url")
  const body = `${header}.${payload}`
  return `${body}.${sign(body)}`
}

export function verifyAccessToken(token: string): AccessClaims | null {
  try {
    const [header, payload, signature, extra] = token.split(".")
    if (!header || !payload || !signature || extra) return null
    const body = `${header}.${payload}`
    if (!safeEqual(sign(body), signature)) return null
    const claims = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as AccessClaims
    if (!claims.sub || !["admin", "staff"].includes(claims.role) || claims.exp <= Date.now() / 1000) return null
    return claims
  } catch {
    return null
  }
}

function publicTokens(user: AuthUser, refreshToken: string): AuthTokens {
  return {
    accessToken: makeAccessToken(user),
    refreshToken,
    role: user.role,
    user: { id: user.id, name: user.name, email: user.email },
  }
}

function createRefreshSession(userId: string) {
  const db = getAuthDb()
  const token = randomBytes(48).toString("base64url")
  const now = Date.now()
  db.prepare("INSERT INTO refresh_sessions (id, user_id, token_hash, expires_at, created_at) VALUES (?, ?, ?, ?, ?)")
    .run(randomBytes(16).toString("hex"), userId, hashToken(token), now + REFRESH_TTL_SECONDS * 1000, now)
  return token
}

export function authenticate(email: string, password: string): AuthTokens | null {
  const row = getUserByEmail(email)
  if (!row || !row.active) return null
  const provided = scryptSync(password, row.password_salt, 64).toString("hex")
  if (!safeEqual(provided, row.password_hash)) return null
  const user = getPublicUser(row)
  return publicTokens(user, createRefreshSession(user.id))
}

export function rotateRefreshToken(token: string): AuthTokens | null {
  if (!token || token.length > 256) return null
  const db = getAuthDb()
  const session = db.prepare(
    "SELECT id, user_id, expires_at, revoked_at FROM refresh_sessions WHERE token_hash = ?",
  ).get(hashToken(token)) as { id: string; user_id: string; expires_at: number; revoked_at: number | null } | undefined
  if (!session) return null
  if (session.revoked_at !== null) {
    db.prepare("UPDATE refresh_sessions SET revoked_at = COALESCE(revoked_at, ?) WHERE user_id = ?")
      .run(Date.now(), session.user_id)
    return null
  }
  if (session.expires_at <= Date.now()) {
    db.prepare("UPDATE refresh_sessions SET revoked_at = ? WHERE id = ?").run(Date.now(), session.id)
    return null
  }
  const user = getUserById(session.user_id)
  if (!user?.active) return null

  const nextToken = randomBytes(48).toString("base64url")
  const nextId = randomBytes(16).toString("hex")
  const now = Date.now()
  db.exec("BEGIN IMMEDIATE")
  try {
    const rotated = db.prepare("UPDATE refresh_sessions SET revoked_at = ?, replaced_by = ? WHERE id = ? AND revoked_at IS NULL")
      .run(now, nextId, session.id)
    if (Number(rotated.changes) !== 1) {
      db.exec("ROLLBACK")
      return null
    }
    db.prepare("INSERT INTO refresh_sessions (id, user_id, token_hash, expires_at, created_at) VALUES (?, ?, ?, ?, ?)")
      .run(nextId, user.id, hashToken(nextToken), now + REFRESH_TTL_SECONDS * 1000, now)
    db.exec("COMMIT")
  } catch (error) {
    db.exec("ROLLBACK")
    throw error
  }
  return publicTokens(user, nextToken)
}

export function revokeRefreshToken(token: string | undefined) {
  if (!token) return
  getAuthDb().prepare("UPDATE refresh_sessions SET revoked_at = ? WHERE token_hash = ? AND revoked_at IS NULL")
    .run(Date.now(), hashToken(token))
}

export async function getSessionUser(): Promise<AuthUser | null> {
  const jar = await cookies()
  const token = jar.get(ACCESS_COOKIE)?.value
  if (!token) return null
  const claims = verifyAccessToken(token)
  if (!claims) return null
  const user = getUserById(claims.sub)
  return user?.active && user.role === claims.role ? user : null
}

export async function requireUser(): Promise<AuthUser> {
  const user = await getSessionUser()
  if (!user) throw new Error("UNAUTHENTICATED")
  return user
}

export async function requireAdmin(): Promise<AuthUser> {
  const user = await requireUser()
  if (user.role !== "admin") throw new Error("FORBIDDEN")
  return user
}

export { createStaffUser, listStaff, setStaffActive }
