# DadhiCuting — MVP Audit Report (Independent Re-Audit)

**Audit ID:** DC-AUDIT-20261218-REAUDIT · **Commit:** c3667384e4e251a8924704a824110851d05e4ec6 (uncommitted changes present) · **Date:** 2026-12-18

## 1. Stack verification

| Expected | Actual |
|---|---|
| Angular + TypeScript | Angular core 22.2.3, TypeScript 6.0.3 |
| Tailwind CSS + SCSS | Tailwind 4.1.12, SCSS component styles |
| Supabase + PostgreSQL | @supabase/supabase-js 2.118.0, 14 SQL migrations |
| Auth + RLS/RBAC | Supabase Auth client + salon_members RLS + private.has_role |
| Test tooling | Vitest 5.0.5 (ng test), Playwright 1.64.1 (test:browser), PGlite 0.5.11 (test:db) |
| Expected npm script `lint` / `test:e2e` | Not present in package.json |

Differences: no lint tooling, no `test:e2e` alias, no axe-core, no CI configuration.

## 2. Stage execution

| Stage | Status | Evidence |
|---|---|---|
| 1 Environment & repository discovery | COMPLETED | git/main, c366738, versions above |
| 2 Requirements traceability (195 IDs) | COMPLETED | DADHICUTING_REQUIREMENTS_TRACEABILITY.csv |
| 3 Build & static analysis | COMPLETED (partial) | AUDIT-BUILD.log, AUDIT-UNIT.log; lint blocked; npm audit prod 0 vulns |
| 4 Runtime application testing | PARTIAL | AUDIT-BROWSER.log (fixture API); live hosted blocked |
| 5 Individual feature testing | PARTIAL | 195 classified; 5 blocked; 20 partial; 6 not implemented |
| 6 Database & backend verification | COMPLETED | AUDIT-DB.log 84/84 PASS |
| 7 Financial integrity | PARTIAL | Offline DB checks PASS (overpayment, idempotency, split, partial, reversal, day-lock); hosted writes blocked |
| 8 Security & authorization | PARTIAL | Offline RLS/RBAC PASS; hosted cross-tenant blocked |
| 9 Full E2E workflows | PARTIAL | 20/20 browser checks PASS; live-auth scenarios blocked |
| 10 UI/UX & responsive | COMPLETED | 18 screens × 7 viewports (320–1440) PASS |
| 11 Cross-browser | PARTIAL | Chromium/Edge only |
| 12 Accessibility | BLOCKED | axe-core not installed; keyboard dialog check PASS |
| 13 Performance | PARTIAL | Bundle sizes; no Core Web Vitals |

## 3. Feature classification

N = 195; W = 164; P = 20; F = 0; M = 6; B = 5; check 164+20+0+6+5 = 195 ✓

### WORKING (164)
All features not listed below are WORKING and backed by executed DB/browser/unit evidence recorded per module in DADHICUTING_FEATURE_STATUS.csv.

### PARTIALLY WORKING (20)
- **SALON-005** — Storage RLS policy and file-upload component exist; upload UI path never executed against a storage API (fixture lacks Storage endpoints).
- **DASH-003** — Monthly revenue exists only in Reports period filters; Dashboard shows today and last-7-days only.
- **DASH-004** — Dashboard "Customers" card shows today's completed visits, not total/unique customer count.
- **EMP-009** — Only active/archived toggle exists; no role/status filter.
- **CUST-011** — Customer profile shows lifetime spend and recent visits; no payment transaction history list.
- **SVC-010** — Column, Storage RLS policies and dialog upload/replace/remove UI exist and DB RLS checks pass; actual upload/signed-URL flow not executed in browser or hosted storage.
- **POS-003** — New customer creation exists in Customers screen but is not reachable from the POS customer selector.
- **POS-007** — RPC and DB accept per-item quantity (DB test with quantity 2 passes), but POS UI has no quantity control and store hardcodes quantity: 1.
- **BILL-009** — Payments list search matches customer/employee/reference only; invoice ID/number is not searchable.
- **BILL-012** — Print CSS and Print/Share buttons verified visible; Web Share/Clipboard fallbacks not executed on a real device/secure context.
- **EXP-009** — File-upload component supports expense PDF/image; upload path not executed against storage API (DB storage isolation test only).
- **EXP-012** — Expense list shows period total and CSV includes expenses figure; Reports screen does not display an expense report section.
- **CLOSE-001** — Closing date input is read-only; only the current business date can be closed, no date selection for another day.
- **REP-005** — Expense total is included in report_summary/CSV, but Reports screen shows no expense report section.
- **REP-006** — Revenue/visits shown; payment-method totals exist only in CSV output, no payment report view.
- **REP-010** — Reports shows total customer visits only; no per-customer report view.
- **REP-011** — Payment method breakdown is present in CSV export only; not displayed on Reports screen.
- **ROLE-008** — UI hides controls via canManage/canOperate and server RLS denies actions (DB verified); component-level hiding was not exercised in a browser session with a non-owner account.
- **SET-007** — Profile name/mobile save works; theme and notification signals are local only and not shown/persisted.
- **SET-009** — Salon profile fields, date format and receipt preferences persist (DB/browser); language toggle in Settings is local-only and resets on reload unless saved via Salon Profile.

