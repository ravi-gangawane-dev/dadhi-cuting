# 05 — Implementation Plan

**Date:** 2026-12-19

## 1. Baseline (recorded before edits)

| Check | Result |
|---|---|
| `npm run build` | PASS (exit 0) |
| `npm test -- --watch=false` | 44 files, 69 tests passed |
| Existing browser screenshots | 18 screens, 7 viewports |
| Working tree | Dirty from earlier audit work; no commit or push made |

## 2. Scope Decisions

- Keep Angular 22, existing routes, guards, services, Supabase integration and database schema.
- Use the supplied ZIP as visual source of truth and the existing app as functional source of truth.
- Apply the Figma design system globally through CSS tokens so every screen improves without rewriting business logic.
- Build the shared desktop sidebar and mobile bar because Figma uses them on every authenticated screen.
- Rebuild Login, Dashboard and Salon Profile overview to match their Figma screens.
- Restyle the shared primitives; update page eyebrows/titles on all MVP screens.
- Do not split existing one-page workflows (POS, payment collection, closing) into extra steps. This protects speed and existing tests.
- Do not add new features (for example a Role Management screen), since the prompt forbids out-of-scope features.
- Do not add dependencies. Use Playwright (already installed) for visual comparison.

## 3. Work Plan and Outcome

| Phase | Work | Status |
|---|---|---|
| 1 | Inspect ZIP and app; write design audit | Done |
| 2 | Central design tokens and primitives in `src/styles.css` | Done |
| 3 | Shared shell: sidebar, mobile bar, bottom nav, page header, chart | Done |
| 4 | Screen work: Login, Dashboard, Salon Profile overview; headers/tokens for other screens | Done |
| 5 | Visual regression harness and screenshots | Done (13 routes × 2 viewports = 26 comparisons) |
| 6 | Functional regression: build, unit, DB, browser | Done |
| 7 | Fix issues found by checks | Done (chart SVG, profile overview, shell margin, test viewport) |
| 8 | Documentation, progress, known issues, final report | Done |

## 4. Explicit Exclusions / Deferred Items

- 59 Figma sub-screens that represent individual steps/states of multi-step flows were not built as separate screens.
- 1280/1920 responsive overflow checks were added to the browser harness; 1280/1920 visual similarity was not compared because no reference images exist at those sizes.
- Live hosted Supabase verification remains blocked (no credentials).
- Lint and E2E scripts do not exist in `package.json`; `axe-core` is not installed.
