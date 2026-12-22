# Employee / Barber RBAC: updated status report after fixes

Report date: 2026-12-22, Asia/Calcutta.
Baseline: historical audit `19-final-updated-report.md` (2026-12-21).

**Updated status: All 11 previously failed assessments, all 39 previously partial assessments, 6 of the 12 blocked assessments, and the 8 previously not implemented configurable options now pass local tests (2026-12-22). Overall security verification remains incomplete.**

## Permission assessment totals

| Permission assessment | Previous | Updated* |
|---|---|---|
| Passed | 31 | 95 |
| Failed | 11 | 0 |
| Partially working | 39 | 0 |
| Not implemented | 8 | 0 |
| Blocked | 12 | 6 |
| Total | 101 | 101 |

\* This table carries forward the untouched assessments and merges the local results of the 11 failed-row fixes, the 39-row reassessment (`23-partial-reassessment.md`, plus the SES07 re-run below), local checks for 6 previously blocked rows (`evidence/blocked-20261222/`), and local checks for the 8 previously not implemented configurable rows (`evidence/configurable-20261222/`, migration `202612220003_configurable_employee_options.sql`). It is not a fresh audit of all 101 items. All reassessed rows remain BLOCKED for live verification, and the remaining 6 BLOCKED rows (LIVE01–LIVE06) need an isolated hosted Supabase environment.

- Verified local RBAC pass percentage: **94.06%** (95/101), up from **30.69%** (31/101).
- No assessment remains NOT IMPLEMENTED. The 8 previously not implemented rows (CFG01, CFG02, CFG03, CFG05, CFG06, CFG07, CFG08, CFG09) now pass local SQL and browser tests; see the section below.
- Of the 39 previously PARTIAL rows, 38 passed the local reassessment (`23-partial-reassessment.md`). The last row, SES07, passed a new local two-tab browser test on 2026-12-22 (3/3 modes).
- Of the 12 BLOCKED rows, 6 now pass local tests (ACT01, ACT03, POS07, SES01, SES02, SES04). The 6 LIVE rows (LIVE01–LIVE06) remain BLOCKED for live hosted verification.

## What changed

The 11 FAIL rows from the historical audit now have passing local remediation tests. Historical evidence files are unchanged; new evidence is in `evidence/remediation-20261222/`.

| ID | Assessment | Previous | Updated | Local evidence |
|---|---|---|---|---|
| ACT07 | Create own transaction | FAIL | PASS | SQL `ACT07`; browser `*-ACT19-ACT07` |
| ACT15 | Record own transaction payment | FAIL | PASS | SQL `ACT15`; browser `*-ACT15-POS06` |
| ACT17 | Apply discounts | FAIL | PASS (fixed denial) | SQL `ACT17`; browser `*-DASH09-POS02` (no discount input) |
| ACT19 | Create customer | FAIL | PASS | SQL `ACT19`, `PRIVILEGES`; browser `*-ACT19-ACT07` |
| ACT20 | Select existing customer | FAIL | PASS | SQL `ACT20`, `CUSTOMER-GRANTS`; browser `*-ACT20` |
| DASH03 | Today transactions count | FAIL | PASS | SQL `DASH03`; browser `*-DASH03` |
| DASH09 | Quick service entry | FAIL | PASS | Browser `*-DASH09-POS02`; SQL `ACT07`, `ISOLATION` |
| POS02 | Automatic employee selection locked to identity | FAIL | PASS | SQL `POS02`, `ISOLATION`; browser `*-DASH09-POS02` |
| POS04 | Transaction ownership derives from identity | FAIL | PASS | SQL `POS04`, `ACT07`; browser `*-ACT19-ACT07` |
| POS06 | Complete employee save/payment/receipt workflow | FAIL | PASS | Browser `*-ACT15-POS06`; SQL `ACT15`, `ISOLATION` |
| NAV01 | Expected seven-item employee navigation | FAIL | PASS | Browser `*-NAV01`, `*-personal-routes`, `*-logout` |

Fixes delivered:

- Cross-employee access restrictions are enforced by the server. Colleague and cross-salon reads/writes are rejected or return no rows.
- Employee service-entry and payment workflows work for own work only. A payment of 70 on a 200 invoice leaves 130 outstanding. Paying the rest settles it.
- Receipt paid and balance amounts now use real non-voided payments only.
- Transaction counts on the dashboard are correct.
- Personal navigation, own profile, own performance, and route restrictions work for desktop and mobile.
- Employee discounts are off by default (server rejects nonzero employee discounts; the POS screen hides the discount input). They are now owner-configurable through the opt-in `apply_discounts` and `max_discount` options; see the configurable options section below.

