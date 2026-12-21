# CHARUSADH — Regression Report

**Status:** No regression testing performed  
**Application code and schemas were unchanged during audit**  
**No regressions introduced by this audit**

---

## Regression Testing Scope

Since no application code or schema changes were made during this audit, no regression testing was required or performed. The audit was read-only with respect to the application.

## Changes Made During Audit

| Change Type | Details | Impact |
|-------------|---------|--------|
| Test scripts | Modified/added | No production impact |
| Audit documentation | Created 25 reports | No production impact |
| Application code | None | None |
| Database schema | None | None |
| Hosted data writes | None | None |

## Regression Risk Assessment

### High Regression Risk Areas

If fixes are applied for the following defects, regression testing should cover:

| Defect | Regression Impact | Features to Retest |
|--------|------------------|-------------------|
| BUG-DEPLOY-001 (migrations) | Customer listing, archiving, search, pagination; service creation, editing, description, image; date format; receipt preferences | CUST-002, CUST-005, CUST-006, CUST-007, SVC-001, SVC-004, SVC-009, SVC-010, SET-004, SET-005 |
| BUG-DASH-002 (money rounding) | All dashboard monetary displays | DASH-001, DASH-002, DASH-007, DASH-008, DASH-010, DASH-017, DASH-018, DASH-019 |
| BUG-DASH-003 (transaction count) | Today's customers, today's transactions | DASH-004, DASH-005 |
| BUG-RECEIPT-001 (paid/balance) | Receipt generation, invoice details, payment history, balance calculation | BILL-003, BILL-007, BILL-011, PAY-007, DUE-004 |
| BUG-ROLE-001 (role guard) | Permission management, route authorization, component authorization | ROLE-006, ROLE-007, ROLE-008 |

### Medium Regression Risk Areas

| Defect | Regression Impact | Features to Retest |
|--------|------------------|-------------------|
| BUG-DASH-004 (monthly range) | Monthly revenue, date filters | DASH-003, DASH-011 |
| BUG-CLOSE-001 (closing date) | Business date selection, refund adjustments, authorized adjustments | CLOSE-001, CLOSE-007, CLOSE-010 |
| BUG-REPORT-001 (report detail) | Expense reports, payment reports, customer reports, payment method breakdown | EXP-012, REP-005, REP-006, REP-010, REP-011 |
| BUG-POS-001 (quantity) | Quantity management, quantity calculation | POS-007, BILL-005 |

### Low Regression Risk Areas

| Defect | Regression Impact |
|--------|------------------|
| BUG-LANGUAGE-001 | Language selection, settings persistence |
| BUG-SHARE-001 | Receipt sharing |
| BUG-NAV-001 | Search and filtering, pending-payment shortcut |
| BUG-APT-001 | Reschedule appointment |
| BUG-SETTINGS-001 | User preferences |
| BUG-BILL-001 | Invoice search, invoice filtering |
| BUG-CURRENCY-001 | Currency configuration |

---

## Recommended Regression Test Suite

After fixes are applied, execute:

1. All 69 unit assertions (Vitest)
2. All 97 isolated SQL checks
3. All 144 responsive geometry checks
4. All 10 failed feature retests (after migration application)
5. All 41 partially working feature retests (after bug fixes)
6. All 9 critical business workflows (end-to-end)
7. Dashboard monetary value verification (paise precision)
8. Receipt paid/balance verification
9. Customer listing on hosted (HTTP 200 instead of 400)

---

## Rollback Plan

If a fix introduces regressions:

1. Revert application code changes
2. Roll back database migrations (if applied)
3. Restore from backup
4. Re-execute full test suite
5. Re-evaluate production readiness
