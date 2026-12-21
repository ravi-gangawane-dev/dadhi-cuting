# DadhiCuting — E2E Test Report

**Audit ID:** DC-AUDIT-20261218-REAUDIT · **Date:** 2026-12-18
**Harness:** Playwright 1.64.1 via `scripts/test-browser.mjs` — 20 checks counted by the script (22 PASS log lines including 2 manual PASS statements); API fixture with synthetic data; Chromium/Edge channel; headless; 390×844 default.
**Database harness:** PGlite with all 14 migrations — 84 checks.
**Limitation:** The browser harness mocks Supabase HTTP and uses a deterministic fixture, not the hosted project. It is not live E2E evidence.

## Executed results

- Browser log: 22 PASS lines (20 counted checks + 2 manual PASS statements), 0 failures, 0 page errors (`docs/audit/evidence/AUDIT-BROWSER.log`).
- Responsive sweep: 18 screens × 7 viewports (320×568, 360×800, 390×844, 430×932, 768×1024, 1024×768, 1440×900) — no overflow, broken images, covered controls, or missing content.
- Database integration: 84/84 PASSED (`docs/audit/evidence/AUDIT-DB.log`).
- Unit tests: 69/69 PASSED in 44 files (`docs/audit/evidence/AUDIT-UNIT.log`).

## Required E2E scenarios

| ID | Scenario | Status / Evidence |
|---|---|---|
| E2E-001 | Registration → Login → Dashboard → Logout | Partial — login/dashboard/logout browser PASS; registration live Auth blocked |
| E2E-002 | Login → Salon profile → Update → Reload | Partial — settings persistence browser PASS; salon profile DB-verified; name/phone reload not browser-asserted |
| E2E-003 | Create employee → Edit → Verify persistence | Partial — create browser PASS; edit fields not browser-asserted; DB CRUD PASS |
| E2E-004 | Create customer → View profile → Verify | Passed (fixture); DB archive/cross-salon PASS |
| E2E-005 | Create category → Create service → Update price | Partial — create service browser PASS; category/price edit covered by DB/UI code |
| E2E-006 | Walk-in → Employee → Services → Invoice | Passed (fixture) + DB RPC checks |
| E2E-007 | Existing customer → Multi services → Discount → Invoice | Passed (DB harness discounted multi-item invoice + idempotency) |
| E2E-008 | Invoice → Cash payment → Paid | Passed (fixture + DB) |
| E2E-009 | Invoice → UPI payment recording | Partial — UPI in reports/DB split test; direct UPI browser click not asserted |
| E2E-010 | Invoice → Split payment → Correct total | Passed (DB harness split transaction) |
| E2E-011 | Invoice → Partial payment → Remaining balance | Passed (fixture + DB) |
| E2E-012 | Pending invoice → Collect remaining → Zero balance | Passed (fixture + DB) |
| E2E-013 | Create expense → Report & dashboard totals | Passed (fixture dashboard + DB report exact expenses) |
| E2E-014 | Daily cash closing → Variance & history | Passed (fixture + DB closing checks) |
| E2E-015 | Price modification → Historical invoice unchanged | Passed (DB harness historical unit_price snapshot) |
| E2E-016 | Double submit → One transaction | Passed (DB harness idempotency; changed payload rejected) |
| E2E-017 | Unauthorized employee → Owner-only operation denied | Passed (DB harness role/RPC denials); non-owner browser UI check not executed |
| E2E-018 | Salon A → Salon B records denied | Passed (DB harness cross-salon denial); hosted HTTP blocked |
| E2E-019 | Network failure → Retry → No duplicate | Blocked — no network-failure browser test (DB idempotency verified) |
| E2E-020 | Reports reconcile with DB records | Passed (DB harness report_summary exact values) |
| E2E-021 | Change language → Translations and persistence | Partial — Marathi layout screenshot PASS; toggle not persisted across reload |
| E2E-022 | Session expiration → Redirect to login | Blocked — no executed test |
| E2E-023 | Closed day → Historical changes rejected | Passed (DB harness closed-day blocks reversal/expense/archive/late writes) |
| E2E-024 | Create transaction → Refresh → Data accurate | Passed (browser session reload + DB persistence) |
| E2E-025 | Customer → Service → Payment → Closing lifecycle | Passed (fixture UI flow + DB end-to-end data checks) |

## Browser PASS lines (executed)

- PASS: protected route redirects to login without a session
- PASS: email/password login loads salon membership
- PASS: session survives reload
- PASS: create employee through existing dialog
- PASS: create customer through existing dialog
- PASS: create service through existing dialog
- PASS: record service creates unpaid invoice and opens payment screen
- PASS: partial cash receipt preserves remaining balance
- PASS: remaining payment completes invoice
- PASS: owner reverses a mis-keyed receipt with a reason
- PASS: expense save updates dashboard totals
- PASS: daily closing persists entered cash and displays reports
- PASS: mobile layout stays within viewport
- PASS: dashboard renders the last-7-days revenue trend
- PASS: notifications mark read through the existing API
- PASS: appointment edit and delete use existing handlers
- PASS: dialog keyboard navigation and Escape dismissal
- PASS: configurable date format and receipt preferences persist
- PASS: receipt page renders invoice details with print and share actions
- PASS: reports CSV export downloads a dated file
- PASS: customer archive hides the customer and restore brings it back
- PASS: logout returns to sign-in

## Not executable in this audit

- Live Auth signup/reset/recovery/session expiry/invalid credentials — blocked by missing hosted credentials.
- Hosted Storage upload for logo/service image/expense receipt — fixture has no Storage API; no hosted credentials.
- Network failure retry (E2E-019) — no test exists; not fabricated.
- Firefox/WebKit — not available/tested.
