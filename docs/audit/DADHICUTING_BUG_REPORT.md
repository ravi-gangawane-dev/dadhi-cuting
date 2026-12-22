# DadhiCuting — current working-tree audit

> **Employee/Barber follow-up — 2026-12-21:** The dedicated [RBAC audit](../rbac-audit/barber/19-final-updated-report.md) retests BUG-ROLE-001 as BAR-02 and adds isolated cross-employee authorization findings. Its source, offline SQL and browser-fixture scope is separate from this historical audit; actual Supabase authentication and deployed API/RLS verification remain blocked. Do not combine the two audits' counts or treat either run as production verification.

Audit finalized 2026-12-19T18:14:26.024Z (UTC; local zone Asia/Calcutta). Repository main, HEAD c3667384e4e251a8924704a824110851d05e4ec6, **dirty working tree** identified by [238-file SHA-256 manifest](evidence/resume-20261219/snapshot.json) and [final hash verification](evidence/resume-20261219/revision-validation.json). Evidence from the original clean revision and previous reports is historical; current conclusions use CURRENT-* logs and resume-20261219 evidence. Prior reports are preserved in [prior-reports](evidence/resume-20261219/prior-reports/). Do not combine their counts with this audit.

Audit only: no product logic/schema changes, hosted business writes, deployments, dependency installation, commits or pushes were performed during this audit. Existing user changes were preserved.

Live-harness limitation: the conservative POST allowlist also blocked a read-only storage signed-URL request. The resulting “Failed to fetch” message on the salon profile screenshot is a harness artifact, not a confirmed product defect. Logo rendering/storage remains unverified. Path-only page assertions do not prove error-free page functionality; failed HTTP responses are reported separately, and aborted requests are visible in CURRENT-LIVE.log rather than the HTTP response inventory.

Confirmed findings: {"CRITICAL":0,"HIGH":4,"MEDIUM":14,"LOW":1}. Distinct root causes are counted once; schema symptoms share BUG-DEPLOY-001, and all affected Vite packages share BUG-TOOLING-001. Efforts are estimates, not measured implementation times.

## BUG-DEPLOY-001 — Hosted schema is eight migrations behind the current frontend

- Severity / priority: HIGH / P1. Reproducibility: observed in the saved run or source review; not a repeated-run reliability estimate.
- Requirements: CUST-002, CUST-005, CUST-006, CUST-007, SVC-001, SVC-004, SVC-009, SVC-010, SET-005, SET-008. Module: Customer Management, Service Management, Settings.
- Test IDs: SQL-CUSTOMER, SQL-SERVICE, FIX-006, FIX-017, FIX-020, LIVE-CONTRACT-CUSTOMERS, LIVE-CONTRACT-SERVICES, LIVE-CONTRACT-SALONS, DB-073, DB-074, DB-075, DB-076, DB-077, DB-078, DB-079, DB-080, DB-081, DB-082, DB-083, DB-084, AC-CUST-002, AC-CUST-005, AC-CUST-006, AC-CUST-007, AC-SVC-001, AC-SVC-004, AC-SVC-009, AC-SVC-010, AC-SET-005, AC-SET-008, E2E-005.
- Preconditions/data: current manifest; synthetic browser/SQL data or read-only hosted owner.
- Reproduction: Run read-only schema contract queries for the new columns; open /customers; compare applied migration versions with the 21 local files.
- Expected: Customer listing; Customer archiving; Customer search; Pagination; Service creation; Service editing; Service description; Service image; Date format configuration; Receipt preferences.
- Actual/root cause: Hosted SELECT contracts fail: customers.active, services.description/image_url and salons.date_format/receipt_preferences are absent. Customer list requests return HTTP 400. Local implementations pass isolated tests; hosted writes were not attempted. Service/settings failures are schema-contract failures, not observed mutation responses.
- Affected files: src/app/core/data-access/salon-data.service.ts:75; src/app/core/services/salon-store.service.ts:720; supabase/migrations/202612190001_customer_archiving.sql:1.
- Database/API impact: Hosted schema contract and customer HTTP requests fail.
- Evidence: [evidence/resume-20261219/live-tests.json](evidence/resume-20261219/live-tests.json); [evidence/current-live-schema.json](evidence/current-live-schema.json).
- Recommended solution / acceptance: Review and apply all eight pending migrations to dedicated staging, then test compatibility and rollback/backup before an authorized production release.
- Regression: rerun linked cases, require previously failing criteria to pass, and verify persistence/authorization in dedicated staging when applicable.
- Estimated effort: 1–2 days plus release approval.

