# CHARUSADH — Partially Working Features

**Total Partially Working Features:** 41  
**Definition:** Some acceptance criteria passed, but others failed. Each entry below specifies what works and what does not.

---

## Dashboard (12 features)

### DASH-001 — Today's revenue
- **Works:** Metric renders from supplied state
- **Does not work:** `DashboardComponent.money()` uses `Math.round` and discards paise (e.g., ₹600.75 → ₹601, ₹20.20 → ₹20)
- **Defect:** BUG-DASH-002
- **File:** `src/app/features/dashboard/dashboard.component.ts:129-131`
- **Route:** /dashboard

### DASH-002 — Weekly revenue
- **Works:** Metric renders from supplied state
- **Does not work:** `Math.round` discards paise
- **Defect:** BUG-DASH-002
- **File:** `src/app/features/dashboard/dashboard.component.ts:129-131`
- **Route:** /dashboard

### DASH-003 — Monthly revenue
- **Works:** Yesterday/month controls change recent transaction rows
- **Does not work:** KPI cards remain today; revenue chart remains last seven days; no complete selected-range dashboard/monthly aggregate
- **Defect:** BUG-DASH-004
- **File:** `src/app/features/dashboard/dashboard.component.html:44`
- **Route:** /dashboard

### DASH-004 — Today's customer count
- **Works:** Metric renders from supplied state
- **Does not work:** Uses `todayVisits`/`todayServicesCount` — conflates visits and customers
- **Defect:** BUG-DASH-003
- **File:** `src/app/features/dashboard/dashboard.component.ts:157-158`
- **Route:** /dashboard

### DASH-006 — Total employees
- **Works:** Metric renders from supplied state
- **Does not work:** No independent verification against API/database
- **Route:** /dashboard

### DASH-007 — Total expenses
- **Works:** Metric renders from supplied state
- **Does not work:** `Math.round` discards paise
- **Defect:** BUG-DASH-002
- **File:** `src/app/features/dashboard/dashboard.component.ts:129-131`
- **Route:** /dashboard

### DASH-008 — Pending payments
- **Works:** Metric renders from supplied state
- **Does not work:** `Math.round` discards paise
- **Defect:** BUG-DASH-002
- **File:** `src/app/features/dashboard/dashboard.component.ts:129-131`
- **Route:** /dashboard

### DASH-010 — Revenue charts
- **Works:** Metric renders from supplied state
- **Does not work:** `Math.round` discards paise
- **Defect:** BUG-DASH-002
- **File:** `src/app/features/dashboard/dashboard.component.ts:129-131`
- **Route:** /dashboard

### DASH-011 — Date filters
- **Works:** Yesterday/month controls change recent transaction rows
- **Does not work:** KPI cards remain today; revenue chart remains last seven days; no complete selected-range aggregate
- **Route:** /dashboard

### DASH-016 — Employee count
- **Works:** Metric renders from supplied state
- **Does not work:** No independent verification
- **Route:** /dashboard

### DASH-017 — Cash collection
- **Works:** Metric renders from supplied state
- **Does not work:** `Math.round` discards paise
- **Defect:** BUG-DASH-002
- **Route:** /dashboard

### DASH-018 — UPI collection
- **Works:** Metric renders from supplied state
- **Does not work:** `Math.round` discards paise
- **Defect:** BUG-DASH-002
- **Route:** /dashboard

### DASH-019 — Card collection
- **Works:** Metric renders from supplied state
- **Does not work:** `Math.round` discards paise
- **Defect:** BUG-DASH-002
- **Route:** /dashboard

---

## Customer Management (1 feature)

### CUST-009 — Customer service history
- **Works:** Recent visits show `entry.services[0]?.name`
- **Does not work:** Multi-service visit details are incomplete (only first service shown)
- **File:** `src/app/features/customers/customer-profile/customer-profile.component.html:37`
- **Route:** /customers; /customers/:id

---

## POS / Quick Service Entry (1 feature)

### POS-007 — Quantity management
- **Works:** Database supports quantity; unit quantity billing works in isolated workflows
- **Does not work:** UI has no quantity control; service-entry payload sets `quantity: 1`
- **Defect:** BUG-POS-001
- **File:** `src/app/core/services/salon-store.service.ts:481`
- **Route:** /services/new

---

## Billing and Invoice Management (5 features)

### BILL-003 — Invoice details
- **Works:** Receipt renders
- **Does not work:** Synthetic invoice INR 200, actual cash received INR 50: receipt incorrectly shows Paid INR 200 and Balance INR 0. Pending INR 150 is a display-only payment row included in the sum.
- **Defect:** BUG-RECEIPT-001
- **Files:** `src/app/features/payments/receipt/receipt.component.ts:130`, `src/app/core/services/salon-store.service.ts:908`, `src/app/core/data-access/salon-mappers.ts:184`
- **Route:** /payments; /payments/collect; /receipts/:id

