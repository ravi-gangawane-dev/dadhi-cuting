# DadhiCuting — Prioritized Remediation Plan

**Audit ID:** DC-AUDIT-20261218-REAUDIT · **Date:** 2026-12-18

Effort estimates are estimates only, not verified implementation effort.

| Priority | Item | Required changes | Severity | Dependencies | Est. effort | Acceptance criteria | Required regression tests |
|---|---|---|---|---|---|---|---|
| P0 | Live Auth verification (AUTH-001/004/005/007/010) | Provide dedicated hosted test accounts; execute signup, reset, recovery, expiry and invalid-credential tests; add assertions. | HIGH | Hosted Supabase test project | 0.5–2 days | Feature classified WORKING with executed evidence | Re-run affected unit/DB/browser suites + audit |
| P0 | Hosted RLS/migration/Storage verification (ROLE-010/011, SALON-005, SVC-010, EXP-009) | Apply migrations to hosted test project with approval; run two-salon cross-tenant and upload/read/delete smoke tests. | HIGH | Credentials + migration approval | 0.5–2 days | Feature classified WORKING with executed evidence | Re-run affected unit/DB/browser suites + audit |
| P2 | Currency configuration (SET-004) | Add salons.currency migration + validation + Settings control; use configured currency. | MEDIUM | None | 0.5–2 days | Feature classified WORKING with executed evidence | Re-run affected unit/DB/browser suites + audit |
| P2 | POS quantity + inline new customer (POS-007, POS-003) | Add per-item quantity control and inline customer creation; pass real quantities to RPC. | MEDIUM | None | 0.5–2 days | Feature classified WORKING with executed evidence | Re-run affected unit/DB/browser suites + audit |
| P2 | Dashboard gaps (DASH-003/004/006/011) | Add date-range filter, monthly view, employee count and true customer count. | MEDIUM | report_summary data | 0.5–2 days | Feature classified WORKING with executed evidence | Re-run affected unit/DB/browser suites + audit |
| P2 | Reports gaps (REP-005/006/010/011) | Display expense, payment, payment-method and customer sections; keep CSV consistent. | MEDIUM | report_summary data | 0.5–2 days | Feature classified WORKING with executed evidence | Re-run affected unit/DB/browser suites + audit |
| P2 | Customer profile gaps (CUST-011, CUST-012) | Add customer payment history list and outstanding balance. | MEDIUM | Existing store data | 0.5–2 days | Feature classified WORKING with executed evidence | Re-run affected unit/DB/browser suites + audit |
| P2 | Employee pagination/filter (EMP-009/010) | Add server pagination and role/status filters. | MEDIUM | New data query | 0.5–2 days | Feature classified WORKING with executed evidence | Re-run affected unit/DB/browser suites + audit |
| P2 | Expense search/report (EXP-011/012) | Add description search input; expose expense panel on Reports. | MEDIUM | None | 0.5–2 days | Feature classified WORKING with executed evidence | Re-run affected unit/DB/browser suites + audit |
| P2 | Daily Closing date selection (CLOSE-001) | Allow selecting an open business date; keep server day-lock validation. | MEDIUM | None | 0.5–2 days | Feature classified WORKING with executed evidence | Re-run affected unit/DB/browser suites + audit |
| P2 | Settings persistence (SET-003/007/009) | Persist language via salon update; complete or remove unused preference signals. | MEDIUM | None | 0.5–2 days | Feature classified WORKING with executed evidence | Re-run affected unit/DB/browser suites + audit |
| P3 | Invoice search/receipt sharing polish (BILL-009/012) | Include invoice ID in payment search; manual device share check. | LOW | None | 0.5–2 days | Feature classified WORKING with executed evidence | Re-run affected unit/DB/browser suites + audit |
| P3 | Tooling: lint, test:e2e, axe-core, browser matrix, CWV | Add lint config, E2E alias, accessibility scan, Firefox/WebKit runs and Core Web Vitals measurement. | LOW | Dev dependencies (approval) | 0.5–2 days | Feature classified WORKING with executed evidence | Re-run affected unit/DB/browser suites + audit |
| P3 | Non-owner browser checks (ROLE-008) | Add browser tests with receptionist/employee sessions. | LOW | None | 0.5–2 days | Feature classified WORKING with executed evidence | Re-run affected unit/DB/browser suites + audit |

## P0 — blockers (2)
Hosted Auth, RLS/migration and Storage verification.

## P1 — core MVP defects
No core workflow is broken in the offline harness; all financial, billing, payment, closing and RBAC checks pass. Live hosted verification remains a P0 blocker.

## P2 — partial/missing functionality (9)
- Currency configuration (SET-004)
- POS quantity + inline new customer (POS-007, POS-003)
- Dashboard gaps (DASH-003/004/006/011)
- Reports gaps (REP-005/006/010/011)
- Customer profile gaps (CUST-011, CUST-012)
- Employee pagination/filter (EMP-009/010)
- Expense search/report (EXP-011/012)
- Daily Closing date selection (CLOSE-001)
- Settings persistence (SET-003/007/009)

## P3 — quality improvements (3)
- Invoice search/receipt sharing polish (BILL-009/012)
- Tooling: lint, test:e2e, axe-core, browser matrix, CWV
- Non-owner browser checks (ROLE-008)

## Defect traceability