## Configurable employee options implemented (8 rows)

Migration `supabase/migrations/202612220003_configurable_employee_options.sql` implements the 8 previously excluded rows as additive, owner-granted options (off by default). Existing role behavior and old 5 capability keys remain unchanged. Evidence: `evidence/configurable-20261222/database-results.json` (8/8 local SQL tests) and `evidence/configurable-20261222/browser-results.json` (built Angular UI + intercepted PGlite fixture).

| ID | Option | Previous | Updated | Local checks |
|---|---|---|---|---|
| CFG01 | Apply discounts | NOT IMPLEMENTED | PASS (local) | SQL `CFG01-CFG02`; browser `*-CFG01-CFG02-discount` (discount input gated and saved) |
| CFG02 | Maximum discount limit | NOT IMPLEMENTED | PASS (local) | SQL `CFG01-CFG02`; browser `*-CFG01-CFG02-discount` (owner-set ₹50 limit, ₹30 accepted, over-limit rejected) |
| CFG03 | Collect pending payments | NOT IMPLEMENTED | PASS (local) | SQL `CFG03`; browser `*-CFG03-pending` (limited same-salon list, colleague invoice collected to ₹150) |
| CFG05 | View own commission | NOT IMPLEMENTED | PASS (local) | SQL `CFG05`; browser `*-CFG05-commission` (commission tile shows 10% and values) |
| CFG06 | View own history | NOT IMPLEMENTED | PASS (local) | SQL `CFG06`; browser `*-CFG06-history` (earlier own entry hidden, then visible after grant) |
| CFG07 | Share receipts | NOT IMPLEMENTED | PASS (local) | SQL `CFG07`; browser `*-CFG07-share` (Share Receipt button hidden, then visible after grant) |
| CFG08 | Request corrections | NOT IMPLEMENTED | PASS (local) | SQL `CFG08`; browser `*-CFG08-correction` (request sent and pending; owner/manager review RPC tested in SQL) |
| CFG09 | View other employees' availability | NOT IMPLEMENTED | PASS (local) | SQL `CFG09`; browser `*-CFG09-availability` (team availability shows busy slot without customer name) |

Option behavior and limits:

- Employee discounts need `apply_discounts` and an owner-set `max_discount` limit. The server checks the limit in `create_service_entry`; the POS screen shows the limit hint.
- `collect_pending_payments` exposes only a limited same-salon pending-invoice projection (`employee_pending_invoices`) and allows payment collection on those completed invoices. `record_services` alone still denies colleague payment.
- `view_own_history` gates own history: without it, restrictive RLS policies limit employees to their own transactions for today's salon business date (including `employee_invoice_customers`).
- `view_own_commission` gates the `employee_commission_summary` RPC (rate, sales, commission). Residual limitation: the raw `employees.commission_rate` column remains readable on the employee's own employee row; column-level hiding was not added.
- `share_receipts` is a UI control: without the grant the Share Receipt button is hidden; there is no server-side receipt-sharing endpoint.
- `request_corrections` adds the `correction_requests` table and `request_transaction_correction` / `review_transaction_correction` RPCs with RLS, notifications, audit logs, and owner/manager review.
- `view_other_availability` gates the `employee_team_availability` RPC, which returns only busy slots for other active employees (no customer identity or notes), limited to today-1 through today+30.
- All 8 rows remain **BLOCKED for live hosted verification** (real hosted Auth/API authorization checks).

## Partial rows (39) and SES07 re-run

The 39 PARTIAL rows were reassessed locally in `23-partial-reassessment.md`: 38 local PASS, 1 local PARTIAL (SES07, Multiple browser tabs). The missing SES07 check was re-run with a two-tab test in all three browser modes (desktop, mobile, granted):

- Tab 2 restores the shared session from the same browser context and loads the dashboard.
- Logout in tab 2 moves tab 1 to `/auth/login` without a reload, and logout in tab 1 moves tab 2 to `/auth/login`.
- Reload after cross-tab logout keeps both tabs on `/auth/login`; direct `/dashboard` and `/payments` URLs stay blocked.

Result: desktop-SES07-tabs PASS, mobile-SES07-tabs PASS, granted-SES07-tabs PASS. Evidence: `evidence/ses07-20261222/browser-results.json`. All 39 rows still need live verification and remain BLOCKED for live/deployed checks.

## Blocked rows (12) and local re-test

The 12 BLOCKED rows are verification gaps, not code defects. Six of them were re-tested locally with the built Angular UI and intercepted Auth/API fixtures (`scripts/test-employee-browser.mjs`, evidence `evidence/blocked-20261222/browser-results.json`):

