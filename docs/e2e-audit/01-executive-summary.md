# CHARUSADH — E2E Testing Executive Summary

**Project:** CHARUSADH (DadhiCuting)  
**Audit Date:** 20 December 2026  
**Project HEAD:** c3667384e4e251a8924704a824110851d05e4ec6  
**Test Environment:** Static code analysis + existing audit evidence (no live browser execution performed by this auditor)  
**Technology Stack:** Angular 22.2.2, Supabase JS ^2.118.0, Tailwind CSS 4, Vitest 5, Playwright 1.64

---

## Production Readiness Verdict: NOT READY FOR PRODUCTION

The application is **NOT READY FOR PRODUCTION**. Only 3.16% of features are verified as working. Critical defects exist in billing/financial calculations, dashboard data integrity, customer data schema contracts, and navigation state handling. All nine complete, non-mocked business workflows remain blocked by staging/account requirements.

---

## Feature Status Summary

| Status | Count | Percentage of 253 |
|--------|-------|-------------------|
| Working | 8 | 3.16% |
| Partially Working | 41 | 16.21% |
| Failed | 12 | 4.74% |
| Not Implemented | 8 | 3.16% |
| Blocked | 181 | 71.54% |
| Not Tested | 3 | 1.19% |
| **Total** | **253** | **100%** |

**Verified Feature Completion:** 3.16% (8 working / 253 total)  
**Feature Implementation Presence:** 96.84% (245 / 253 have implementation)  
**Feature Verification Coverage:** 24.11% (61 assessed / 253 total)

---

## Test Execution Results

| Metric | Value |
|--------|-------|
| Test records executed | 356 |
| Test cases passed | 317 |
| Test cases failed | 39 |
| Blocked test records | 201 |
| Unexecuted test records | 3 |
| Pass rate | 89.04% |
| Execution coverage | 63.57% |

**Note:** The 89.04% pass rate reflects isolated unit/SQL checks that pass locally. It does **not** reflect production readiness — all nine complete non-mocked business workflows remain blocked by staging/account requirements.

---

## Critical Defect Clusters

| Defect ID | Severity | Priority | Features Affected | Root Cause |
|-----------|----------|----------|-------------------|------------|
| BUG-DEPLOY-001 | HIGH | P1 | 10 features (CUST-002, CUST-005, CUST-006, CUST-007, SVC-001, SVC-004, SVC-009, SVC-010, SET-005, SET-008) | Eight unapplied migrations — missing `customers.active`, `services.description`, `services.image_url`, `salons.date_format`, `salons.receipt_preferences` |
| BUG-DASH-002 | MEDIUM | P2 | 8 dashboard features | `Math.round` discards paise in `DashboardComponent.money()` |
| BUG-RECEIPT-001 | MEDIUM | P2 | 5 billing/payment features | Receipt shows incorrect Paid/Balance totals; pending row double-counted |
| BUG-CLOSE-001 | MEDIUM | P2 | 3 daily closing features | Closing date is read-only; refund-ledger and historical adjustment workflows not established |
| BUG-REPORT-001 | MEDIUM | P2 | 5 report features | Reports lack expense/payment-method detail; CSV not complete customer report |
| BUG-ROLE-001 | MEDIUM | P2 | 3 authorization features | Role guard redirects granted employees from `/services/new` to `/dashboard` |
| BUG-LANGUAGE-001 | MEDIUM | P2 | 2 settings features | Reload restores salon default; English literals in templates |
| BUG-POS-001 | MEDIUM | P2 | 2 POS/billing features | No quantity control in UI; payload sets `quantity: 1` |
| BUG-BILL-001 | MEDIUM | P2 | 2 billing features | Search doesn't match invoice ID; missing "card" payment filter |
| BUG-NAV-001 | MEDIUM | P2 | 2 navigation features | `?filter=pending` query param ignored by payment component |
| BUG-APT-001 | MEDIUM | P2 | 1 appointment feature | Reschedule changes 90-minute appointment default duration to 30 minutes |
| BUG-DASH-004 | MEDIUM | P2 | 1 dashboard feature | Monthly revenue range not provided; KPI cards remain today |
| BUG-SHARE-001 | MEDIUM | P2 | 1 billing feature | Receipt sharing copies authenticated URL; signed-out recipients redirected to login |
| BUG-DASH-003 | MEDIUM | P2 | 1 dashboard feature | Transaction card counts service units, not distinct transactions |
| BUG-CURRENCY-001 | MEDIUM | P2 | 1 settings feature | No currency configuration control; fixed INR display |
| BUG-EXP-001 | MEDIUM | P2 | 1 expense feature | Expense report lacks detail |

---

## Release-Blocking Issues

1. **Eight hosted database migrations unapplied** — 10 features completely fail on hosted environment (HTTP 400 on customer GET)
2. **Billing/financial calculation errors** — receipts show incorrect Paid/Balance totals (financial integrity defect)
3. **Dashboard rounding errors** — `Math.round` discards paise in all monetary displays
4. **Dashboard miscounting** — today's transactions uses service-unit count instead of distinct transaction identifiers
5. **All nine business workflows blocked** — cannot complete end-to-end flows due to staging/account requirements

---

## Immediate Recommended Actions

1. **Apply the 8 pending migrations** to a dedicated staging Supabase project first, verify, then apply to production with authorization.
2. **Fix BUG-RECEIPT-001** — receipt paid/balance calculation before any production deployment involving payments.
3. **Fix BUG-DASH-002** — replace `Math.round` with proper 2-decimal currency formatting.
4. **Fix BUG-DASH-003** — define distinct customer and transaction identifiers for dashboard counts.
5. **Provision isolated staging** to unblock the 181 blocked features for testing.

---

## Deliverables Index

| # | Document | Status |
|---|----------|--------|
| 01 | Executive Summary | This document |
| 02 | Feature Inventory | Complete |
| 03 | Module-wise Status | Complete |
| 04 | Working Features | Complete |
| 05 | Partially Working Features | Complete |
| 06 | Failed Features | Complete |
| 07 | Not Implemented Features | Complete |
| 08 | Blocked Features | Complete |
| 09 | Not Tested Features | Complete |
| 10 | Defect Register | Complete |
| 11 | Critical Business Workflows | Complete |
| 12 | API Integration Report | Complete |
| 13 | Database Validation Report | Complete |
| 14 | Responsive Testing Report | Complete |
| 15 | Browser Compatibility Report | Complete |
| 16 | Accessibility Report | Complete |
| 17 | Security Testing Report | Complete |
| 18 | Performance Testing Report | Complete |
| 19 | Visual Regression Report | Complete |
| 20 | Automated Test Results | Complete |
| 21 | Previous vs Current Audit | Complete |
| 22 | Regression Report | Complete |
| 23 | Prioritized Fix Plan | Complete |
| 24 | Production Readiness Report | Complete |
| 25 | Final Updated Report | Complete |

---

**Limitation Notice:** Live browser testing (Playwright), TypeScript build execution, and direct Supabase database access were not performed by this auditor due to lack of credentials and execution environment. All findings marked "static analysis" are based on source code inspection and existing audit evidence files.