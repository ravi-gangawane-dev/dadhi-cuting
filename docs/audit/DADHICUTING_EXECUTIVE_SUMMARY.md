# DadhiCuting — current working-tree audit

Audit finalized 2026-12-19T18:14:26.024Z (UTC; local zone Asia/Calcutta). Repository main, HEAD c3667384e4e251a8924704a824110851d05e4ec6, **dirty working tree** identified by [238-file SHA-256 manifest](evidence/resume-20261219/snapshot.json) and [final hash verification](evidence/resume-20261219/revision-validation.json). Evidence from the original clean revision and previous reports is historical; current conclusions use CURRENT-* logs and resume-20261219 evidence. Prior reports are preserved in [prior-reports](evidence/resume-20261219/prior-reports/). Do not combine their counts with this audit.

Audit only: no product logic/schema changes, hosted business writes, deployments, dependency installation, commits or pushes were performed during this audit. Existing user changes were preserved.

Live-harness limitation: the conservative POST allowlist also blocked a read-only storage signed-URL request. The resulting “Failed to fetch” message on the salon profile screenshot is a harness artifact, not a confirmed product defect. Logo rendering/storage remains unverified. Path-only page assertions do not prove error-free page functionality; failed HTTP responses are reported separately, and aborted requests are visible in CURRENT-LIVE.log rather than the HTTP response inventory.

**NOT READY FOR PRODUCTION.** Hosted authentication works; the current frontend and hosted schema are incompatible, and partial-payment receipts misstate money received. Local build/SQL/browser successes do not establish hosted MVP completion.

16 modules have operational code or isolated behavior; **0 fully working, 16 partially working, 0 wholly not working, 0 wholly absent, 0 wholly blocked**. This module classification does not mean every feature works.

Features: **195 = 8 working + 25 partial + 11 not working + 9 not implemented + 142 blocked/unverified**. Verified completion **4.10%**; implementation presence under the requested formula **22.56%**; complete applicable feature verification **8.72%** (17/195); blocked features **72.82%**. Weighted estimate 10.51%, not verified completion.

Tests: **519 planned records; 343 executed; 281 passed; 62 failed; 176 blocked; 0 not executed; 0 not applicable**. Execution coverage **66.09%**; pass rate **81.92%**. Records include explicitly labelled acceptance reviews, suite records and runtime cases; these are not all independent browser scenarios. Overlapping evidence is linked, not claimed as additional runtime coverage.

Defects: **0 confirmed critical; 4 high; 14 medium; 1 low** (19 distinct findings). Upstream npm critical package severity is separately reported; no financial database corruption, tenant leak or exploit was demonstrated.

| No. | Module | Total | Working | Partial | Not working | Missing | Blocked | Completion | Module status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Authentication | 11 | 7 | 0 | 0 | 0 | 4 | 63.64% | PARTIALLY WORKING |
| 2 | Salon Profile | 10 | 1 | 0 | 0 | 0 | 9 | 10.00% | PARTIALLY WORKING |
| 3 | Dashboard | 13 | 0 | 1 | 0 | 3 | 9 | 0.00% | PARTIALLY WORKING |
| 4 | Employee Management | 12 | 0 | 0 | 0 | 1 | 11 | 0.00% | PARTIALLY WORKING |
| 5 | Customer Management | 12 | 0 | 1 | 4 | 2 | 5 | 0.00% | PARTIALLY WORKING |
| 6 | Service Categories | 7 | 0 | 0 | 0 | 0 | 7 | 0.00% | PARTIALLY WORKING |
| 7 | Service Management | 13 | 0 | 0 | 4 | 0 | 9 | 0.00% | PARTIALLY WORKING |
| 8 | POS and Service Entry | 14 | 0 | 1 | 0 | 1 | 12 | 0.00% | PARTIALLY WORKING |
| 9 | Billing | 13 | 0 | 6 | 1 | 0 | 6 | 0.00% | PARTIALLY WORKING |
| 10 | Payment Management | 14 | 0 | 1 | 0 | 0 | 13 | 0.00% | PARTIALLY WORKING |
| 11 | Pending Payments | 10 | 0 | 1 | 0 | 0 | 9 | 0.00% | PARTIALLY WORKING |
| 12 | Expense Management | 13 | 0 | 1 | 0 | 1 | 11 | 0.00% | PARTIALLY WORKING |
| 13 | Daily Closing | 15 | 0 | 3 | 0 | 0 | 12 | 0.00% | PARTIALLY WORKING |
| 14 | Reports and Analytics | 15 | 0 | 4 | 0 | 0 | 11 | 0.00% | PARTIALLY WORKING |
| 15 | Role Management | 13 | 0 | 3 | 0 | 0 | 10 | 0.00% | PARTIALLY WORKING |
| 16 | Settings | 10 | 0 | 3 | 2 | 1 | 4 | 0.00% | PARTIALLY WORKING |