## BUG-RECEIPT-001 — Receipt counts unpaid balance as received money

- Severity / priority: HIGH / P1. Reproducibility: observed in the saved run or source review; not a repeated-run reliability estimate.
- Requirements: BILL-003, BILL-007, BILL-011, PAY-007, DUE-004. Module: Billing, Payment Management, Pending Payments.
- Test IDs: SQL-INVOICE, SQL-PAYMENTS, FIX-008, FIX-018, RECEIPT-PAID, RECEIPT-BALANCE, AC-BILL-003, AC-BILL-007, AC-BILL-011, AC-PAY-007, AC-DUE-004, E2E-011.
- Preconditions/data: current manifest; synthetic browser/SQL data or read-only hosted owner.
- Reproduction: Create INR 200 invoice in the isolated fixture, record INR 50 cash, open /receipts/:id, inspect Paid and Balance.
- Expected: Invoice details; Accurate final totals; Receipt generation; Payment history; Remaining balance calculation.
- Actual/root cause: Synthetic invoice INR 200, actual cash received INR 50: receipt incorrectly shows Paid INR 200 and Balance INR 0. Pending INR 150 is a display-only payment row included in the sum. Database corruption is not demonstrated.
- Affected files: src/app/features/payments/receipt/receipt.component.ts:130; src/app/core/services/salon-store.service.ts:908; src/app/core/data-access/salon-mappers.ts:184.
- Database/API impact: Display summation is wrong; no corrupted persisted financial row demonstrated.
- Evidence: [evidence/resume-20261219/receipt-tests.json](evidence/resume-20261219/receipt-tests.json); [evidence/resume-20261219/receipt/RECEIPT-PARTIAL.png](evidence/resume-20261219/receipt/RECEIPT-PARTIAL.png); [evidence/resume-20261219/receipt/RECEIPT-trace.zip](evidence/resume-20261219/receipt/RECEIPT-trace.zip).
- Recommended solution / acceptance: Sum actual non-voided receipts only; keep outstanding rows separate. Assert unpaid, partial, split, full and reversed receipts agree with database totals.
- Regression: rerun linked cases, require previously failing criteria to pass, and verify persistence/authorization in dedicated staging when applicable.
- Estimated effort: 0.5–1 day.

## BUG-ROLE-001 — Frontend denies an employee granted record_services

- Severity / priority: HIGH / P1. Reproducibility: observed in the saved run or source review; not a repeated-run reliability estimate.
- Requirements: ROLE-006, ROLE-007, ROLE-008. Module: Role Management.
- Test IDs: UI-ROLE-CAPABILITY, AC-ROLE-006, AC-ROLE-007, AC-ROLE-008.
- Preconditions/data: current manifest; synthetic browser/SQL data or read-only hosted owner.
- Reproduction: Open the indicated route with synthetic data; exercise the named control; compare the actual result with the acceptance criteria.
- Expected: Permission management; Route-level authorization; Component-level authorization.
- Actual/root cause: Database capability grant passes isolated SQL; browser role guard redirects the granted employee from /services/new to /dashboard. Component canOperate also restricts by role. No privilege escalation was observed.
- Affected files: src/app/app.routes.ts:67; src/app/core/services/salon-store.service.ts:87.
- Database/API impact: See actual/root cause; do not infer hosted data corruption or privilege escalation from this finding.
- Evidence: [evidence/resume-20261219/additional-browser-tests.json](evidence/resume-20261219/additional-browser-tests.json).
- Recommended solution / acceptance: Resolve route and component access from the same server-enforced capabilities; test grant, revoke, refresh and direct navigation for every role.
- Regression: rerun linked cases, require previously failing criteria to pass, and verify persistence/authorization in dedicated staging when applicable.
- Estimated effort: 1–2 days.

## BUG-TOOLING-001 — Dependency audit flags the development build chain