| Defect ID | Req IDs | Module | Title | Severity | Priority | Root cause / affected files | Recommended fix | Regression test |
|---|---|---|---|---|---|---|---|---|
| BUG-POS-001 | POS-007, BILL-005 | POS and Service Entry | POS quantity control missing; store hardcodes quantity 1 | MEDIUM | P2 | createServiceEntry maps items to quantity: 1; add-service has no quantity input. (src/app/features/services/add-service/*; src/app/core/services/salon-store.service.ts) | Add per-item quantity control in Add Service and pass real quantities to RPC. | TC-POS-QTY |
| BUG-POS-002 | POS-003 | POS and Service Entry | New customer cannot be created from POS flow | MEDIUM | P2 | Add-service customer modal lists existing customers/walk-in only. (src/app/features/services/add-service/add-service.component.*) | Allow inline customer creation in POS selector using existing addCustomer. | TC-POS-NEWCUST |
| BUG-SET-001 | SET-004 | Settings | Currency configuration not implemented | MEDIUM | P2 | Currency hardcoded INR in salon-mappers/models; no column or settings UI. (salon-mappers.ts; salon.models.ts; settings/*) | Add salons.currency with validation/migration, expose setting and use it in formatting. | TC-SET-CURRENCY |
| BUG-DASH-001 | DASH-006, DASH-011 | Dashboard | Dashboard lacks employee count and date filters | MEDIUM | P2 | Dashboard renders fixed today metrics + 7-day chart; no date filter or employee count. (src/app/features/dashboard/*) | Add employee count card and date-range filter wired to report_summary. | TC-DASH-FILTER |
| BUG-DASH-002 | DASH-003, DASH-004 | Dashboard | Dashboard monthly revenue and customer count incomplete | MEDIUM | P2 | Monthly period exists only in Reports; Customers card uses today's visits. (dashboard/*; reports/*) | Add monthly view/period filter and true customer count. | TC-DASH-COUNT |
| BUG-EMP-001 | EMP-009, EMP-010 | Employee Management | Employee pagination missing; filtering limited to archived toggle | MEDIUM | P2 | employees-list filters all rows in memory; no pagination or role/status filter. (employees-list/*) | Add paginated server query and role/status filters. | TC-EMP-PAGE |
| BUG-CUST-001 | CUST-011, CUST-012 | Customer Management | Customer profile lacks payment history and outstanding balance | MEDIUM | P2 | customer-profile shows visit list and lifetime spend only. (customer-profile/*) | Add customer payment list and outstanding balance section. | TC-CUST-BALANCE |
| BUG-EXP-001 | EXP-011, EXP-012 | Expense Management | Expense text search missing; expense report not shown on Reports screen | MEDIUM | P2 | expenses-list has category/date filters only; Reports UI omits expenses section. (expenses-list/*; reports/*) | Add description search and expense report panel. | TC-EXP-SEARCH |
| BUG-REP-001 | REP-005, REP-006, REP-010, REP-011 | Reports and Analytics | Reports screen omits expense, payment, customer and payment-method report views | MEDIUM | P2 | Reports template shows revenue/services/visits/pending/top services/employees; other slices exist only in CSV or totals. (reports.component.{ts,html}) | Render expense, payment-method, customer and payment sections; keep CSV aligned. | TC-REP-VIEWS |
| BUG-CLOSE-001 | CLOSE-001 | Daily Closing | Business date is read-only in Daily Closing | MEDIUM | P2 | daily-closing.html date input is readonly bound to store.today(). (daily-closing/*) | Allow selecting an open business date (server still validates). | TC-CLOSE-DATE |
| BUG-SET-002 | SET-003, SET-007, SET-009 | Settings | Language toggle not persisted; theme/notification user preferences local-only | MEDIUM | P2 | settings.toggleLanguage only calls TranslationService.toggleLanguage; theme/notifications signals are not bound to UI/persistence. (settings/*; translation.service.ts) | Persist language via salon update; complete or remove unused preference signals. | TC-SET-LANG |
| BUG-BILL-001 | BILL-009, BILL-012 | Billing | Invoice search ignores invoice ID; receipt sharing fallbacks not device-tested | LOW | P3 | payments-list filter checks customer/employee/reference only; share/clipboard requires manual check. (payments-list/*; receipt/*) | Include invoice/serviceEntry ID in search; manual share/clipboard verification. | TC-BILL-SEARCH |
| BUG-SALON-001 | SALON-005, SVC-010, EXP-009 | Salon Profile | File upload flows not executed end-to-end | MEDIUM | P2 | DB storage RLS is tested, but browser fixture has no Storage API; upload/signed URL paths untested. (storage.service.ts; upload components) | Exercise upload against hosted test bucket with synthetic files. | TC-STORAGE-UPLOAD |
| BUG-ROLE-001 | ROLE-008 | Role Management | Non-owner component-level authorization not browser-verified | LOW | P3 | UI gates exist; browser harness runs only as owner. Server RLS denials are DB-verified. (src/app/features/**; scripts/test-browser.mjs) | Add browser checks with receptionist/employee fixture sessions. | TC-ROLE-UI |
| BUG-SET-003 | SET-004 | Settings | Project tooling lacks lint and test:e2e scripts | LOW | P3 | package.json defines no lint or test:e2e scripts. (package.json) | Add lint configuration and an E2E script alias if required by CI. | TC-LINT |
| BUG-SET-004 | SET-010 | Settings | Automated accessibility and cross-browser coverage limited | LOW | P3 | axe-core not installed; only Chromium/Edge executed. (scripts/test-browser.mjs) | Add axe scan and Firefox/WebKit runs. | TC-A11Y |
| BUG-SET-005 | SET-010 | Settings | Core Web Vitals not measured | LOW | P3 | Only production bundle sizes captured; no LCP/INP/CLS measurement. (evidence/AUDIT-BUILD.log) | Measure with Lighthouse/Playwright under defined conditions. | TC-PERF |
