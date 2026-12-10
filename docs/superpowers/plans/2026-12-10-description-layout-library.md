# Description Layout Library Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Add multi-block description layouts, a vertical feature-list style, and flexible product attribute tables to the existing layout library.

**Architecture:** Combined layouts append editable `DetailBlock` groups. Non-keyboard prose uses a vertical descriptive list; short explicit name/value pairs can use a flexible table. The fixed technical table remains exclusively for keyboard specifications.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript, Tailwind CSS, current Base UI components.

**Spec:** `docs/superpowers/specs/2026-12-10-description-layout-library-design.md`

## Global Constraints

- Layout colors follow the active website theme.
- Do not infer or invent product specifications.
- Only keyboard products use the fixed 15-field technical table.
- Users can edit, reorder, and remove generated blocks with the existing controls.

## Review Focus

- Generating a keycap feature list must not create a keyboard technical table.
- Explicit technical sections become a table only when the pasted source identifies a keyboard.
- Short name/value pairs become a flexible table; long descriptive bullets remain descriptive rows.
- Selecting a combined layout appends blocks without replacing existing description content.
- Image upload and preview editing continue to work for added image blocks.

### Task 1: Add descriptive feature-list layout and keyboard-only detection

**Files:**
- Modify: `lib/description-import.ts`
- Modify: `lib/products.ts`
- Modify: `components/description-templates.tsx`
- Modify: `components/product-description.tsx`
- Modify: `app/api/description/route.ts`

**Interfaces:**
- Add `featureList` to `DetailBlock.template`; it stores editable `{ label, value }` rows.
- Keep `technical` fixed to `TECHNICAL_FIELDS` and never infer it from the number of labeled lines.

- [ ] Add a vertical, editable bullet row renderer and corresponding library item.
- [ ] Add a flexible attribute table and rule detection for concise name/value pairs.
- [ ] Ignore standalone Markdown horizontal separators during rule parsing.
- [ ] In rule parsing, create `technical` only for an explicitly technical section when the source identifies a keyboard; map other such sections to `featureList`.
- [ ] Update AI instructions so keyboard technical fields remain fixed and non-keyboard content uses descriptive rows or a flexible attribute table.
- [ ] Run `npm.cmd run typecheck` and `npm.cmd run lint`.

### Task 2: Add combined layouts to DescriptionEditor

**Files:**
- Modify: `components/product-description.tsx`

**Interfaces:**
- Each combined layout has a stable id, label, description, and `DetailBlock[]` factory.
- Layout activation appends factory results via `onChange`; it does not replace existing content.

- [ ] Add “Mô tả và điểm nổi bật” with an intro and `featureList` block.
- [ ] Add “Điểm nổi bật và ảnh thực tế” with intro, `featureList`, and image content only.
- [ ] Add “Bài viết nhiều đoạn” with editable text sections.
- [ ] Display combined layouts above single-block templates.
- [ ] Run `npm.cmd run typecheck` and `npm.cmd run lint`.

## Completion

Review theme inheritance, the fixed keyboard-field list, append behavior, and existing edit/reorder controls. No test files or test suites are added per workspace instructions.
