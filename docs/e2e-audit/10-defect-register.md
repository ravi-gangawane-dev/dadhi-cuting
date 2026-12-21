# CHARUSADH — Defect Register

**Total Defects:** 29 (4 High, 23 Medium, 2 Low)  
**No confirmed critical defects**  
**Application code and schemas were unchanged during audit**

---

## Defect Summary by Severity

| Severity | Count | Priority Range |
|----------|-------|----------------|
| High | 4 | P1 |
| Medium | 23 | P2 |
| Low | 2 | P3 |

---

## High Severity Defects (4)

### BUG-DEPLOY-001 — Missing hosted database columns (10 features affected)

| Field | Value |
|-------|-------|
| **Defect ID** | BUG-DEPLOY-001 |
| **Severity** | High |
| **Priority** | P1 |
| **Module** | Customer Management, Service Management, Application Settings |
| **Features** | CUST-002, CUST-005, CUST-006, CUST-007, SVC-001, SVC-004, SVC-009, SVC-010, SET-004, SET-005 |
| **Routes** | /customers, /catalog/services, /settings; /settings/salon |
| **Preconditions** | Audited source snapshot; hosted Supabase project `qtsvejbzvdizavoevnoi` |
| **Steps to Reproduce** | 1. Open /customers on hosted environment. 2. Observe HTTP 400 on customer GET. 3. Open /catalog/services. 4. Observe service creation/edit failures. 5. Open /settings/salon. 6. Observe date format/receipt preferences failures. |
| **Expected Result** | All schema contracts succeed; columns `customers.active`, `services.description`, `services.image_url`, `salons.date_format`, `salons.receipt_preferences` exist. |
| **Actual Result** | Hosted SELECT contracts fail; columns absent; customer GET returns HTTP 400. |
| **Root Cause** | Eight hosted database migrations remain unapplied (202612190001 through 202612190008). |
| **Affected Files** | `src/app/core/data-access/salon-data.service.ts:75-78`; `src/app/core/services/salon-store.service.ts:708-738`; `supabase/migrations/20261219*.sql` |
| **API Details** | Customer GET → HTTP 400 on hosted; local implementations pass isolated tests. |
| **Evidence** | `evidence/live-tests.json`; `evidence/hosted-schema.json` |
| **Recommended Fix** | Review and apply all eight pending migrations to dedicated staging, then test compatibility and rollback/backup before authorized production release. |
| **Regression Impact** | Customer listing, archiving, search, pagination; service creation, editing, description, image; date format configuration; receipt preferences. |
| **Retest Status** | Failed (pending migration application) |

---

## Medium Severity Defects (23)

### BUG-DASH-002 — Math.round discards paise (8 features)

| Field | Value |
|-------|-------|
| **Defect ID** | BUG-DASH-002 |
| **Severity** | Medium |
| **Priority** | P2 |
| **Features** | DASH-001, DASH-002, DASH-007, DASH-008, DASH-010, DASH-017, DASH-018, DASH-019 |
| **Route** | /dashboard |
| **Actual** | `money()` uses `Math.round`: ₹600.75 → ₹601, ₹20.20 → ₹20 |
| **File** | `src/app/features/dashboard/dashboard.component.ts:129-131` |
| **Fix** | Replace `Math.round` with proper 2-decimal currency formatting (`toFixed(2)` or `Intl.NumberFormat`) |
| **Retest Status** | Pending |

### BUG-DASH-003 — Today's transactions miscount (2 features)

| Field | Value |
|-------|-------|
| **Defect ID** | BUG-DASH-003 |
| **Severity** | Medium |
| **Priority** | P2 |
| **Features** | DASH-004, DASH-005 |
| **Route** | /dashboard |
| **Actual** | `todayVisits` feeds customers and `todayServicesCount` feeds transactions; two invoices with three items display 3 transactions |
| **File** | `src/app/features/dashboard/dashboard.component.ts:150` |
| **Fix** | Define distinct customer and transaction identifiers; aggregate separately |
| **Retest Status** | Pending |

### BUG-DASH-004 — Monthly revenue range gap (1 feature)

| Field | Value |
|-------|-------|
| **Defect ID** | BUG-DASH-004 |
| **Severity** | Medium |
| **Priority** | P2 |
| **Features** | DASH-003 |
| **Route** | /dashboard |
| **Actual** | KPI cards remain today; revenue chart remains last seven days; no complete selected-range dashboard/monthly aggregate |
| **File** | `src/app/features/dashboard/dashboard.component.html:44` |
| **Fix** | Wire KPI cards and chart to selected date range |
| **Retest Status** | Pending |

### BUG-RECEIPT-001 — Incorrect paid/balance totals (5 features)

