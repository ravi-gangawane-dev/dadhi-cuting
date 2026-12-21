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

Metrics use unique baseline IDs and the canonical [feature CSV](DADHICUTING_FEATURE_STATUS.csv) and [test CSV](DADHICUTING_TEST_CASES.csv). Baseline remains exactly 195. Verification coverage counts only all-criteria WORKING cases and completed absence assessments (NOT IMPLEMENTED); failure diagnosis alone does not prove all other criteria. Every other feature retains incomplete verification. Thus verification coverage is not the 100% inventory-assessment coverage. The mandated implementation-presence formula excludes blocked features even when their code exists; it is a conservative classification metric, not a code-production estimate.

No blockers were converted to passes. Safe staging writes, non-empty financial reconciliation, separate hosted roles, auth delivery/expiry, real concurrency, backup restore, full accessibility and missing browser engines remain unverified.

## Environment and architecture

Windows desktop; Node 22.22.3; npm 10.9.8; Angular core 22.2.3 / CLI 22.2.4; TypeScript 6.0.3; Supabase JS 2.118.0; Playwright 1.64.1; Vitest 5.0.5; PGlite 0.5.11; installed Tailwind 4.3.3 (package range ^4.1.12). Angular standalone lazy routes call SalonStoreService signals, SalonDataService, then Supabase RPC/table APIs. Financial RPCs and RLS are the server authority. Hosted Supabase is treated as production-like and business read-only.

## Commands

| Command | Exit | Duration ms | Evidence |
| --- | --- | --- | --- |
| npm audit --json | 1 | 5267 | evidence/CURRENT-AUDIT-ALL.log |
| npm audit --omit=dev --json | 0 | 2069 | evidence/CURRENT-AUDIT-PROD.log |
| node scripts/audit/browser-fixture.generated.mjs | 0 | 47545 | evidence/CURRENT-BROWSER.log |
| npm run build -- --configuration development --output-path tmp/audit-development-build | 0 | 11903 | evidence/CURRENT-BUILD-DEV.log |
| npm run build | 0 | 47050 | evidence/CURRENT-BUILD.log |
| node scripts/audit/database-extended.mjs | 0 | 5729 | evidence/CURRENT-DB-EXTENDED.log |
| npm run test:db | 0 | 5675 | evidence/CURRENT-DB.log |
| node scripts/audit/live-readonly.mjs | 0 | 58496 | evidence/CURRENT-LIVE.log |
| node scripts/audit/receipt.generated.mjs | 0 | 7742 | evidence/CURRENT-RECEIPT.log |
| npx --no-install tsc --noEmit -p tsconfig.app.json | 0 | 5967 | evidence/CURRENT-TYPES.log |
| npm test -- --watch=false | 0 | 50262 | evidence/CURRENT-UNIT.log |

Command exit 0 for collection harnesses does not mean every collected check passed. The targeted browser and hosted contract failures are retained individually. Unit suite: 44 files / 69 assertions; isolated base SQL: 84; extended SQL: 13; browser fixture: 20 numbered plus 2 standalone assertions. No lint command exists. No new dependencies installed.

## Core working flow and limits

Login → membership/salon resolution → dashboard. Catalog/customer/staff records feed POS → server-calculated invoice → recorded cash/UPI/card/split/partial receipt → remaining dues → expenses → server-calculated closing → report aggregates. This chain passes component portions in intercepted browser fixtures and real isolated PostgreSQL; a complete hosted chain is BLOCKED. UPI/card are manually recorded payment methods, not online gateway processing. Revenue is completed service value; collections are receipts; revenue less recorded expenses is operating surplus, not formal accounting profit.

Customer requests fail on the current hosted schema. Partial-payment receipt totals and shared URLs fail in browser fixtures. Capable employees are denied by frontend role checks. Missing UI features are explicitly documented. Source search/read failures caused by initially guessed paths were corrected through rg --files; no unavailable command was counted as passed.

## Static review boundaries

Build and TypeScript checks passed; route/guard/template and state-flow inspection was targeted, not a proof of no dead code, promise or subscription defects. Production code calls real Supabase; interception exists only in test scripts. Strict TypeScript and strictTemplates are not enabled as global policies. No CI workflow was found. Client credential exposure checks were limited to local source/build configuration; no comprehensive secret-history certification is claimed. See the security report.

All 195 rows have an evidence-supported assessment, including blockers. The complete feature-level details are in the CSVs, and every distinct confirmed gap has a remediation record.