## Top 10 priorities

1. **BUG-DEPLOY-001: Hosted schema is eight migrations behind the current frontend** — Review and apply all eight pending migrations to dedicated staging, then test compatibility and rollback/backup before an authorized production release.
2. **BUG-RECEIPT-001: Receipt counts unpaid balance as received money** — Sum actual non-voided receipts only; keep outstanding rows separate. Assert unpaid, partial, split, full and reversed receipts agree with database totals.
3. **BUG-ROLE-001: Frontend denies an employee granted record_services** — Resolve route and component access from the same server-enforced capabilities; test grant, revoke, refresh and direct navigation for every role.
4. **BUG-TOOLING-001: Dependency audit flags the development build chain** — Review npm advisory paths, remove the vulnerable version override when an approved compatible upgrade is available, update the lockfile and rerun build/unit/browser checks. Keep dev servers locally bound.
5. **BUG-LANGUAGE-001: Language toggle resets and translation coverage is incomplete** — Persist the agreed user/salon language preference, translate all required screens and test reload plus Marathi layout.
6. **BUG-SETTINGS-001: Language shortcut opens salon profile** — Point the shortcut at the correct accessible language control and verify navigation.
7. **BUG-POS-001: POS cannot enter quantities greater than one** — Add validated quantity controls and propagate quantities through preview, discount, persisted items and receipt; test boundaries and historical prices.
8. **BUG-POS-002: POS has no new-customer creation flow** — Provide an in-POS customer creation flow that preserves the bill draft, validates contact information and selects the persisted customer.
9. **BUG-BILL-001: Invoice search excludes identifiers and card filter is absent** — Include canonical/display invoice IDs in search and all recorded methods in filters; test split and pending entries.
10. **BUG-SHARE-001: Shared receipt URL requires staff login** — Provide an authorized shareable receipt artifact or an explicitly designed secure recipient flow; do not remove authentication from the staff route.

Metrics use unique baseline IDs and the canonical [feature CSV](DADHICUTING_FEATURE_STATUS.csv) and [test CSV](DADHICUTING_TEST_CASES.csv). Baseline remains exactly 195. Verification coverage counts only all-criteria WORKING cases and completed absence assessments (NOT IMPLEMENTED); failure diagnosis alone does not prove all other criteria. Every other feature retains incomplete verification. Thus verification coverage is not the 100% inventory-assessment coverage. The mandated implementation-presence formula excludes blocked features even when their code exists; it is a conservative classification metric, not a code-production estimate.

No blockers were converted to passes. Safe staging writes, non-empty financial reconciliation, separate hosted roles, auth delivery/expiry, real concurrency, backup restore, full accessibility and missing browser engines remain unverified.

Next: fix receipt accounting, validate the pending migrations in staging, align frontend permissions, then run all 25 real E2E lifecycles and close the remaining baseline gaps. See [release gates](DADHICUTING_RELEASE_READINESS.md), [defects](DADHICUTING_BUG_REPORT.md) and [remediation](DADHICUTING_REMEDIATION_PLAN.md).