- Severity / priority: HIGH / P1. Reproducibility: observed in the saved run or source review; not a repeated-run reliability estimate.
- Requirements: Cross-cutting release quality; no new baseline feature. Module: Cross-cutting.
- Test IDs: CURRENT-AUDIT-ALL / source review / performance evidence as applicable.
- Preconditions/data: current manifest; synthetic browser/SQL data or read-only hosted owner.
- Reproduction: Open the indicated route with synthetic data; exercise the named control; compare the actual result with the acceptance criteria.
- Expected: Release tooling and performance meet defined gates.
- Actual/root cause: npm audit reports seven affected packages: four critical and three moderate, including a shared Vite root advisory. npm audit --omit=dev reports zero. These package counts are not seven independent product vulnerabilities; exposure/exploitability was not tested.
- Affected files: package.json:43; package-lock.json:1.
- Database/API impact: See actual/root cause; do not infer hosted data corruption or privilege escalation from this finding.
- Evidence: [evidence/CURRENT-AUDIT-ALL.log](evidence/CURRENT-AUDIT-ALL.log).
- Recommended solution / acceptance: Review npm advisory paths, remove the vulnerable version override when an approved compatible upgrade is available, update the lockfile and rerun build/unit/browser checks. Keep dev servers locally bound.
- Regression: rerun linked cases, require previously failing criteria to pass, and verify persistence/authorization in dedicated staging when applicable.
- Estimated effort: 0.5–2 days.

## BUG-LANGUAGE-001 — Language toggle resets and translation coverage is incomplete

- Severity / priority: MEDIUM / P2. Reproducibility: observed in the saved run or source review; not a repeated-run reliability estimate.
- Requirements: SET-003, SET-009. Module: Settings.
- Test IDs: FIX-017, UI-LANGUAGE, AC-SET-003, AC-SET-009, E2E-021.
- Preconditions/data: current manifest; synthetic browser/SQL data or read-only hosted owner.
- Reproduction: Open the indicated route with synthetic data; exercise the named control; compare the actual result with the acceptance criteria.
- Expected: Marathi language; Settings persistence.
- Actual/root cause: Marathi can be selected but reload restores salon default; multiple feature templates contain English literals. Business-setting persistence is a separate operation.
- Affected files: src/app/core/services/salon-store.service.ts:245; src/app/features/settings/settings.component.ts:193; src/app/features/dashboard/dashboard.component.html:44.
- Database/API impact: See actual/root cause; do not infer hosted data corruption or privilege escalation from this finding.
- Evidence: [evidence/resume-20261219/additional-browser-tests.json](evidence/resume-20261219/additional-browser-tests.json).
- Recommended solution / acceptance: Persist the agreed user/salon language preference, translate all required screens and test reload plus Marathi layout.
- Regression: rerun linked cases, require previously failing criteria to pass, and verify persistence/authorization in dedicated staging when applicable.
- Estimated effort: 1–2 engineer-days.

## BUG-SETTINGS-001 — Language shortcut opens salon profile

- Severity / priority: MEDIUM / P2. Reproducibility: observed in the saved run or source review; not a repeated-run reliability estimate.
- Requirements: SET-007. Module: Settings.
- Test IDs: UI-LANGUAGE-LINK, AC-SET-007.
- Preconditions/data: current manifest; synthetic browser/SQL data or read-only hosted owner.
- Reproduction: Open the indicated route with synthetic data; exercise the named control; compare the actual result with the acceptance criteria.
- Expected: User preferences.
- Actual/root cause: Language shortcut routes to /settings/salon instead of the language controls. Other settings controls render.
- Affected files: src/app/features/settings/settings.component.ts:60.
- Database/API impact: See actual/root cause; do not infer hosted data corruption or privilege escalation from this finding.
- Evidence: [evidence/resume-20261219/additional-browser-tests.json](evidence/resume-20261219/additional-browser-tests.json).
- Recommended solution / acceptance: Point the shortcut at the correct accessible language control and verify navigation.
- Regression: rerun linked cases, require previously failing criteria to pass, and verify persistence/authorization in dedicated staging when applicable.
- Estimated effort: 0.25 day.

## BUG-POS-001 — POS cannot enter quantities greater than one

