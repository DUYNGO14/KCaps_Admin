import { randomBytes, scryptSync } from "node:crypto"
import { mkdirSync } from "node:fs"
import path from "node:path"
import { DatabaseSync } from "node:sqlite"

export type UserRole = "admin" | "staff"
export type AuthUser = {
  id: string
  name: string
  email: string
  role: UserRole
  active: boolean
  createdAt: string
}

type UserRow = {
  id: string
  name: string
  email: string
  role: UserRole
  active: number
  password_salt: string
  password_hash: string
  created_at: string
}

type AuthDatabase = DatabaseSync

type GlobalWithDatabase = typeof globalThis & { __kcapzAuthDatabase?: AuthDatabase }

function mapUser(row: UserRow): AuthUser {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    active: Boolean(row.active),
    createdAt: row.created_at,
  }
}

function ensureInitialAdmin(db: AuthDatabase) {
  const email = process.env.INITIAL_ADMIN_EMAIL?.trim().toLowerCase()
  const name = process.env.INITIAL_ADMIN_NAME?.trim()
  const password = process.env.INITIAL_ADMIN_PASSWORD
  if (!email || !name || !password) return
  if (password.length < 12) {
    throw new Error("INITIAL_ADMIN_PASSWORD must contain at least 12 characters")
  }

  const existing = db.prepare("SELECT id FROM users WHERE role = 'admin' LIMIT 1").get()
  if (existing) return

  const id = randomBytes(16).toString("hex")
  const salt = randomBytes(16).toString("hex")
  const hash = scryptSync(password, salt, 64).toString("hex")
  db.prepare(
    "INSERT INTO users (id, name, email, role, active, password_salt, password_hash, created_at) VALUES (?, ?, ?, 'admin', 1, ?, ?, ?)",
  ).run(id, name, email, salt, hash, new Date().toISOString())
}

export function getAuthDb(): AuthDatabase {
  const globalDb = globalThis as GlobalWithDatabase
  if (globalDb.__kcapzAuthDatabase) return globalDb.__kcapzAuthDatabase

  const directory = path.join(process.cwd(), ".data")
  mkdirSync(directory, { recursive: true })
  const db = new DatabaseSync(path.join(directory, "auth.sqlite"), {
    enableForeignKeyConstraints: true,
  })
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE COLLATE NOCASE,
      role TEXT NOT NULL CHECK (role IN ('admin', 'staff')),
      active INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0, 1)),
      password_salt TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS refresh_sessions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      token_hash TEXT NOT NULL UNIQUE,
      expires_at INTEGER NOT NULL,
      revoked_at INTEGER,
      replaced_by TEXT,
      created_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS refresh_sessions_user_id_idx ON refresh_sessions(user_id);
  `)
  try {
    ensureInitialAdmin(db)
  } catch (error) {
    db.close()
    throw error
  }
  globalDb.__kcapzAuthDatabase = db
  return db
}

export function getUserById(id: string): AuthUser | null {
  const row = getAuthDb()
    .prepare("SELECT id, name, email, role, active, password_salt, password_hash, created_at FROM users WHERE id = ?")
    .get(id) as UserRow | undefined
  return row ? mapUser(row) : null
}

export function getUserByEmail(email: string): UserRow | null {
  const row = getAuthDb()
    .prepare("SELECT id, name, email, role, active, password_salt, password_hash, created_at FROM users WHERE email = ?")
    .get(email.trim().toLowerCase()) as UserRow | undefined
  return row ?? null
}

export function getPublicUser(row: UserRow): AuthUser {
  return mapUser(row)
}

export function listStaff(): AuthUser[] {
  const rows = getAuthDb()
    .prepare("SELECT id, name, email, role, active, password_salt, password_hash, created_at FROM users WHERE role = 'staff' ORDER BY created_at DESC")
    .all() as UserRow[]
  return rows.map(mapUser)
}

export function createStaffUser(input: { name: string; email: string; password: string }): AuthUser {
  const db = getAuthDb()
  const id = randomBytes(16).toString("hex")
  const salt = randomBytes(16).toString("hex")
  const hash = scryptSync(input.password, salt, 64).toString("hex")
  db.prepare(
    "INSERT INTO users (id, name, email, role, active, password_salt, password_hash, created_at) VALUES (?, ?, ?, 'staff', 1, ?, ?, ?)",
  ).run(id, input.name.trim(), input.email.trim().toLowerCase(), salt, hash, new Date().toISOString())
  return getUserById(id)!
}

export function setStaffActive(id: string, active: boolean): boolean {
  const db = getAuthDb()
  const result = db.prepare("UPDATE users SET active = ? WHERE id = ? AND role = 'staff'").run(active ? 1 : 0, id)
  if (Number(result.changes) > 0 && !active) {
    db.prepare("UPDATE refresh_sessions SET revoked_at = ? WHERE user_id = ? AND revoked_at IS NULL")
      .run(Date.now(), id)
  }
  return Number(result.changes) > 0
}