### NOT IMPLEMENTED (6)
- **DASH-006** — No employee count metric is rendered on the Dashboard.
- **DASH-011** — Dashboard has no date filter (fixed to today + last 7 days); date filters exist only in Reports.
- **EMP-010** — Employee list renders all filtered rows; no pagination UI or query.
- **CUST-012** — No per-customer outstanding balance is displayed in customer profile/list; outstanding exists only in payments/reports.
- **EXP-011** — Expenses list has category/date filters but no text search input.
- **SET-004** — Currency is hardcoded to INR in salon mappers/model; no currency column or settings control.

### BLOCKED / UNVERIFIED (5)
- **AUTH-001** — Live Supabase Auth signup flow not executed (no authorized credentials); DB harness tests provision_salon/create_my_salon only. UI signup form exists.
- **AUTH-004** — Password reset against Supabase Auth not executed (no credentials); code path present in AuthService.resetPassword and login reset dialog.
- **AUTH-005** — OTP password recovery not executed (no credentials/SMS provider); code path present (sendEmailOtp/verifyEmailOtp/sendMobileOtp/verifyMobileOtp/updatePassword).
- **AUTH-007** — Session-expiration redirect implemented in app effect but never asserted in any executed test; live expiry not simulated.
- **AUTH-010** — Invalid-credential path never executed (browser fixture always returns a session); live wrong-password test blocked by missing credentials.

### NOT WORKING (0)
None observed in executed suites.

## 4. Module-wise summary

| No. | Module | Total Features | Working | Partial | Not Working | Not Implemented | Blocked | Completion % | Module Status |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Authentication | 11 | 6 | 0 | 0 | 0 | 5 | 54.55% | Partially working |
| 2 | Salon Profile | 10 | 9 | 1 | 0 | 0 | 0 | 90.00% | Partially working |
| 3 | Dashboard | 13 | 9 | 2 | 0 | 2 | 0 | 69.23% | Partially working |
| 4 | Employee Management | 12 | 10 | 1 | 0 | 1 | 0 | 83.33% | Partially working |
| 5 | Customer Management | 12 | 10 | 1 | 0 | 1 | 0 | 83.33% | Partially working |
| 6 | Service Categories | 7 | 7 | 0 | 0 | 0 | 0 | 100.00% | Fully working |
| 7 | Service Management | 13 | 12 | 1 | 0 | 0 | 0 | 92.31% | Partially working |
| 8 | POS and Service Entry | 14 | 12 | 2 | 0 | 0 | 0 | 85.71% | Partially working |
| 9 | Billing | 13 | 11 | 2 | 0 | 0 | 0 | 84.62% | Partially working |
| 10 | Payment Management | 14 | 14 | 0 | 0 | 0 | 0 | 100.00% | Fully working |
| 11 | Pending Payments | 10 | 10 | 0 | 0 | 0 | 0 | 100.00% | Fully working |
| 12 | Expense Management | 13 | 10 | 2 | 0 | 1 | 0 | 76.92% | Partially working |
| 13 | Daily Closing | 15 | 14 | 1 | 0 | 0 | 0 | 93.33% | Partially working |
| 14 | Reports and Analytics | 15 | 11 | 4 | 0 | 0 | 0 | 73.33% | Partially working |
| 15 | Role Management | 13 | 12 | 1 | 0 | 0 | 0 | 92.31% | Partially working |
| 16 | Settings | 10 | 7 | 2 | 0 | 1 | 0 | 70.00% | Partially working |
| **Total** | **195** | **164** | **20** | **0** | **6** | **5** | **84.10%** | **Partially working** |

## 5. Metrics

- Verified MVP Completion % = (W / N) × 100 = 84.10%
- Implementation Presence % = (W + P + F) / N × 100 = 94.36%
- Feature Verification Coverage % = (N − B) / N × 100 = 97.44%
- Blocked Feature % = B / N × 100 = 2.56%
- Weighted Progress % = ((W + 0.5 × P) / N) × 100 = 89.23% (estimate only)

## 6. What is required for 100% completion

1. Execute live Auth flows on a hosted test project and record evidence for AUTH-001/004/005/007/010.
2. Close the 20 partial features and implement the 6 missing features.
3. Execute hosted storage upload/signed-URL checks.
4. Re-run all suites and this audit against the fixed revision.