- Severity / priority: MEDIUM / P2. Reproducibility: observed in the saved run or source review; not a repeated-run reliability estimate.
- Requirements: POS-007, BILL-005. Module: POS and Service Entry, Billing.
- Test IDs: SQL-INVOICE, SQL-BOUNDARIES, UI-QUANTITY, AC-POS-007, AC-BILL-005.
- Preconditions/data: current manifest; synthetic browser/SQL data or read-only hosted owner.
- Reproduction: Open the indicated route with synthetic data; exercise the named control; compare the actual result with the acceptance criteria.
- Expected: Quantity management; Quantity calculation.
- Actual/root cause: Database supports quantity, but UI has no quantity control and service-entry payload sets quantity: 1. Unit quantity billing works in isolated workflows.
- Affected files: src/app/core/services/salon-store.service.ts:481.
- Database/API impact: See actual/root cause; do not infer hosted data corruption or privilege escalation from this finding.
- Evidence: [evidence/resume-20261219/additional-browser-tests.json](evidence/resume-20261219/additional-browser-tests.json).
- Recommended solution / acceptance: Add validated quantity controls and propagate quantities through preview, discount, persisted items and receipt; test boundaries and historical prices.
- Regression: rerun linked cases, require previously failing criteria to pass, and verify persistence/authorization in dedicated staging when applicable.
- Estimated effort: 1–2 days.

## BUG-POS-002 — POS has no new-customer creation flow

- Severity / priority: MEDIUM / P2. Reproducibility: observed in the saved run or source review; not a repeated-run reliability estimate.
- Requirements: POS-003. Module: POS and Service Entry.
- Test IDs: UI-POS-CUSTOMER, AC-POS-003.
- Preconditions/data: current manifest; synthetic browser/SQL data or read-only hosted owner.
- Reproduction: Open the indicated route with synthetic data; exercise the named control; compare the actual result with the acceptance criteria.
- Expected: New customer creation.
- Actual/root cause: POS selector offers walk-in and existing customers only. Separate customer creation does not fulfill in-POS creation.
- Affected files: src/app/features/services/add-service/add-service.component.html:1.
- Database/API impact: See actual/root cause; do not infer hosted data corruption or privilege escalation from this finding.
- Evidence: [evidence/resume-20261219/additional-browser-tests.json](evidence/resume-20261219/additional-browser-tests.json).
- Recommended solution / acceptance: Provide an in-POS customer creation flow that preserves the bill draft, validates contact information and selects the persisted customer.
- Regression: rerun linked cases, require previously failing criteria to pass, and verify persistence/authorization in dedicated staging when applicable.
- Estimated effort: 1–2 days.

## BUG-EMP-001 — Employee pagination is absent

- Severity / priority: MEDIUM / P2. Reproducibility: observed in the saved run or source review; not a repeated-run reliability estimate.
- Requirements: EMP-010. Module: Employee Management.
- Test IDs: UI-EMP-PAGING, AC-EMP-010.
- Preconditions/data: current manifest; synthetic browser/SQL data or read-only hosted owner.
- Reproduction: Open the indicated route with synthetic data; exercise the named control; compare the actual result with the acceptance criteria.
- Expected: Pagination.
- Actual/root cause: Employee list has no paging controls; broad store loading is not user-facing pagination.
- Affected files: src/app/features/employees/employees-list/employees-list.component.html:1.
- Database/API impact: See actual/root cause; do not infer hosted data corruption or privilege escalation from this finding.
- Evidence: [evidence/resume-20261219/additional-browser-tests.json](evidence/resume-20261219/additional-browser-tests.json).
- Recommended solution / acceptance: Implement bounded server paging with stable ordering and search/filter reset; verify multiple pages.
- Regression: rerun linked cases, require previously failing criteria to pass, and verify persistence/authorization in dedicated staging when applicable.
- Estimated effort: 1 day.

## BUG-EXP-001 — Expense text search is absent

- Severity / priority: MEDIUM / P2. Reproducibility: observed in the saved run or source review; not a repeated-run reliability estimate.
- Requirements: EXP-011. Module: Expense Management.
- Test IDs: UI-EXP-SEARCH, AC-EXP-011.
- Preconditions/data: current manifest; synthetic browser/SQL data or read-only hosted owner.
- Reproduction: Open the indicated route with synthetic data; exercise the named control; compare the actual result with the acceptance criteria.
- Expected: Expense search.
- Actual/root cause: Expense date/category filters exist but no text search is available.
- Affected files: src/app/features/expenses/expenses-list/expenses-list.component.html:1.
- Database/API impact: See actual/root cause; do not infer hosted data corruption or privilege escalation from this finding.
- Evidence: [evidence/resume-20261219/additional-browser-tests.json](evidence/resume-20261219/additional-browser-tests.json).
- Recommended solution / acceptance: Add text search with filter composition and clear empty/error states.
- Regression: rerun linked cases, require previously failing criteria to pass, and verify persistence/authorization in dedicated staging when applicable.
- Estimated effort: 0.5 day.