### BILL-005 — Quantity calculation
- **Works:** Database supports quantity; unit quantity billing works in isolated workflows
- **Does not work:** UI has no quantity control; service-entry payload sets `quantity: 1`
- **Defect:** BUG-POS-001
- **File:** `src/app/core/services/salon-store.service.ts:481`
- **Route:** /payments; /payments/collect

### BILL-007 — Accurate final totals
- **Works:** Receipt renders
- **Does not work:** Same as BILL-003 — incorrect Paid/Balance totals
- **Defect:** BUG-RECEIPT-001
- **Route:** /payments; /payments/collect; /receipts/:id

### BILL-009 — Invoice search
- **Works:** Search matches customer, employee, and reference
- **Does not work:** Does not match invoice ID; method filters contain all/cash/upi/pending but not "card"
- **Defect:** BUG-BILL-001
- **File:** `src/app/features/payments/payments-list/payments-list.component.ts:23`
- **Route:** /payments; /payments/collect

### BILL-010 — Invoice filtering
- **Works:** Method filters contain all/cash/upi/pending
- **Does not work:** Does not match invoice ID; missing "card" filter
- **Defect:** BUG-BILL-001
- **File:** `src/app/features/payments/payments-list/payments-list.component.ts:23`
- **Route:** /payments; /payments/collect

---

## Payment Management (1 feature)

### PAY-007 — Payment history
- **Works:** Payment history renders
- **Does not work:** Receipt shows incorrect Paid/Balance totals (INR 200 invoice, INR 50 paid → shows Paid INR 200, Balance INR 0)
- **Defect:** BUG-RECEIPT-001
- **Route:** /payments; /payments/collect

---

## Pending Payment Management (2 features)

### DUE-004 — Remaining balance calculation
- **Works:** Balance field renders
- **Does not work:** Synthetic invoice INR 200, actual cash received INR 50: receipt incorrectly shows Paid INR 200 and Balance INR 0. Pending INR 150 is a display-only payment row included in the sum.
- **Defect:** BUG-RECEIPT-001
- **Route:** /payments

### DUE-009 — Search and filtering
- **Works:** Pending sidebar shortcut sets `?filter=pending` and navigation highlight
- **Does not work:** Payment component starts at "all" and does not read the query parameter
- **Defect:** BUG-NAV-001
- **File:** `src/app/features/payments/payments-list/payments-list.component.ts`
- **Route:** /payments

---

## Expense Management (1 feature)

### EXP-012 — Expense report
- **Works:** Summary RPC/CSV carry expense and payment aggregates
- **Does not work:** Reports screen does not present expense or payment-method detail; customer report is a visit count; downloaded CSV is not a complete customer report
- **Defect:** BUG-REPORT-001
- **Files:** `src/app/features/reports/reports.component.html:1`, `src/app/features/reports/reports.component.ts:1`
- **Route:** /expenses; /expenses/new

---

## Reports and Analytics (4 features)

### REP-005 — Expense reports
- **Works:** Summary RPC/CSV carry expense and payment aggregates
- **Does not work:** No expense or payment-method detail on reports screen
- **Defect:** BUG-REPORT-001
- **Route:** /reports

### REP-006 — Payment reports
- **Works:** Summary RPC/CSV carry expense and payment aggregates
- **Does not work:** No expense or payment-method detail on reports screen
- **Defect:** BUG-REPORT-001
- **Route:** /reports

### REP-010 — Customer reports
- **Works:** Summary RPC/CSV carry aggregates
- **Does not work:** Customer report is a visit count, not a complete customer report; CSV is incomplete
- **Defect:** BUG-REPORT-001
- **Route:** /reports

### REP-011 — Payment method breakdown
- **Works:** Summary RPC/CSV carry payment aggregates
- **Does not work:** No payment-method detail on reports screen
- **Defect:** BUG-REPORT-001
- **Route:** /reports

---

## Application Settings (3 features)

### SET-003 — Marathi language
- **Works:** Marathi can be selected in UI
- **Does not work:** Reload restores salon default; multiple feature templates contain English literals
- **Defect:** BUG-LANGUAGE-001
- **Files:** `src/app/core/services/salon-store.service.ts:245`, `src/app/features/settings/settings.component.ts:193`, `src/app/features/dashboard/dashboard.component.html:44`
- **Route:** /settings; /settings/salon

