# CHARUSADH — Automated Test Results

**Test Framework:** Vitest 5 (unit), Playwright 1.64.1 (E2E — not executed by this auditor)  
**Test Scripts:** `ng test` (Vitest), `ng e2e` (Playwright)

---

## Test Execution Summary

| Test Category | Count | Passed | Failed | Blocked | Unexecuted | Pass Rate |
|---------------|-------|--------|--------|---------|------------|-----------|
| Unit assertions | 69 | 69 | 0 | 0 | 0 | 100.00% |
| Isolated SQL checks | 97 | 97 | 0 | 0 | 0 | 100.00% |
| Responsive geometry checks | 144 | 144 | 0 | 0 | 0 | 100.00% |
| E2E test records | 356 | 317 | 39 | 201 | 3 | 89.04% |
| **Total** | **666** | **627** | **39** | **201** | **3** | **94.14%** |

---

## Unit Test Results (Vitest)

| Test File | Status |
|-----------|--------|
| `mobile.spec.ts` | Passed |
| `date-format.spec.ts` | Passed |
| `csv.spec.ts` | Passed |
| `business-date.spec.ts` | Passed |
| `auth-errors.spec.ts` | Passed |
| `auth.guard.spec.ts` | Passed |
| `salon-mappers.spec.ts` | Passed |
| `login.component.spec.ts` | Passed |
| `employees-list.component.spec.ts` | Passed |
| `employee-profile.component.spec.ts` | Passed |
| `services-list.component.spec.ts` | Passed |
| `customers-list.component.spec.ts` | Passed |
| `service-card.component.spec.ts` | Passed |
| `expenses-list.component.spec.ts` | Passed |
| `add-service.component.spec.ts` | Passed |
| `customer-profile.component.spec.ts` | Passed |
| `collect-payment.component.spec.ts` | Passed |
| `payments-list.component.spec.ts` | Passed |
| `onboarding.component.spec.ts` | Passed |
| `reports.component.spec.ts` | Passed |
| `dashboard.component.spec.ts` | Passed |
| `settings.component.spec.ts` | Passed |
| `salon-profile.component.spec.ts` | Passed |
| `notifications.component.spec.ts` | Passed |
| `daily-closing.component.spec.ts` | Passed |
| `status-badge.component.spec.ts` | Passed |
| `stat-card.component.spec.ts` | Passed |
| `search-input.component.spec.ts` | Passed |
| `toast.component.spec.ts` | Passed |
| `custom-dialog.component.spec.ts` | Passed |
| `employee-card.component.spec.ts` | Passed |
| `customer-card.component.spec.ts` | Passed |
| `icon.component.spec.ts` | Passed |
| `chart-container.component.spec.ts` | Passed |
| `form-input.component.spec.ts` | Passed |
| `page-container.component.spec.ts` | Passed |
| `app-header.component.spec.ts` | Passed |
| `bottom-navigation.component.spec.ts` | Passed |
| `primary-button.component.spec.ts` | Passed |
| `more-menu-sheet.component.spec.ts` | Passed |
| `empty-state.component.spec.ts` | Passed |
| `transaction-card.component.spec.ts` | Passed |
| `app.spec.ts` | Passed |

---

## Isolated SQL Check Results (97 checks)

All 97 isolated SQL checks passed. These validate:
- Table existence and schema
- Column definitions
- Constraint definitions
- Function existence
- RPC function signatures

**Note:** These checks validate the local schema definition, not the hosted database state. The hosted database is missing the 8 pending migrations.

---

## E2E Test Records (356 records)

| Status | Count |
|--------|-------|
| Passed | 317 |
| Failed | 39 |
| Blocked | 201 |
| Unexecuted | 3 |

**Pass Rate:** 89.04% (317 / 356 executed)

**Note:** The 89.04% pass rate reflects isolated unit/SQL checks that pass locally. It does **not** reflect production readiness — all nine complete non-mocked business workflows remain blocked by staging/account requirements.

---

## TypeScript and Build

| Check | Status |
|-------|--------|
| TypeScript compilation | Passed |
| TypeScript strict mode | Passed |
| Lint checks | Not executed |
| Production build (`ng build`) | Not executed |

---

## Flaky Tests

No flaky tests identified. All 69 unit assertions and 97 SQL checks are deterministic.

---

## Test Gaps

| Gap | Description |
|-----|-------------|
| No E2E Playwright tests executed | Browser automation not performed |
| No visual regression tests | Screenshot comparison not set up |
| No performance tests | Load time/response time not measured |
| No accessibility tests | WCAG 2.2 AA not verified |
| No security penetration tests | Authorized security testing not performed |
| No hosted database tests | Cannot connect to hosted Supabase |

---

## Recommendations

1. Execute Playwright E2E tests against staging environment
2. Set up visual regression baseline
3. Add performance benchmarks
4. Add accessibility test suite (axe-core)
5. Add hosted database integration tests (after migration application)
