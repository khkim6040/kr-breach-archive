# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev        # http://localhost:3000
npm run build      # production build; also the type check (no separate tsc script)
npm run validate   # schema check for data/incidents/*.json — run after any data change
```

- There is no test suite or linter. `npm run validate` is the only automated check for data; `npm run build` for code.
- Vercel project `kr-breach-archive` is Git-connected: every push to `main` deploys to production (https://kr-breach-archive.gwanho.com; DNS for `gwanho.com` is on AWS Route 53, not Vercel).

## Architecture

A single-page static archive of Korean corporate security/privacy breach incidents. The data is the product; the app is a thin viewer.

**Data flow:** `data/incidents/*.json` → `lib/incidents.ts` (`getAllIncidents()` reads the directory with `fs` at build time, sorts newest `incidentDate` first, ties by company name in Korean collation) → `app/page.tsx` (server component, computes header stats) → `components/ArchiveClient.tsx` (client component: summary cards, search, year/sector/leaked-item filters, incident cards). Adding a JSON file and rebuilding is the whole publishing workflow — there is no DB, API, or CMS.

**Schema lives in three places that must stay in sync:** the `Incident` type in `lib/types.ts`, the hand-written checks in `scripts/validate.mjs`, and the field table in `README.md`. Changing a field means updating all three.

**Data rules enforced by `validate.mjs`:**
- Filename `YYYY-MM-DD-slug.json`; `id` must equal the filename without `.json` (error). Filename date ≠ `incidentDate` is only a warning.
- `affectedCount` must be present: a number, or `null` when unconfirmed (then `affectedText` is e.g. `"확인 중"`).
- `severity` ∈ `critical | high | medium`; non-empty `leakedItems` (no duplicates), `timeline`, `sources`; all dates `YYYY-MM-DD`; source URLs `http(s)`.

**Data conventions (from README, not enforced):**
- Record only figures and items confirmed by company notices or press; no estimates. `sources` must be URLs actually checked.
- `leakedItems` strings become filter tags verbatim, so normalize synonyms (`성명`/`고객명` → `이름`, `휴대폰번호` → `휴대전화번호`). Check existing files for the canonical spelling before adding a new item.
- When a scope grows across announcements, keep each stage in `timeline`. On any correction, bump `updatedAt`.
- The incident table in `README.md` mirrors the data; update it when adding an incident.

**Styling:** Tailwind CSS 4 with no config file. Semantic color tokens (`page`, `surface`, `line`, `fg`, `muted`, `accent`, `danger`/`warn`/`calm` + `-soft`) are CSS variables in `app/globals.css`, mapped via `@theme inline`; use these instead of raw Tailwind colors so dark mode works. Dark mode is class-based (`.dark` on `<html>`): an inline script in `app/layout.tsx` applies it before paint from `localStorage["krba-theme"]` or the OS preference, and `ThemeToggle` flips it.

UI copy, comments, and data are in Korean.
