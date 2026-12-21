# CHARUSADH — Critical Business Workflows

**Total Workflows:** 9  
**All workflows:** BLOCKED (cannot complete end-to-end without staging environment and migration application)

---

## Workflow 1 — Salon Onboarding

**Path:** Registration → Login → Salon Profile → Add Employee → Create Service Category → Create Service → Dashboard

**Status:** BLOCKED

| Step | Feature | Status | Blocker |
|------|---------|--------|---------|
| Registration | AUTH-001 | BLOCKED | Staging account, email/OTP delivery unavailable |
| Login | AUTH-002 | BLOCKED | Staging account requirement |
| Salon Profile | SALON-001 | BLOCKED | Write access blocked on read-only hosted data |
| Add Employee | EMP-002 | BLOCKED | Staging account requirement |
| Create Service Category | CAT-002 | BLOCKED | Staging account requirement |
| Create Service | SVC-001 | FAILED | BUG-DEPLOY-001 (missing `services.description`/`image_url`) |
| Dashboard | DASH-001 | PARTIALLY WORKING | BUG-DASH-002 (paise rounding) |

**Workflow Verdict:** BLOCKED — Cannot complete due to staging/account requirements and migration-dependent service creation failure.

---

## Workflow 2 — Walk-In Customer

**Path:** Login → POS → Default Walk-In Customer → Select Service → Select Stylist → Automatic Amount Calculation → Select Payment Method → Save Transaction → Generate Invoice → Dashboard Update

**Status:** BLOCKED

| Step | Feature | Status | Blocker |
|------|---------|--------|---------|
| Login | AUTH-002 | BLOCKED | Staging account |
| POS Service Entry | POS-001 | BLOCKED | Write access blocked |
| Stylist Selection | POS-002 | BLOCKED | Write access blocked |
| Price Calculation | POS-003 | BLOCKED | Write access blocked |
| Quantity Management | POS-004 | PARTIALLY WORKING | BUG-POS-001 (no quantity UI control) |
| Payment Method | POS-006 | BLOCKED | Write access blocked |
| Save Transaction | BILL-001 | BLOCKED | Write access blocked |
| Generate Invoice | BILL-009 | PARTIALLY WORKING | BUG-RECEIPT-001 (wrong paid/balance) |
| Dashboard Update | DASH-001 | PARTIALLY WORKING | BUG-DASH-002 |

**Workflow Verdict:** BLOCKED — Cannot complete due to write access blocked and financial calculation errors.

---

## Workflow 3 — Registered Customer

**Path:** Create Customer → Select Customer → Select Multiple Services → Assign Stylist → Apply Discount → Complete Payment → Generate Invoice → Verify Customer History

**Status:** BLOCKED

| Step | Feature | Status | Blocker |
|------|---------|--------|---------|
| Create Customer | CUST-003 | BLOCKED | BUG-DEPLOY-001 (missing `customers.active`) |
| Select Customer | CUST-002 | FAILED | BUG-DEPLOY-001 (HTTP 400) |
| Multiple Services | SVC-001 | FAILED | BUG-DEPLOY-001 |
| Assign Stylist | POS-002 | BLOCKED | Write access blocked |
| Apply Discount | BILL-005 | BLOCKED | Staging requirement |
| Complete Payment | PAY-001 | BLOCKED | Staging requirement |
| Generate Invoice | BILL-009 | PARTIALLY WORKING | BUG-RECEIPT-001 |
| Verify Customer History | CUST-009 | PARTIALLY WORKING | Multi-service details incomplete |

**Workflow Verdict:** BLOCKED — Customer creation and selection fail on hosted due to missing schema columns.

---

## Workflow 4 — Pending Payment

**Path:** Create Transaction → Partial Payment → Generate Invoice → Verify Outstanding Balance → Collect Remaining Payment → Verify Settlement

**Status:** BLOCKED

| Step | Feature | Status | Blocker |
|------|---------|--------|---------|
| Create Transaction | BILL-001 | BLOCKED | Write access blocked |
| Partial Payment | PAY-001 | BLOCKED | Write access blocked |
| Generate Invoice | BILL-009 | PARTIALLY WORKING | BUG-RECEIPT-001 |
| Verify Outstanding Balance | DUE-004 | PARTIALLY WORKING | BUG-RECEIPT-001 (shows Balance INR 0 when INR 150 pending) |
| Collect Remaining Payment | DUE-003 | BLOCKED | Staging requirement |
| Verify Settlement | PAY-002 | PARTIALLY WORKING | BUG-RECEIPT-001 |

**Workflow Verdict:** BLOCKED — Outstanding balance calculation is incorrect (financial integrity defect).

---

## Workflow 5 — Appointment

**Path:** Create Appointment → Assign Stylist → Reschedule → Complete Appointment → Convert to Transaction → Generate Invoice

**Status:** BLOCKED