## BUG-BILL-001 — Invoice search excludes identifiers and card filter is absent

- Severity / priority: MEDIUM / P2. Reproducibility: observed in the saved run or source review; not a repeated-run reliability estimate.
- Requirements: BILL-009, BILL-010. Module: Billing.
- Test IDs: UI-INVOICE-SEARCH, AC-BILL-009, AC-BILL-010.
- Preconditions/data: current manifest; synthetic browser/SQL data or read-only hosted owner.
- Reproduction: Open the indicated route with synthetic data; exercise the named control; compare the actual result with the acceptance criteria.
- Expected: Invoice search; Invoice filtering.
- Actual/root cause: Search matches customer, employee and reference, not invoice ID. Method filters contain all/cash/upi/pending, not card.
- Affected files: src/app/features/payments/payments-list/payments-list.component.ts:23.
- Database/API impact: See actual/root cause; do not infer hosted data corruption or privilege escalation from this finding.
- Evidence: [evidence/resume-20261219/additional-browser-tests.json](evidence/resume-20261219/additional-browser-tests.json); [evidence/resume-20261219/source-review.json](evidence/resume-20261219/source-review.json).
- Recommended solution / acceptance: Include canonical/display invoice IDs in search and all recorded methods in filters; test split and pending entries.
- Regression: rerun linked cases, require previously failing criteria to pass, and verify persistence/authorization in dedicated staging when applicable.
- Estimated effort: 0.5–1 day.

## BUG-SHARE-001 — Shared receipt URL requires staff login

- Severity / priority: MEDIUM / P2. Reproducibility: observed in the saved run or source review; not a repeated-run reliability estimate.
- Requirements: BILL-012. Module: Billing.
- Test IDs: FIX-018, RECEIPT-SHARE, AC-BILL-012.
- Preconditions/data: current manifest; synthetic browser/SQL data or read-only hosted owner.
- Reproduction: Open the indicated route with synthetic data; exercise the named control; compare the actual result with the acceptance criteria.
- Expected: Receipt sharing.
- Actual/root cause: Share copies the current authenticated receipt URL. A signed-out recipient is redirected to login; on localhost it is also not remotely reachable. No public data leak is observed.
- Affected files: src/app/features/payments/receipt/receipt.component.ts:98; src/app/app.routes.ts:128.
- Database/API impact: See actual/root cause; do not infer hosted data corruption or privilege escalation from this finding.
- Evidence: [evidence/resume-20261219/receipt-tests.json](evidence/resume-20261219/receipt-tests.json); [evidence/resume-20261219/receipt/RECEIPT-trace.zip](evidence/resume-20261219/receipt/RECEIPT-trace.zip).
- Recommended solution / acceptance: Provide an authorized shareable receipt artifact or an explicitly designed secure recipient flow; do not remove authentication from the staff route.
- Regression: rerun linked cases, require previously failing criteria to pass, and verify persistence/authorization in dedicated staging when applicable.
- Estimated effort: 1–2 days.

## BUG-DASH-001 — Dashboard lacks required summaries and labels visits as customers

- Severity / priority: MEDIUM / P2. Reproducibility: observed in the saved run or source review; not a repeated-run reliability estimate.
- Requirements: DASH-003, DASH-006, DASH-011, DASH-004. Module: Dashboard.
- Test IDs: AC-DASH-003, AC-DASH-004, AC-DASH-006, AC-DASH-011.
- Preconditions/data: current manifest; synthetic browser/SQL data or read-only hosted owner.
- Reproduction: Open the indicated route with synthetic data; exercise the named control; compare the actual result with the acceptance criteria.
- Expected: Monthly revenue; Employee count; Date filters; Customer count.
- Actual/root cause: No monthly revenue, employee-count metric or dashboard date selector is rendered. Existing today/weekly summaries are separate features.
- Affected files: src/app/features/dashboard/dashboard.component.html:44.
- Database/API impact: See actual/root cause; do not infer hosted data corruption or privilege escalation from this finding.
- Evidence: [evidence/resume-20261219/source-review.json](evidence/resume-20261219/source-review.json).
- Recommended solution / acceptance: Add the three baseline summaries/filters and define distinct customers versus visits; reconcile repeated-customer scenarios.
- Regression: rerun linked cases, require previously failing criteria to pass, and verify persistence/authorization in dedicated staging when applicable.
- Estimated effort: 1–2 days.

