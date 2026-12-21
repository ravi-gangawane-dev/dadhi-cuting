# DadhiCuting — Bug & Defect Report

**Audit ID:** DC-AUDIT-20261218-REAUDIT · **Commit:** c3667384e4e251a8924704a824110851d05e4ec6 (uncommitted changes)
**Date:** 2026-12-18 · **Total defects:** 17 (Critical 0, High 0, Medium 12, Low 5)

Severity: CRITICAL = financial corruption / unauthorized access / data loss / cross-tenant leakage / complete failure; HIGH = primary workflow cannot complete; MEDIUM = partial functionality / validation / degraded usability; LOW = cosmetic / minor maintainability.

## Verified blockers (not code defects)

- Live hosted Supabase Auth verification blocked: no authorized credentials (5 features BLOCKED).
- Hosted migrations, cross-salon HTTP verification and Storage upload flow blocked.
- `npm run lint` and `npm run test:e2e` scripts absent; axe-core not installed.

## Defect inventory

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

## Root-cause consolidation

- POS quantity (POS-007) covers the UI hardcoding while RPC supports quantities.
- Dashboard monthly/customer count share incomplete metric wiring (BUG-DASH-002).
- Report screen omissions share one template/data-binding gap (BUG-REP-001).
- Upload verification gap applies to logo, service image and expense receipt (BUG-SALON-001).

## Verified strengths

- Server-side RPC financial integrity, idempotency, overpayment prevention, closed-day protection and RLS verified by 84/84 DB checks.
- 0 production dependency vulnerabilities (`npm audit --omit=dev`).
- No page errors in browser harness; 20/20 browser checks pass.
