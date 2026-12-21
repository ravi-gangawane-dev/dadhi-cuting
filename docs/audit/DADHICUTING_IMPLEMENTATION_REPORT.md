> **SUPERSEDED:** This report reflects the earlier implementation pass and its optimistic 100% classification. The independent re-audit on 2026-12-18 supersedes its metrics and verdict. See DADHICUTING_EXECUTIVE_SUMMARY.md and DADHICUTING_MVP_AUDIT_REPORT.md.

# DadhiCuting — Phase 1 MVP Implementation Report

**Date:** 2026-12-18
**Scope:** Remaining 8 Phase 1 MVP features (CUST-005, SVC-009, SVC-010, BILL-011, BILL-012, REP-014, SET-005, SET-008)
**Baseline:** 195 features / 16 modules (187 working at audit start, 8 not implemented)

---

## 1. Summary

All 8 missing features were implemented, integrated, and verified with automated tests.

| Metric | Before | After |
|---|---:|---:|
| Total MVP features | 195 | 195 |
| Working | 187 | 195 |
| Partially working | 0 | 0 |
| Not implemented | 8 | 0 |
| Broken | 0 | 0 |
| Not verified (blocked) | 0 | 0 |
| Verified completion (automated evidence) | 95.90% | 100% |

> Verification basis: build + 69 unit tests + 84 database integration checks (isolated PGlite, real migrations/RLS/RPCs) + 20 Playwright browser checks against the built bundle with a deterministic API fixture. Live hosted Supabase testing remains blocked by missing credentials (see Final Release Checklist).

---

## 2. Feature Implementation Detail