## BUG-CUSTOMER-001 — Customer profile omits financial history and full service details

- Severity / priority: MEDIUM / P2. Reproducibility: observed in the saved run or source review; not a repeated-run reliability estimate.
- Requirements: CUST-011, CUST-012, CUST-010. Module: Customer Management.
- Test IDs: AC-CUST-010, AC-CUST-011, AC-CUST-012.
- Preconditions/data: current manifest; synthetic browser/SQL data or read-only hosted owner.
- Reproduction: Open the indicated route with synthetic data; exercise the named control; compare the actual result with the acceptance criteria.
- Expected: Payment history; Outstanding balance; Customer service history.
- Actual/root cause: Profile has visit count, spend and recent visits; no payment-history or outstanding-balance section.
- Affected files: src/app/features/customers/customer-profile/customer-profile.component.html:37.
- Database/API impact: See actual/root cause; do not infer hosted data corruption or privilege escalation from this finding.
- Evidence: [evidence/resume-20261219/source-review.json](evidence/resume-20261219/source-review.json).
- Recommended solution / acceptance: Add payment history and current outstanding totals; show every item of each visit and reconcile partial payments.
- Regression: rerun linked cases, require previously failing criteria to pass, and verify persistence/authorization in dedicated staging when applicable.
- Estimated effort: 1–2 days.

## BUG-REPORT-001 — Required report detail is incomplete on screen

- Severity / priority: MEDIUM / P2. Reproducibility: observed in the saved run or source review; not a repeated-run reliability estimate.
- Requirements: REP-005, REP-006, REP-010, REP-011, EXP-012. Module: Reports and Analytics, Expense Management.
- Test IDs: SQL-REPORT, AC-EXP-012, AC-REP-005, AC-REP-006, AC-REP-010, AC-REP-011, E2E-013.
- Preconditions/data: current manifest; synthetic browser/SQL data or read-only hosted owner.
- Reproduction: Open the indicated route with synthetic data; exercise the named control; compare the actual result with the acceptance criteria.
- Expected: Expense reports; Payment reports; Customer reports; Payment method breakdown; Expense report.
- Actual/root cause: Summary RPC/CSV carry expense and payment aggregates, but reports screen does not present expense or payment-method detail; customer report is a visit count. A downloaded CSV is not a complete customer report.
- Affected files: src/app/features/reports/reports.component.html:1; src/app/features/reports/reports.component.ts:1.
- Database/API impact: See actual/root cause; do not infer hosted data corruption or privilege escalation from this finding.
- Evidence: [evidence/resume-20261219/source-review.json](evidence/resume-20261219/source-review.json); [evidence/resume-20261219/report-fixture.csv](evidence/resume-20261219/report-fixture.csv).
- Recommended solution / acceptance: Expose the required expense/payment/method and customer report views, define aggregation semantics and reconcile each with non-empty staging records.
- Regression: rerun linked cases, require previously failing criteria to pass, and verify persistence/authorization in dedicated staging when applicable.
- Estimated effort: 2–3 days.

## BUG-CLOSE-001 — Closing date and adjustment scope do not meet the baseline

- Severity / priority: MEDIUM / P2. Reproducibility: observed in the saved run or source review; not a repeated-run reliability estimate.
- Requirements: CLOSE-001, CLOSE-007, CLOSE-015. Module: Daily Closing.
- Test IDs: FIX-010, DB-013, DB-014, DB-017, DB-029, AC-CLOSE-001, AC-CLOSE-007, AC-CLOSE-015.
- Preconditions/data: current manifest; synthetic browser/SQL data or read-only hosted owner.
- Reproduction: Open the indicated route with synthetic data; exercise the named control; compare the actual result with the acceptance criteria.
- Expected: Business date selection; Refund adjustments; Authorized adjustments and audit trail.
- Actual/root cause: Closing date is read-only today. Open-day reversal and audit exist; refund-ledger and authorized historical adjustment workflows are not established. Existing project policy restricts past-day changes, so resolve that conflict explicitly without silently removing baseline requirements.
- Affected files: src/app/features/daily-closing/daily-closing.component.html:3; src/app/core/services/salon-store.service.ts:844.
- Database/API impact: See actual/root cause; do not infer hosted data corruption or privilege escalation from this finding.
- Evidence: [evidence/resume-20261219/source-review.json](evidence/resume-20261219/source-review.json); [evidence/CURRENT-DB.log](evidence/CURRENT-DB.log).
- Recommended solution / acceptance: Agree allowable dates/refunds/corrections; implement only the approved controlled flow with server authorization, audit trail and closed-day regression coverage.
- Regression: rerun linked cases, require previously failing criteria to pass, and verify persistence/authorization in dedicated staging when applicable.
- Estimated effort: 2–4 days after scope decision.