| Field | Value |
|-------|-------|
| **Defect ID** | BUG-RECEIPT-001 |
| **Severity** | Medium |
| **Priority** | P2 |
| **Features** | BILL-003, BILL-007, PAY-007, DUE-004, BILL-011 |
| **Route** | /payments; /payments/collect; /receipts/:id |
| **Actual** | Synthetic invoice INR 200, actual cash received INR 50: receipt shows Paid INR 200 and Balance INR 0. Pending INR 150 is a display-only payment row included in the sum. |
| **Files** | `src/app/features/payments/receipt/receipt.component.ts:130`; `src/app/core/services/salon-store.service.ts:908`; `src/app/core/data-access/salon-mappers.ts:184` |
| **Fix** | Recalculate outstanding as `entry.total - sum(actual payments)`; exclude display-only pending rows from paid sum |
| **Retest Status** | Pending |

### BUG-CLOSE-001 — Closing date read-only (3 features)

| Field | Value |
|-------|-------|
| **Defect ID** | BUG-CLOSE-001 |
| **Severity** | Medium |
| **Priority** | P2 |
| **Features** | CLOSE-001, CLOSE-007, CLOSE-010 |
| **Route** | /closing |
| **Actual** | Closing date is read-only; refund-ledger and authorized historical adjustment workflows not established |
| **Files** | `src/app/features/daily-closing/daily-closing.component.html:3`; `src/app/core/services/salon-store.service.ts:844` |
| **Fix** | Implement closing date edit with authorization; establish refund-ledger workflow |
| **Retest Status** | Pending |

### BUG-REPORT-001 — Reports lack detail (5 features)

| Field | Value |
|-------|-------|
| **Defect ID** | BUG-REPORT-001 |
| **Severity** | Medium |
| **Priority** | P2 |
| **Features** | EXP-012, REP-005, REP-006, REP-010, REP-011 |
| **Route** | /reports; /expenses; /expenses/new |
| **Actual** | Summary RPC/CSV carry aggregates, but reports screen lacks expense/payment-method detail; customer report is visit count only |
| **Files** | `src/app/features/reports/reports.component.html:1`; `src/app/features/reports/reports.component.ts:1` |
| **Fix** | Add expense and payment-method detail to reports; complete customer report |
| **Retest Status** | Pending |

### BUG-ROLE-001 — Role guard inconsistency (3 features)

| Field | Value |
|-------|-------|
| **Defect ID** | BUG-ROLE-001 |
| **Severity** | Medium |
| **Priority** | P2 |
| **Features** | ROLE-006, ROLE-007, ROLE-008 |
| **Route** | protected routes; /employees/:id |
| **Actual** | Browser role guard redirects granted employee from /services/new to /dashboard; component canOperate also restricts by role |
| **Files** | `src/app/app.routes.ts:67`; `src/app/core/services/salon-store.service.ts:87` |
| **Fix** | Align route guard and component-level authorization; ensure granted employees can access permitted routes |
| **Retest Status** | Pending |

### BUG-LANGUAGE-001 — Reload resets language (2 features)

| Field | Value |
|-------|-------|
| **Defect ID** | BUG-LANGUAGE-001 |
| **Severity** | Medium |
| **Priority** | P2 |
| **Features** | SET-003, SET-007 |
| **Route** | /settings; /settings/salon |
| **Actual** | Marathi can be selected but reload restores salon default; English literals in templates |
| **Files** | `src/app/core/services/salon-store.service.ts:245`; `src/app/features/settings/settings.component.ts:193` |
| **Fix** persist language selection across reload; replace English literals with translatable strings |
| **Retest Status** | Pending |

### BUG-POS-001 — No quantity control (2 features)

| Field | Value |
|-------|-------|
| **Defect ID** | BUG-POS-001 |
| **Severity** | Medium |
| **Priority** | P2 |
| **Features** | POS-007, BILL-005 |
| **Route** | /services/new; /payments; /payments/collect |
| **Actual** | Database supports quantity, but UI has no quantity control; payload sets `quantity: 1` |
| **File** | `src/app/core/services/salon-store.service.ts:481` |
| **Fix** | Add quantity control to POS UI; pass quantity through service-entry payload |
| **Retest Status** | Pending |

### BUG-BILL-001 — Search/filter gaps (2 features)

| Field | Value |
|-------|-------|
| **Defect ID** | BUG-BILL-001 |
| **Severity** | Medium |
| **Priority** | P2 |
| **Features** | BILL-009, BILL-010 |
| **Route** | /payments; /payments/collect |
| **Actual** | Search matches customer/employee/reference, not invoice ID; method filters lack "card" |
| **File** | `src/app/features/payments/payments-list/payments-list.component.ts:23` |
| **Fix** | Add invoice ID search; add "card" payment method filter |
| **Retest Status** | Pending |

