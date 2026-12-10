# Local Role Based Authentication Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the demo login with local SQLite-backed authentication, admin/staff authorization, and admin-managed staff accounts.

**Architecture:** Keep authentication and authorization server-side in Next.js Route Handlers and Server Components. Store salted scrypt hashes, users, and hashed rotating refresh sessions in `.data/auth.sqlite`; return the requested token response while setting HttpOnly cookies for browser requests.

**Tech Stack:** Next.js 16 Route Handlers/Server Components, Node 26 `node:sqlite`, Node crypto, React client forms.

**Spec:** `docs/superpowers/specs/2026-12-10-role-auth-sqlite-design.md`

## Global Constraints

- Roles are `admin` and `staff`.
- Access tokens expire after 15 minutes; rotating refresh tokens expire after 7 days.
- Bootstrap the initial admin using `INITIAL_ADMIN_EMAIL`, `INITIAL_ADMIN_NAME`, and `INITIAL_ADMIN_PASSWORD`; never ship a default credential.
- Admin-only areas are staff management, categories, CMS, and settings.
- Validate protected operations on the server; a redirect/proxy alone is not authorization.
- Do not persist access or refresh tokens in browser localStorage.
- SQLite is local and temporary; product data remains in browser storage.

## Review Focus

- Missing bootstrap credentials must fail safely without creating a default account (database initialization).
- Disabled users and revoked/expired refresh tokens must fail authentication (session service).
- Reuse of a rotated refresh token must not restore a session (session service).
- Staff direct navigation/API access to admin functions must be denied even when the UI is bypassed (server guards).
- Malformed login input and duplicate staff email must return safe client errors without exposing hashes (handlers).

## Files and Responsibilities

- `lib/auth/database.ts`: SQLite initialization and schema; `lib/auth/service.ts`: password hashing, token signing, sessions, role guards.
- `app/api/auth/**/route.ts`: login, refresh, logout, current-user, staff administration APIs.
- `app/(dashboard)/layout.tsx`, `app/(dashboard)/[section]/page.tsx`: server-side route gating and staff management screen routing.
- `components/login-form.tsx`, `components/app-sidebar.tsx`, `components/nav-user.tsx`: real login, role-aware navigation, and logout.
- `.env.example`, `.gitignore`: local bootstrap configuration and SQLite file exclusion.

### Task 1: SQLite auth store and session service

**Files:** Create `lib/auth/database.ts`, `lib/auth/service.ts`; modify `.env.example`, `.gitignore`.

**Interfaces:** Export `getAuthDb()`, `verifyAccessToken(token)`, `getSessionUser()`, `requireUser()`, `requireAdmin()`, and auth types `AuthUser`/`UserRole`.

- [x] Define tables for users and refresh sessions, with unique normalized email, role/status checks, token hash, expiry, and revocation fields.
- [x] Add scrypt hash/verify and HMAC JWT issue/verify using `AUTH_TOKEN_SECRET`.
- [x] Add refresh creation/rotation/revocation and server cookie session lookup; initialize bootstrap admin only when all required env values exist.
- [x] Configure `.data/` exclusion and document the three bootstrap vars plus `AUTH_TOKEN_SECRET` in `.env.example`.
- [x] Run `npm run typecheck` and correct type/API mismatches.

### Task 2: Auth and staff Route Handlers

**Files:** Create `app/api/auth/login/route.ts`, `refresh/route.ts`, `logout/route.ts`, `me/route.ts`, `staff/route.ts`, `staff/[id]/route.ts`; protect `app/api/description/route.ts`.

**Interfaces:** Login returns `{ accessToken, refreshToken, role, user }`; current-user returns `{ user }`; staff endpoints require admin and never return password data.

- [x] Implement input validation, generic invalid-credential errors, rate-independent safe status codes, and HttpOnly SameSite=Lax cookies (Secure in production).
- [x] Rotate refresh tokens on refresh and revoke current session on logout.
- [x] Implement admin-only staff list/create/deactivate with normalized email and one-time generated or supplied initial password.
- [x] Run `npm run typecheck`.

### Task 3: Protected dashboard and role-aware navigation

**Files:** Modify `app/(dashboard)/layout.tsx`, `components/app-sidebar.tsx`, `components/dashboard-shell.tsx`, `components/nav-user.tsx`, `lib/nav-data.ts`.

**Interfaces:** Dashboard layout obtains the authenticated user server-side and supplies public identity/role to the shell; `ADMIN_ONLY_HREFS` identifies `/staff`, `/categories`, `/cms`, `/settings`.

- [x] Redirect unauthenticated dashboard requests to `/login`; redirect staff away from admin-only paths.
- [x] Filter admin-only sidebar links for staff and display the real user's name/email/role.
- [x] Make logout call `/api/auth/logout`, then route to `/login` and refresh server state.
- [x] Run `npm run typecheck`.

### Task 4: Login UI and staff management page

**Files:** Modify `components/login-form.tsx`, `app/(dashboard)/[section]/page.tsx`; create `components/staff-management.tsx`.

- [x] Remove demo credentials, fake register/forgot/OAuth paths; submit email/password to `/api/auth/login`, show server errors, then route to dashboard.
- [x] Add admin staff UI to list/create/deactivate accounts, show the initial password once after creation, and refresh the list after mutations.
- [x] Run `npm run typecheck` and `npm run lint`.

### Task 5: Final verification

- [x] Review all route and API authorization paths against the spec and verify no auth secret, password, salt, or hash appears in client responses.
- [x] Run `npm run typecheck`, `npm run lint`, and `npm run build`; Node SQLite is at Release Candidate stability in this Node 26 runtime.
