# CHARUSADH — Prioritized Fix Plan

**Total Defects:** 29 (4 High, 23 Medium, 2 Low)  
**No confirmed critical defects**

---

## Phase 1 — Release Blocking (Must Fix Before Production)

### Priority 1: Apply 8 Pending Migrations (BUG-DEPLOY-001)

**Effort:** High | **Impact:** Unblocks 10 FAILED features

| Step | Action | Owner | Estimated Effort |
|------|--------|-------|------------------|
| 1.1 | Provision dedicated staging Supabase project | DevOps | 1 day |
| 1.2 | Grant table-level permissions (`authenticated` role) | DBA | 0.5 day |
| 1.3 | Apply migrations 0001–0008 to staging in order | DBA | 1 day |
| 1.4 | Verify all 5 columns exist on staging | QA | 0.5 day |
| 1.5 | Verify customer GET returns HTTP 200 (not 400) | QA | 0.5 day |
| 1.6 | Test all 10 previously failed features on staging | QA | 3 days |
| 1.7 | Test rollback/backup procedures | DevOps | 1 day |
| 1.8 | Apply migrations to production (authorized release) | DBA | 1 day |
| 1.9 | Re-test all 10 features on production | QA | 1 day |

**Total Estimated Effort:** ~9.5 days

**Features Unblocked:** CUST-002, CUST-005, CUST-006, CUST-007, SVC-001, SVC-004, SVC-009, SVC-010, SET-004, SET-005

---

### Priority 2: Fix Receipt Paid/Balance Calculation (BUG-RECEIPT-001)

**Effort:** Medium | **Impact:** Financial integrity — 5 features affected

| Step | Action | Owner | Estimated Effort |
|------|--------|-------|------------------|
| 2.1 | Review `getTotalPaid()` and `getOutstanding()` in receipt.component.ts | Developer | 0.5 day |
| 2.2 | Filter payments to exclude display-only pending rows | Developer | 1 day |
| 2.3 | Fix outstanding calculation: `entry.total - sum(actual paid)` | Developer | 0.5 day |
| 2.4 | Unit test receipt calculations | QA | 1 day |
| 2.5 | E2E test partial payment workflow | QA | 1 day |

**Total Estimated Effort:** ~4 days

**Features Fixed:** BILL-003, BILL-007, BILL-011, PAY-007, DUE-004

---

### Priority 3: Fix Dashboard Money Rounding (BUG-DASH-002)

**Effort:** Low | **Impact:** 8 dashboard features show wrong monetary values

| Step | Action | Owner | Estimated Effort |
|------|--------|-------|------------------|
| 3.1 | Replace `Math.round` with `toFixed(2)` in `money()` function | Developer | 0.5 day |
| 3.2 | Update all dashboard monetary displays | Developer | 0.5 day |
| 3.3 | Unit test currency formatting | QA | 0.5 day |
| 3.4 | Verify paise precision on all KPI cards | QA | 0.5 day |

**Total Estimated Effort:** ~2 days

**Features Fixed:** DASH-001, DASH-002, DASH-007, DASH-008, DASH-010, DASH-017, DASH-018, DASH-019

---

### Priority 4: Fix Dashboard Transaction Miscount (BUG-DASH-003)

**Effort:** Medium | **Impact:** Today's transactions count is wrong

| Step | Action | Owner | Estimated Effort |
|------|--------|-------|------------------|
| 4.1 | Define distinct customer and transaction identifiers | Developer | 1 day |
| 4.2 | Update `todayVisits` and `todayServicesCount` computations | Developer | 1 day |
| 4.3 | Test walk-ins, repeats, multiple items | QA | 1 day |
| 4.4 | Verify dashboard shows correct transaction count | QA | 0.5 day |

**Total Estimated Effort:** ~3.5 days

**Features Fixed:** DASH-004, DASH-005

---

## Phase 2 — Post-Release Fixes (Patch Cycle)

### Priority 5: Medium Severity Defects

| Priority | Defect | Features | Estimated Effort |
|----------|--------|----------|------------------|
| P2a | BUG-DASH-004 (monthly range gap) | DASH-003 | 2 days |
| P2b | BUG-CLOSE-001 (closing date read-only) | CLOSE-001, CLOSE-007, CLOSE-010 | 3 days |
| P2c | BUG-REPORT-001 (reports lack detail) | EXP-012, REP-005, REP-006, REP-010, REP-011 | 4 days |
| P2d | BUG-ROLE-001 (role guard inconsistency) | ROLE-006, ROLE-007, ROLE-008 | 2 days |
| P2e | BUG-LANGUAGE-001 (reload resets language) | SET-003, SET-007 | 2 days |
| P2f | BUG-POS-001 (no quantity control) | POS-007, BILL-005 | 3 days |
| P2g | BUG-BILL-001 (search/filter gaps) | BILL-009, BILL-010 | 2 days |
| P2h | BUG-NAV-001 (query param ignored) | DUE-009, NAV-003 | 1 day |
| P2i | BUG-APT-001 (reschedule duration bug) | APT-004 | 2 days |
| P2j | BUG-SHARE-001 (receipt sharing auth barrier) | BILL-010 | 3 days |
| P2k | BUG-SETTINGS-001 (wrong settings route) | SET-006 | 1 day |

**Total Phase 2 Estimated Effort:** ~26 days

---

### Priority 6: Low Severity Defects

| Priority | Defect | Features | Estimated Effort |
|----------|--------|----------|------------------|
| P3a | BUG-CURRENCY-001 (no currency config) | SET-002 | 3 days |
| P3b | BUG-EXP-001 (expense report detail) | EXP-005 | 2 days |

**Total Phase 3 Estimated Effort:** ~5 days

---

## Phase 3 — Production Readiness Validation

### Go/No-Go Checklist

| Item | Criteria | Status |
|------|----------|--------|
| Migrations applied | All 8 migrations on hosted | Not done |
| Customer listing | HTTP 200 on hosted | Not done |
| Receipt calculations | Correct Paid/Balance | Not done |
| Dashboard money | Paise precision (2 decimals) | Not done |
| Dashboard transactions | Correct count | Not done |
| All 9 workflows | Complete end-to-end | BLOCKED |
| Staging validation | All features pass on staging | Not done |
| Production rollback | Backup tested | Not done |

**Production Readiness Verdict:** NOT READY FOR PRODUCTION

---

## Estimated Total Effort

| Phase | Effort |
|-------|--------|
| Phase 1 (Release blocking) | ~9.5 days |
| Phase 2 (Medium defects) | ~26 days |
| Phase 3 (Low defects) | ~5 days |
| Phase 4 (Validation) | ~5 days |
| **Total** | **~45.5 days** |

---

## Recommended Sequence

1. **Week 1:** Provision staging, apply migrations, verify 10 failed features
2. **Week 2:** Fix BUG-RECEIPT-001, BUG-DASH-002, BUG-DASH-003
3. **Week 3:** Full regression testing, staging validation
4. **Week 4:** Production release (authorized)
5. **Weeks 5-8:** Phase 2 and Phase 3 fixes (patch cycle)
