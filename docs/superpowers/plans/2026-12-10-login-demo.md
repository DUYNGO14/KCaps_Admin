# Login Demo Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Complete the responsive light/dark login demo UI and its client-side navigation flows.

**Architecture:** Keep the App Router login page server-rendered and make `LoginForm` a client component for theme controls, form states, and navigation. Use the two local public WebP assets and no external auth service.

**Tech Stack:** Next.js 16 App Router, React 19, `next-themes`, Tailwind CSS.

**Spec:** `docs/superpowers/specs/2026-12-10-login-demo-design.md`

## Global Constraints

- Login, register, recovery, and social actions are demo-only; do not imply real authentication.
- The dashboard remains unprotected in this scope.
- Theme follows the current site setting and users can toggle it from login.
- Load only local `/login-light.webp` and `/login-dark.webp` assets.

## Review Focus

- Light and dark artwork responds to `next-themes` without hydration warnings.
- Email/password validation is present and login demo routes to `/`.
- Register, recovery, and OAuth controls show clear demo-only feedback.
- Narrow screens keep the form usable and the art present without overflow.

### Task 1: Build the responsive login shell

**Files:**
- Modify: `app/(auth)/login/page.tsx`
- Modify: `components/login-form.tsx`

- [ ] Use the light and dark assets in a split responsive card.
- [ ] Add a hydration-safe theme toggle.
- [ ] Add the login form and demo-only notice.

### Task 2: Complete demo interactions

**Files:**
- Modify: `components/login-form.tsx`

- [ ] Add login, forgot password, and registration form states.
- [ ] Add validation, pending state, accessible status/error feedback.
- [ ] Route valid demo login to `/`; report recovery, registration, and OAuth as simulated actions.
- [ ] Run `npm.cmd run typecheck` and `npm.cmd run lint`.

## Completion

Review theme behavior, responsive structure, route target, and ensure every nonfunctional auth action is labeled as demo. Do not add test files or test suites per workspace instructions.