### SET-006 — User preferences
- **Works:** Other settings controls render
- **Does not work:** Language shortcut routes to /settings/salon instead of language controls
- **Defect:** BUG-SETTINGS-001
- **File:** `src/app/features/settings/settings.component.ts:60`
- **Route:** /settings; /settings/salon

### SET-007 — Settings persistence
- **Works:** Settings controls render
- **Does not work:** Marathi can be selected but reload restores salon default; business-setting persistence is a separate operation
- **Defect:** BUG-LANGUAGE-001
- **Route:** /settings; /settings/salon

---

## Authentication and Authorization (3 features)

### ROLE-006 — Permission management
- **Works:** Database capability grant passes isolated SQL; no privilege escalation observed
- **Does not work:** Browser role guard redirects granted employee from /services/new to /dashboard; component canOperate also restricts by role (inconsistent)
- **Defect:** BUG-ROLE-001
- **Files:** `src/app/app.routes.ts:67`, `src/app/core/services/salon-store.service.ts:87`
- **Route:** protected routes; /employees/:id

### ROLE-007 — Route-level authorization
- **Works:** Same as ROLE-006
- **Does not work:** Same role-guard inconsistency
- **Defect:** BUG-ROLE-001
- **Route:** protected routes; /employees/:id

### ROLE-008 — Component-level authorization
- **Works:** Same as ROLE-006
- **Does not work:** Same role-guard inconsistency
- **Defect:** BUG-ROLE-001
- **Route:** protected routes; /employees/:id

---

## Appointment Management (1 feature)

### APT-004 — Reschedule appointment
- **Works:** Reschedule dialog opens; local edit checks pass
- **Does not work:** Original 09:00–10:30 slot initializes end time to 09:30, changing duration unless manually corrected
- **Defect:** BUG-APT-001
- **Files:** `src/app/features/appointments/appointments.component.ts:1`, `src/app/features/appointments/appointments.component.html:1`
- **Route:** /appointments

---

## Workspace Navigation (1 feature)

### NAV-003 — Pending-payment shortcut and query state
- **Works:** Pending sidebar shortcut sets `?filter=pending` and navigation highlight
- **Does not work:** Payment component starts at "all" and does not read the query parameter
- **Defect:** BUG-NAV-001
- **File:** `src/app/shared/components/app-sidebar/app-sidebar.component.ts:1`
- **Route:** Authenticated shell

---

## Daily Closing (Additional) (3 features)

### CLOSE-001 — Business date selection
- **Works:** Closing date is read-only today; open-day reversal and audit exist
- **Does not work:** Refund-ledger and authorized historical adjustment workflows not established; closing date cannot be changed
- **Defect:** BUG-CLOSE-001
- **Files:** `src/app/features/daily-closing/daily-closing.component.html:3`, `src/app/core/services/salon-store.service.ts:844`
- **Route:** /closing

### CLOSE-007 — Refund adjustments
- **Works:** Open-day reversal and audit exist
- **Does not work:** Refund-ledger and authorized historical adjustment workflows not established
- **Defect:** BUG-CLOSE-001
- **Route:** /closing

### CLOSE-010 — Authorized adjustments and audit trail
- **Works:** Open-day reversal and audit exist
- **Does not work:** Refund-ledger and authorized historical adjustment workflows not established; existing project policy restricts past-day changes
- **Defect:** BUG-CLOSE-001
- **Route:** /closing

---

## Summary by Defect Cluster

| Defect | Features Affected |
|--------|------------------|
| BUG-DASH-002 (Math.round paise loss) | DASH-001, DASH-002, DASH-007, DASH-008, DASH-010, DASH-017, DASH-018, DASH-019 |
| BUG-RECEIPT-001 (wrong paid/balance) | BILL-003, BILL-007, PAY-007, DUE-004 |
| BUG-CLOSE-001 (closing date read-only) | CLOSE-001, CLOSE-007, CLOSE-010 |
| BUG-REPORT-001 (reports lack detail) | EXP-012, REP-005, REP-006, REP-010, REP-011 |
| BUG-ROLE-001 (role guard inconsistency) | ROLE-006, ROLE-007, ROLE-008 |
| BUG-LANGUAGE-001 (reload resets language) | SET-003, SET-007 |
| BUG-POS-001 (no quantity control) | POS-007, BILL-005 |
| BUG-BILL-001 (search/filter gaps) | BILL-009, BILL-010 |
| BUG-NAV-001 (query param ignored) | DUE-009, NAV-003 |
| BUG-APT-001 (reschedule duration bug) | APT-004 |
| BUG-DASH-004 (monthly range gap) | DASH-003 |
| BUG-SETTINGS-001 (wrong settings route) | SET-006 |