### BUG-NAV-001 — Query parameter ignored (2 features)

| Field | Value |
|-------|-------|
| **Defect ID** | BUG-NAV-001 |
| **Severity** | Medium |
| **Priority** | P2 |
| **Features** | DUE-009, NAV-003 |
| **Route** | /payments; Authenticated shell |
| **Actual** | Sidebar sets `?filter=pending` but payment component starts at "all" and ignores query param |
| **Files** | `src/app/features/payments/payments-list/payments-list.component.ts`; `src/app/shared/components/app-sidebar/app-sidebar.component.ts:1` |
| **Fix** | Payment component must read and apply `?filter=` query parameter on navigation |
| **Retest Status** | Pending |

### BUG-APT-001 — Reschedule duration bug (1 feature)

| Field | Value |
|-------|-------|
| **Defect ID** | BUG-APT-001 |
| **Severity** | Medium |
| **Priority** | P2 |
| **Features** | APT-004 |
| **Route** | /appointments |
| **Actual** | 09:00–10:30 slot initializes end time to 09:30, changing 90-minute duration to 30 minutes |
| **Files** | `src/app/features/appointments/appointments.component.ts:1`; `src/app/features/appointments/appointments.component.html:1` |
| **Fix** | Preserve original appointment duration when opening reschedule dialog |
| **Retest Status** | Pending |

### BUG-SHARE-001 — Receipt sharing auth barrier (1 feature)

| Field | Value |
|-------|-------|
| **Defect ID** | BUG-SHARE-001 |
| **Severity** | Medium |
| **Priority** | P2 |
| **Features** | BILL-010 |
| **Route** | /payments; /payments/collect; /receipts/:id |
| **Actual** | Share copies authenticated URL; signed-out recipient redirected to login; not remotely reachable on localhost |
| **Files** | `src/app/features/payments/receipt/receipt.component.ts:98`; `src/app/app.routes.ts:128` |
| **Fix** | Provide authorized shareable receipt artifact or secure recipient flow |
| **Retest Status** | Pending |

### BUG-SETTINGS-001 — Wrong settings route (1 feature)

| Field | Value |
|-------|-------|
| **Defect ID** | BUG-SETTINGS-001 |
| **Severity** | Medium |
| **Priority** | P2 |
| **Features** | SET-006 |
| **Route** | /settings; /settings/salon |
| **Actual** | Language shortcut routes to /settings/salon instead of language controls |
| **File** | `src/app/features/settings/settings.component.ts:60` |
| **Fix** | Route language shortcut to language controls panel |
| **Retest Status** | Pending |

---

## Low Severity Defects (2)

| Defect ID | Severity | Priority | Feature(s) | Description |
|-----------|----------|----------|------------|-------------|
| BUG-CURRENCY-001 | Low | P2 | SET-002 | No currency configuration control; fixed INR display |
| BUG-EXP-001 | Low | P2 | EXP-005 | Expense report lacks detail (covered under BUG-REPORT-001) |

---

## Defects by Module

| Module | Defect Count | Defect IDs |
|--------|-------------|------------|
| Dashboard | 3 | BUG-DASH-002, BUG-DASH-003, BUG-DASH-004 |
| Billing and Invoice | 3 | BUG-RECEIPT-001, BUG-BILL-001, BUG-SHARE-001 |
| Customer Management | 1 | BUG-DEPLOY-001 |
| Service Management | 1 | BUG-DEPLOY-001 |
| Application Settings | 3 | BUG-DEPLOY-001, BUG-LANGUAGE-001, BUG-SETTINGS-001, BUG-CURRENCY-001 |
| Payment Management | 1 | BUG-RECEIPT-001 |
| Pending Payment Management | 1 | BUG-NAV-001 |
| Appointment Management | 1 | BUG-APT-001 |
| Reports and Analytics | 1 | BUG-REPORT-001 |
| Expense Management | 1 | BUG-REPORT-001 |
| POS / Quick Service Entry | 1 | BUG-POS-001 |
| Daily Closing | 1 | BUG-CLOSE-001 |
| Authentication and Authorization | 1 | BUG-ROLE-001 |
| Workspace Navigation | 1 | BUG-NAV-001 |

---

## Production-Blocking Defects

The following defects must be resolved before production release:

1. **BUG-DEPLOY-001** — 10 features completely fail on hosted (High/P1)
2. **BUG-RECEIPT-001** — Financial calculation errors in receipts (Medium/P2)
3. **BUG-DASH-002** — Paise rounding in all monetary displays (Medium/P2)
4. **BUG-DASH-003** — Dashboard transaction miscounting (Medium/P2)

All other defects are medium/low and should be addressed in a post-release patch cycle.