| ID | Check | Local result and evidence | Live status |
|---|---|---|---|
| ACT01 | Login | PASS: valid login loads the dashboard; reload keeps the session (`*-login`, `*-ACT01-ACT03-login-password`) | BLOCKED (real Supabase login) |
| ACT03 | Change own password | PASS: profile password form rejects a short password and saves a valid one; DB password change recorded (`*-ACT01-ACT03-login-password`) | BLOCKED (real Auth password update) |
| POS07 | Own history and dashboard refresh after employee submission | PASS: after employee save and payment, Back to Payments shows the Browser customer payment and the dashboard shows the updated revenue and recent transaction without restarting the app (`*-POS07`) | BLOCKED (real hosted flow) |
| SES01 | Invalid credential rejection | PASS: wrong password shows "Invalid login credentials", stays on `/auth/login`, and stores no session (`*-SES01-invalid-login`) | BLOCKED (real Auth rejection) |
| SES02 | Password reset and recovery | PASS: mobile OTP send, email OTP send, code verify, new password update, and signed-out end state (`*-SES02-recovery`) | BLOCKED (real email/SMS delivery) |
| SES04 | Session expiration and refresh | PASS: expired stored session refreshes via refresh token and stays signed in; revoked refresh token moves to login and blocks `/dashboard` (`*-SES04-refresh`) | BLOCKED (real Auth token clock) |

Remaining BLOCKED (LIVE01–LIVE06): real Supabase login and token validation, authenticated HTTP/RPC authorization and no-change checks, deployed schema/RLS/grant parity, owner Edge provisioning/reset/revoke, live permission changes and audit visibility, and cross-salon hosted isolation with six accounts. These need an isolated non-production Supabase project with dedicated test accounts. Docker/Podman is not available for a local stack, and the linked hosted project is not confirmed non-production. No hosted account or data was changed.

## Regression results for this fix set

| Check | Result |
|---|---|
| `npm run test:employee:config` (new) | 8/8 passed (SQL tests for CFG01/02/03/05/06/07/08/09) |
| `npm run test:employee:browser` | 99/99 passed; 0 page errors (desktop, mobile, granted; includes 7 new configurable-option browser tests per mode) |
| `npm run test:employee:db` | 18/18 passed |
| `npm run test:db` | 84 passed |
| `node scripts/test-employee-partial.mjs` | 14/14 passed |
| `npx ng build` | Passed |

Detailed fix record: `21-remediation-update.md`, `21-remediation-results.md`. Failed-row mapping: `evidence/remediation-20261222/failed-11-results.json`. Configurable-option evidence: `evidence/configurable-20261222/database-results.json`, `evidence/configurable-20261222/browser-results.json`.

## Limits and remaining risk

- These 95 PASS results are **local** results only. They use disposable PGlite SQL with synthetic identity claims, and the built Angular UI with intercepted database-backed responses and synthetic Auth.
- Full live Supabase authentication and deployed end-to-end authorization remain **unverified** (BLOCKED 6 rows: LIVE01–LIVE06 unchanged). Hosted read-only API checks are recorded in `21-remediation-results.md`; they do not replace isolated live accounts, real Auth sessions, or deployed RLS parity. All 39 reassessed rows and the 6 locally re-tested rows also remain BLOCKED for live verification.
- The 39 reassessed rows, the 6 locally re-tested blocked rows, and the 8 configurable-option rows were merged into the totals after their local checks passed. Their evidence is `23-partial-reassessment.md`, `evidence/ses07-20261222/`, `evidence/blocked-20261222/` and `evidence/configurable-20261222/`.
- Configurable-option residual limits: `share_receipts` is UI-gated only; the employee's own `employees.commission_rate` column remains readable. Migration `202612220003_configurable_employee_options.sql` was applied to the hosted project `qtsvejbzvdizavoevnoi` on 2026-12-22 (remote migration history matches local); no hosted data or accounts were changed.
- The original 17-defect total has not been reassessed. A passing assessment does not mean every defect is resolved.
- Not verified live: real Supabase login, invalid password rejection, password reset/change delivery, token expiry/refresh, multi-tab session behavior with real Auth sessions (SES07), manual browser print dialog, and live grant propagation.
- This report is not a security certification. Release decisions still depend on completing live verification and reviewing remaining BLOCKED rows.

## Related reports

- Historical baseline: `19-final-updated-report.md`
- Failed-row remediation: `21-remediation-update.md`, `21-remediation-results.md`
- Partial-row reassessment: `23-partial-reassessment.md`
- Issue/defect list: `07-unauthorized-access-report.md`, `08-missing-access-report.md`, `09-failed-permissions.md`