## BUG-CURRENCY-001 — Currency configuration is absent

- Severity / priority: MEDIUM / P2. Reproducibility: observed in the saved run or source review; not a repeated-run reliability estimate.
- Requirements: SET-004. Module: Settings.
- Test IDs: AC-SET-004.
- Preconditions/data: current manifest; synthetic browser/SQL data or read-only hosted owner.
- Reproduction: Open the indicated route with synthetic data; exercise the named control; compare the actual result with the acceptance criteria.
- Expected: Currency configuration.
- Actual/root cause: INR formatting exists, but no currency setting/control can be established. Fixed INR display does not implement currency configuration.
- Affected files: src/app/features/settings/settings.component.html:1; src/app/features/dashboard/dashboard.component.html:50.
- Database/API impact: See actual/root cause; do not infer hosted data corruption or privilege escalation from this finding.
- Evidence: [evidence/resume-20261219/source-review.json](evidence/resume-20261219/source-review.json).
- Recommended solution / acceptance: Confirm allowed currencies under the baseline, add validated configuration and consistent formatting; do not imply foreign-exchange accounting.
- Regression: rerun linked cases, require previously failing criteria to pass, and verify persistence/authorization in dedicated staging when applicable.
- Estimated effort: 1 day.

## BUG-PERF-001 — Single-run page measurements exceed reference targets

- Severity / priority: MEDIUM / P2. Reproducibility: observed in the saved run or source review; not a repeated-run reliability estimate.
- Requirements: Cross-cutting release quality; no new baseline feature. Module: Cross-cutting.
- Test IDs: CURRENT-AUDIT-ALL / source review / performance evidence as applicable.
- Preconditions/data: current manifest; synthetic browser/SQL data or read-only hosted owner.
- Reproduction: Open the indicated route with synthetic data; exercise the named control; compare the actual result with the acceptance criteria.
- Expected: Release tooling and performance meet defined gates.
- Actual/root cause: Current customer page CLS 0.334; dashboard/profile/employees LCP 2.716/3.008/3.120 seconds. This is a small-data desktop laboratory observation, not field-performance certification.
- Affected files: src/app/core/services/salon-store.service.ts:280; src/app/features/customers/customers-list/customers-list.component.html:1.
- Database/API impact: See actual/root cause; do not infer hosted data corruption or privilege escalation from this finding.
- Evidence: [evidence/resume-20261219/performance.json](evidence/resume-20261219/performance.json).
- Recommended solution / acceptance: Reserve loading/error-state space, address failed customer request, profile repeated full-history loads and retest representative staging data under specified throttling.
- Regression: rerun linked cases, require previously failing criteria to pass, and verify persistence/authorization in dedicated staging when applicable.
- Estimated effort: 1–3 days.

## BUG-QUALITY-001 — No lint command or CI quality gate

- Severity / priority: LOW / P3. Reproducibility: observed in the saved run or source review; not a repeated-run reliability estimate.
- Requirements: Cross-cutting release quality; no new baseline feature. Module: Cross-cutting.
- Test IDs: CURRENT-AUDIT-ALL / source review / performance evidence as applicable.
- Preconditions/data: current manifest; synthetic browser/SQL data or read-only hosted owner.
- Reproduction: Open the indicated route with synthetic data; exercise the named control; compare the actual result with the acceptance criteria.
- Expected: Release tooling and performance meet defined gates.
- Actual/root cause: package.json has no lint script and no repository CI workflow was found. Build and unit success do not substitute for lint or a release pipeline.
- Affected files: package.json:5; tsconfig.json:1.
- Database/API impact: See actual/root cause; do not infer hosted data corruption or privilege escalation from this finding.
- Evidence: [evidence/resume-20261219/source-review.json](evidence/resume-20261219/source-review.json).
- Recommended solution / acceptance: Define the existing project lint/static-check policy and CI release gates; explicitly evaluate strict TypeScript/template options.
- Regression: rerun linked cases, require previously failing criteria to pass, and verify persistence/authorization in dedicated staging when applicable.
- Estimated effort: 1–2 days.
