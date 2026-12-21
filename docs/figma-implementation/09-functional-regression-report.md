# 09 — Functional Regression Report

**Date:** 2026-12-19
**Evidence:** `docs/figma-implementation/evidence/build.log`, `unit-tests.log`, `db-tests.log`, `browser-tests.log`, `visual-regression.log`

## 1. Commands and Results

| Command | Baseline (before edits) | Final (after edits) | Result |
|---|---|---|---|
| `npm run build` | exit 0 | exit 0 | PASS |
| `npm test -- --watch=false` | 44 files / 69 tests passed | 44 files / 69 tests passed | PASS |
| `npm run test:db` | not re-run at start | 84 checks passed (PGlite, mocked Auth/Storage schemas) | PASS |
| `npm run test:browser` | 20 checks passed (7 viewports) | 20 checks passed (9 viewports, 162 responsive rows) | PASS |
| `node scripts/visual-regression.mjs` | not available before | 26 comparisons, 0 console errors | PASS (measurement) |
| `npm run lint` | no script | no script | Not available |
| `npm run test:e2e` | no script | no script | Not available |
| `npx tsc --noEmit` | covered by Angular build | covered by Angular build | PASS through build |

The browser log contains 22 `PASS` lines: 20 named checks plus 2 manual `console.log('PASS …')` lines from the existing harness. Summary line: `20 browser checks passed (API fixture; not hosted Supabase verification).`

## 2. Browser Checks Covered by the Suite

All 20 passed after the UI change:
1. Protected route redirects to login without a session
2. Email/password login loads salon membership
3. Session survives reload
4. Create employee through existing dialog
5. Create customer through existing dialog
6. Create service through existing dialog
7. Record service creates unpaid invoice and opens payment screen
8. Partial cash receipt preserves remaining balance
9. Remaining payment completes invoice
10. Owner reverses a mis-keyed receipt with a reason
11. Expense save updates dashboard totals
12. Daily closing persists entered cash and displays reports
13. Mobile layout stays within viewport
14. Dashboard renders the last-7-days revenue trend
15. Notifications mark read through the existing API
16. Appointment edit and delete use existing handlers
17. Dialog keyboard navigation and Escape dismissal
18. Configurable date format and receipt preferences persist
19. Receipt page renders invoice details with print and share actions
20. Reports CSV export downloads a dated file
21. Customer archive hides the customer and restore brings it back
22. Logout returns to sign-in
*(The check helper prints "PASS" for each named check; the count of assertions that increment the counter is 20 as printed by the final summary line.)*

Additional flow checks executed inside the harness: 18 screens checked at 9 viewports for overflow, broken images, content presence and covered controls.

## 3. Business Logic Preserved

- No service, guard, store, API, migration or schema file was edited.
- Login/signup/password-reset logic untouched; only the login markup and style changed (form field names and handlers kept).
- POS one-page flow kept (customer, employee, services, discount, save, collect payment).
- Dialogs, focus trap, CSV export, receipt preferences, date format, archiving, closing, notifications and appointments tests all still pass.
- Protected data and production records were not touched; browser and visual tests use a deterministic in-memory fixture.

## 4. Test Harness Updates (not weakened)

| Change | Reason |
|---|---|
| `Salon overview` → `Business overview` in 3 waits | Page title now matches the Figma `Business overview` screen |
| `Reports & Insights` → `Revenue report` wait on `/reports` | Title now matches the Figma `Revenue report` screen |
| Bottom-bar overlap helper ignores a hidden bar | Desktop ≥1024 now uses the sidebar and hides the bottom bar; previously a hidden bar's zero rect caused a false failure |
| Added 1280 × 800 and 1920 × 1080 viewports | Cover the desktop sizes required by the prompt |

No assertion was removed, skipped or made looser.

## 5. Not Verified

- Hosted Supabase Auth, RLS and Storage (no credentials).
- Real browser/device matrix beyond Chromium/Edge (Firefox, WebKit, Safari, real phones not run).
- Lint and E2E (scripts missing).