| Step | Feature | Status | Blocker |
|------|---------|--------|---------|
| Create Appointment | APT-001 | BLOCKED | Staging requirement |
| Assign Stylist | APT-002 | BLOCKED | Staging requirement |
| Reschedule | APT-004 | PARTIALLY WORKING | BUG-APT-001 (90-min → 30-min default duration) |
| Complete Appointment | APT-004 | BLOCKED | Staging requirement |
| Convert to Transaction | APT-005 | BLOCKED | Staging requirement |
| Generate Invoice | BILL-009 | PARTIALLY WORKING | BUG-RECEIPT-001 |

**Workflow Verdict:** BLOCKED — Cannot complete due to staging requirements and reschedule duration bug.

---

## Workflow 6 — Expense Management

**Path:** Create Expense → Verify Expense History → Verify Dashboard → Verify Net Income → Verify Reports

**Status:** BLOCKED

| Step | Feature | Status | Blocker |
|------|---------|--------|---------|
| Create Expense | EXP-001 | BLOCKED | Staging requirement |
| Verify Expense History | EXP-002 | BLOCKED | Staging requirement |
| Verify Dashboard | DASH-007 | PARTIALLY WORKING | BUG-DASH-002 (paise rounding) |
| Verify Net Income | DASH-012 | PARTIALLY WORKING | BUG-DASH-002 |
| Verify Reports | EXP-012 | PARTIALLY WORKING | BUG-REPORT-001 (no detail) |

**Workflow Verdict:** BLOCKED — Expense creation blocked; dashboard/report values have paise rounding errors.

---

## Workflow 7 — Employee Performance

**Path:** Create Employee → Complete Multiple Transactions → Verify Employee Service History → Verify Revenue Attribution → Verify Employee Performance Report

**Status:** BLOCKED

| Step | Feature | Status | Blocker |
|------|---------|--------|---------|
| Create Employee | EMP-002 | BLOCKED | Staging requirement |
| Complete Transactions | POS-001 | BLOCKED | Write access blocked |
| Verify Service History | EMP-005 | BLOCKED | Staging requirement |
| Verify Revenue Attribution | DASH-017 | PARTIALLY WORKING | BUG-DASH-002 |
| Verify Performance Report | REP-008 | PARTIALLY WORKING | BUG-REPORT-001 |

**Workflow Verdict:** BLOCKED — Employee creation and transaction completion blocked.

---

## Workflow 8 — Business Reports

**Path:** Create Representative Transactions → Apply Date Filters → Verify Revenue → Verify Payment Distribution → Verify Service Analytics → Export Report

**Status:** BLOCKED

| Step | Feature | Status | Blocker |
|------|---------|--------|---------|
| Create Transactions | BILL-001 | BLOCKED | Write access blocked |
| Apply Date Filters | DASH-011 | PARTIALLY WORKING | KPI/chart ignore selected range |
| Verify Revenue | DASH-001 | PARTIALLY WORKING | BUG-DASH-002 |
| Verify Payment Distribution | DASH-017 | PARTIALLY WORKING | BUG-DASH-002 |
| Verify Service Analytics | DASH-003 | PARTIALLY WORKING | BUG-DASH-004 |
| Export Report | REP-009 | BLOCKED | Staging requirement |

**Workflow Verdict:** BLOCKED — Cannot create transactions; date filters don't affect KPI/chart; export blocked.

---

## Workflow 9 — Authorization and Audit

**Path:** Login with Different Authorized Roles → Verify Permissions → Perform Allowed Operations → Reject Unauthorized Operations → Verify Audit Logs

**Status:** BLOCKED

| Step | Feature | Status | Blocker |
|------|---------|--------|---------|
| Login with Roles | AUTH-002 | BLOCKED | Staging account requirement |
| Verify Permissions | ROLE-006 | PARTIALLY WORKING | BUG-ROLE-001 (guard redirect inconsistency) |
| Perform Allowed Operations | ROLE-007 | PARTIALLY WORKING | BUG-ROLE-001 |
| Reject Unauthorized | ROLE-008 | PARTIALLY WORKING | BUG-ROLE-001 |
| Verify Audit Logs | AUD-001 | BLOCKED | Staging requirement |

**Workflow Verdict:** BLOCKED — Cannot test with different roles due to staging requirement; role guard inconsistency observed.

---

## Workflow Summary

| Workflow | Status | Primary Blocker(s) |
|----------|--------|-------------------|
| 1. Salon Onboarding | BLOCKED | Migration-dependent service creation |
| 2. Walk-In Customer | BLOCKED | Write access blocked; receipt financial errors |
| 3. Registered Customer | BLOCKED | Customer creation/selection fail (HTTP 400) |
| 4. Pending Payment | BLOCKED | Outstanding balance incorrect (financial integrity) |
| 5. Appointment | BLOCKED | Staging requirement; reschedule duration bug |
| 6. Expense Management | BLOCKED | Expense creation blocked; paise rounding |
| 7. Employee Performance | BLOCKED | Employee creation blocked |
| 8. Business Reports | BLOCKed | Date filters ignored; export blocked |
| 9. Authorization and Audit | BLOCKED | Staging account requirement |

**Overall:** All 9 critical business workflows are BLOCKED. None can complete end-to-end in the current state.