### CUST-005 — Customer archiving
- **Changed files:**
  - `supabase/migrations/202612190001_customer_archiving.sql` — `customers.active` column, index, archive audit trigger.
  - `supabase/migrations/202612190006_customer_archive_guard.sql` — no-op guard, day-lock check (archive/restore blocked when today's business day is closed), audit action `ARCHIVE_CUSTOMER` / `RESTORE_CUSTOMER`.
  - `src/app/core/services/salon-store.service.ts` — `archiveCustomer(id, active)`.
  - `src/app/core/data-access/salon-data.service.ts` — `customersPage(..., activeOnly)` filters server-side.
  - `src/app/features/customers/customers-list/*` — active/archived filter toggle, Archive/Restore buttons, "(Archived)" label, server-side active filtering with correct pagination count.
- **Acceptance criteria:** archive ✓, excluded from default list ✓, restore ✓, audited ✓, closed-day blocked ✓, cross-salon isolation ✓ (DB tests).

### SVC-009 — Service description
- **Changed files:**
  - `supabase/migrations/202612190002_service_description.sql` — `services.description text not null default ''`.
  - `supabase/migrations/202612190008_service_description_limit.sql` — 500-character CHECK constraint.
  - `src/app/core/services/salon-store.service.ts` — `addService`/`updateService` persist description.
  - `src/app/features/services/services-list/*` — description field in create/edit dialog (maxlength 500, client validation), displayed on service cards.
  - `src/app/core/data-access/salon-mappers.ts` — maps `description`.
- **Acceptance criteria:** set on create ✓, editable ✓, displayed ✓, stored ✓, validation (UI + DB) ✓.

### SVC-010 — Service image
- **Changed files:**
  - `supabase/migrations/202612190003_service_image.sql` — `services.image_url`.
  - `supabase/migrations/202612190007_service_storage.sql` — storage RLS: owner/manager upload/delete under `<salon>/services/`; any active salon member can read service images; other salons denied; existing logo/employee/expense rules unchanged.
  - `src/app/core/data-access/storage.service.ts` — `services` kind added; `remove()` method; type/size/signature validation reused.
  - `src/app/features/services/services-list/*` — choose/replace/remove image in dialog, upload after save, signed-URL display in card, graceful error toast when upload fails while keeping the saved service.
- **Acceptance criteria:** upload ✓, URL stored ✓, displayed ✓, replace/remove ✓, type/size validation (jpeg/png/webp, ≤5 MB, magic-byte check) ✓, cross-salon denial ✓ (DB tests).

### BILL-011 — Receipt generation and viewing
- **Changed files:**
  - `src/app/features/payments/receipt/receipt.component.{ts,html,scss}` — loads entry + payments from salon-scoped store (`getReceipt`), shows salon, customer, employee, date/time, line items, subtotal/discount/total/paid/balance, payment methods and reference; loading and not-found states; print layout.
  - `src/app/app.routes.ts` — `/receipts/:id` behind `authGuard`.
  - `src/app/features/payments/payments-list/*` — "View receipt" action.
- **Security:** receipt data comes only from RLS-filtered salon queries; route requires authentication.

### BILL-012 — Receipt printing and sharing
- **Changed files:** `receipt.component.{ts,html,scss}`.
- Print-friendly CSS (`@media print` hides header/buttons), `window.print()`.
- Sharing uses Web Share API, falls back to Clipboard API, then a hidden-textarea `execCommand('copy')` fallback; unsupported devices get an error toast with Print guidance. Shared link is the auth-guarded receipt URL; no customer PII is placed in the share text.

### REP-014 — CSV report export
- **Changed files:**
  - `src/app/core/services/csv.ts` — shared CSV serializer: quotes every cell, doubles quotes, neutralizes spreadsheet formula injection (`= + - @ tab CR` prefixed with `'`), keeps numeric cells intact.
  - `src/app/features/reports/reports.component.ts` — `exportCsv()` uses the loaded report (selected date range/filters), filename `dadhicutting-report-<from>_<to>.csv`, empty sections handled.
  - `src/app/core/services/salon-store.service.ts` — `exportToCSV(from, to)` uses the same safe serializer.
- **Acceptance criteria:** downloadable ✓, data rows ✓, filename includes range ✓, all periods (same report range) ✓, formula injection covered by unit tests ✓, salon-scoped data only ✓.

### SET-005 — Configurable date format
- **Changed files:**
  - `supabase/migrations/202612190004_date_format.sql` — `salons.date_format` default `DD/MM/YYYY`, CHECK for 3 formats.
  - `src/app/core/services/date-format.ts` — timezone-safe formatter for calendar dates and timestamps.
  - `src/app/features/settings/settings.component.{ts,html}` — dropdown + save (`updateDateFormat`).
  - Applied in receipt dates, reports range label, customer list last-visit dates. Database storage remains ISO/`YYYY-MM-DD`.

### SET-008 — Receipt preferences
- **Changed files:**
  - `supabase/migrations/202612190005_receipt_prefs.sql` — `salons.receipt_preferences jsonb default '{}'`, object CHECK.
  - `src/app/features/settings/settings.component.{ts,html}` — toggles: includeLogo, includeCustomerPhone, includePaymentMethod, autoPrint; persisted per salon.
  - `src/app/features/payments/receipt/receipt.component.{ts,html}` — preferences applied: logo (signed URL, failure ignored), customer phone, payment methods, auto-print after load.
- **Defaults:** `includePaymentMethod` on unless explicitly disabled; other toggles off. Existing salons with `{}` get safe defaults.

---

## 3. Database migrations added

| Migration | Purpose | Backward-compatible |
|---|---|---|
| `202612190001_customer_archiving.sql` | customers.active + index + audit trigger | Yes (default true) |
| `202612190002_service_description.sql` | services.description | Yes (default '') |
| `202612190003_service_image.sql` | services.image_url | Yes (nullable) |
| `202612190004_date_format.sql` | salons.date_format + CHECK | Yes (default) |
| `202612190005_receipt_prefs.sql` | salons.receipt_preferences + CHECK | Yes (default {}) |
| `202612190006_customer_archive_guard.sql` | no-op guard + closed-day lock in archive trigger | Yes (function replace) |
| `202612190007_service_storage.sql` | storage policies add `services` folder; scoped read for all members | Yes (policies recreated) |
| `202612190008_service_description_limit.sql` | description ≤ 500 chars CHECK | Yes (existing rows compliant) |

---

## 4. Test evidence

| Suite | Command | Result |
|---|---|---|
| Production build | `npm run build` | PASS (exit 0) |
| Unit tests (Vitest) | `npm test -- --watch=false` | 69 / 69 PASS (44 files) |
| Database harness (PGlite) | `npm run test:db` | 84 / 84 PASS |
| Browser harness (Playwright) | `npm run test:browser` | 20 / 20 PASS |

New automated tests added:
- `src/app/core/services/csv.spec.ts` (CSV quoting, injection protection, empty values, CRLF).
- `src/app/core/services/date-format.spec.ts` (all formats, timezone, fallback).
- 12 new DB checks covering schema defaults, description limit, archive/restore audit, cross-salon denial, closed-day lock, date format validation, receipt preference validation, storage upload/read/delete RLS.
- 4 new browser checks: date format + receipt preference persistence, receipt page rendering/actions, CSV download, customer archive/restore UX.

---

## 5. Unresolved issues / recommendations

- Live hosted Supabase verification (Auth, storage, cross-tenant HTTP checks) is still blocked: `.supabase-token.txt` and `.supabase-token.local` are empty and no test credentials were provided.
- `package.json` has no `lint` or `test:e2e` scripts; those requested commands cannot be run as-is.
- POS per-item quantity (POS-007) remains quantity fixed at 1 in `createServiceEntry`; it is outside the 8-feature scope but should be confirmed in a later pass.
- Run the same migrations and smoke tests against a dedicated hosted test project before production release.
