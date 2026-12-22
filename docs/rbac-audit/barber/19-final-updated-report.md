# Final updated Employee / Barber RBAC report

Audit date: 2026-12-21, Asia/Calcutta. Baseline: e3c2b15.

**Evidence boundary:** PASS/FAIL/PARTIAL refer only to the cited repository-source, disposable PGlite or intercepted-browser scope. Actual Supabase Auth, HTTP API authorization, deployed RLS and Edge functions remain BLOCKED. No production accounts, schemas or data were changed. No tests bypassed real authentication; SQL identities and Auth responses were synthetic fixtures.

**Final security verdict: NOT SECURE.**

The tested repository implementation permits cross-employee financial disclosure and unauthorized operation scope under ordinary owner-granted record_services/manage_appointments capabilities. Isolated SQL successfully created a colleague transaction, applied an unauthorized discount and collected a colleague payment; Playwright rendered the colleague invoice from those policy-filtered responses. These are release-blocking authorization defects. No cross-salon violation or owner-role acquisition was reproduced. The hosted deployment was not assessed, and this verdict is not a claim that production was exploited.

| Execution | Passed | Failed | Meaning |
|---|---|---|---|
| Targeted offline migration assertions | 40 | 18 | Actual PGlite SQL with unchanged repository migrations and synthetic Auth/Storage |
| Targeted Playwright assertions | 54 | 32 | Actual built Angular app; synthetic Auth and offline SQL response fixtures |
| Existing database suite | 84 | 0 | Regression baseline, separate disposable PGlite database |
| Existing unit suite | 69 | 0 | 44 test files; not end-to-end authorization proof |

Total applicable permission assessments: **101**. No non-applicable exclusions.

| Status | Count |
|---|---|
| PASS | 31 |
| FAIL | 11 |
| PARTIAL | 39 |
| NOT IMPLEMENTED | 8 |
| BLOCKED | 12 |
| NOT TESTED | 0 |
| NOT APPLICABLE | 0 |

**Verified RBAC Compliance: 31/101 × 100 = 30.69%**.

**Permission Verification Coverage: (31+11+39)/101 × 100 = 80.2%**.

These metrics describe the available local assessment, not deployed assurance. Raw assertions, viewport repeats and baseline unit tests are not added to this denominator. Actions, UI presentation, optional configuration and live integration have separate explicit IDs; unique defects are counted separately. Blocked and missing items remain in the denominator.

## Module-wise summary

| Module | Total tests | Passed | Failed | Partial | Missing | Blocked | Not tested |
|---|---|---|---|---|---|---|---|
| Authentication | 12 | 0 | 0 | 7 | 0 | 5 | 0 |
| Employee Management | 3 | 2 | 0 | 1 | 0 | 0 | 0 |
| Application Settings | 3 | 1 | 0 | 2 | 0 | 0 | 0 |
| POS / Service Entry | 14 | 6 | 5 | 2 | 0 | 1 | 0 |
| Billing | 2 | 0 | 0 | 2 | 0 | 0 | 0 |
| Payment Management | 2 | 1 | 1 | 0 | 0 | 0 | 0 |
| Pending Payments | 1 | 0 | 0 | 1 | 0 | 0 | 0 |
| Customer Management | 4 | 1 | 2 | 1 | 0 | 0 | 0 |
| Service Management | 4 | 3 | 0 | 1 | 0 | 0 | 0 |
| Reports & Analytics | 3 | 0 | 0 | 3 | 0 | 0 | 0 |
| Dashboard | 16 | 5 | 2 | 9 | 0 | 0 | 0 |
| Expense Management | 2 | 2 | 0 | 0 | 0 | 0 | 0 |
| Appointments | 3 | 1 | 0 | 2 | 0 | 0 | 0 |
| Audit & Activity Logs | 1 | 1 | 0 | 0 | 0 | 0 | 0 |
| Salon Profile | 1 | 0 | 0 | 1 | 0 | 0 | 0 |
| Service Categories | 1 | 1 | 0 | 0 | 0 | 0 | 0 |
| Configurable Permissions | 11 | 1 | 0 | 2 | 8 | 0 | 0 |
| Navigation | 6 | 1 | 1 | 4 | 0 | 0 | 0 |
| Data Isolation | 6 | 5 | 0 | 1 | 0 | 0 | 0 |
| Environment Verification | 6 | 0 | 0 | 0 | 0 | 6 | 0 |

## Security findings summary

| Finding category | Unique defect count | Defect IDs |
|---|---|---|
| Unauthorized access | 8 | BAR-03, BAR-04, BAR-05, BAR-06, BAR-07, BAR-10, BAR-12, BAR-15 |
| Missing authorized access | 6 | BAR-01, BAR-02, BAR-08, BAR-09, BAR-13, BAR-14 |
| Data leakage | 2 | BAR-03, BAR-07 |
| Cross-employee access violations | 4 | BAR-03, BAR-04, BAR-06, BAR-07 |
| Cross-salon access violations | 0 | None reproduced; live testing blocked |
| Missing backend authorization | 4 | BAR-04, BAR-05, BAR-06, BAR-12 |
| Missing database access controls | 2 | BAR-03, BAR-07 |
| Privilege escalation issues (operation-scope escalation, not role acquisition) | 2 | BAR-04, BAR-06 |

There are 17 unique defects. Category counts overlap as documented in the executive summary; they must not be summed. No production role elevation or cross-salon compromise is claimed.

## Update to prior audit

Prior `docs/audit/DADHICUTING_BUG_REPORT.md` BUG-ROLE-001 recorded that a granted employee could not open POS. This remains reproducible (BAR-02). The present audit adds actual offline cross-employee read/write evidence, receipt inaccuracies, capability readback failures and suspension-routing behavior. The older statement that no privilege escalation was observed remains historical to that run; it does not cover the operation-scope escalation reproduced here. `docs/backend-integration-report.md` and `docs/supabase-setup.md` describe the older employee read-only role; the proposed self-service matrix differs and is not silently rewritten.

## Delivered artifacts

Nineteen reports, permission-results.json, access-matrix.csv, reproducible audit scripts, synthetic RLS response fixtures, screenshots, traces, sanitized execution logs, and environment/provenance records. Changes are limited to audit tests/documentation/evidence plus a linked historical audit addendum. Existing application and database files are unchanged. No commit or push was made.

## Remaining verification

Actual authentication and deployed database/API authorization are BLOCKED until isolated Supabase is available. See [blocked scope](17-blocked-and-untested-permissions.md). The local tests were executed; this is not a test plan-only deliverable. Release remains blocked by the reproduced authorization defects, not merely by the missing environment.
