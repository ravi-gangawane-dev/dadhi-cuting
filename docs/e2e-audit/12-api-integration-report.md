# CHARUSADH — API Integration Report

**Backend:** Supabase (PostgreSQL + PostgREST + Auth + Storage)  
**Frontend:** Angular 22.2.2  
**API Client:** @supabase/supabase-js ^2.118.0  
**Project:** qtsvejbzvdizavoevnoi (hosted)

---

## API Architecture

The application uses Supabase client directly from Angular services. There is no separate backend API layer — all data access goes through Supabase PostgREST endpoints.

**Data Access Layer:** `src/app/core/data-access/salon-data.service.ts`
- `list()` — Generic paginated SELECT from any table
- `insert()` — INSERT into any table
- `update()` — UPDATE any table with salon_id tenant isolation
- `remove()` — DELETE any table with salon_id tenant isolation
- `rpc()` — Call Supabase RPC functions
- `report()` — Call `report_summary` RPC
- `customersPage()` — Paginated customer search with `active` filter

**Service Layer:** `src/app/core/services/salon-store.service.ts`
- Wraps `SalonDataService` with Angular signals
- Manages salon, employees, customers, services, entries, payments, expenses, appointments
- Computed properties for dashboard metrics (todayRevenue, todayVisits, todayServicesCount, etc.)

---

## Supabase RPC Functions

| Function | Args | Returns | Status |
|----------|------|---------|--------|
| `create_my_salon` | p_name | string | Implemented |
| `email_for_mobile` | p_mobile | string \| null | Implemented |
| `is_platform_admin` | — | boolean | Implemented |
| `set_member_active` | p_salon, p_user, p_active | string | Implemented |
| `set_member_role` | p_salon, p_user, p_role | string | Implemented |
| `set_member_permission` | p_salon, p_user, p_permission, p_granted | undefined | Implemented |
| `feature_state` | p_salon | Json | Implemented |
| `platform_feature_set` | p_key, p_platform_enabled, p_lifecycle | undefined | Implemented |
| `platform_salon_feature` | p_salon, p_key, p_enabled | undefined | Implemented |
| `void_service_entry` | p_salon, p_entry, p_reason | string | Implemented |
| `void_payment` | p_salon, p_payment, p_reason | string | Implemented |
| `create_service_entry` | p_salon, p_employee, p_customer, p_items, p_discount, p_notes, p_request | string | Implemented |
| `record_payment` | p_salon, p_entry, p_parts, p_confirmation, p_request | string | Implemented |
| `close_business_day` | p_salon, p_date, p_opening, p_counted | string | Implemented |
| `report_summary` | p_salon, p_from, p_to | Json | Implemented |

---

## API Integration Issues

### Issue 1: Hosted Schema Contract Failures (BUG-DEPLOY-001)

**Impact:** 10 features completely fail on hosted environment

**Affected API Calls:**
- `customersPage()` — queries `customers.active` column → HTTP 400 (column absent)
- `addService()` — inserts `description` column → fails (column absent)
- `updateService()` — updates `description`/`image_url` → fails (columns absent)
- `updateServiceImage()` — updates `image_url` → fails (column absent)
- Settings read/write `date_format`/`receipt_preferences` on `salons` → fails (columns absent)

**Root Cause:** 8 migrations unapplied on hosted Supabase project.

**Fix:** Apply migrations 202612190001 through 202612190008 to hosted project.

---

### Issue 2: Receipt Paid/Balance Calculation (BUG-RECEIPT-001)

**Impact:** Financial integrity — receipts show incorrect Paid/Balance totals

**Affected API Calls:**
- `store.getReceipt(id)` — returns entry and payments
- `getTotalPaid()` — sums `payments[].amount` (includes display-only pending rows)
- `getOutstanding()` — `entry.total - getTotalPaid()`

**Root Cause:** Pending payment rows are included in the paid sum, causing outstanding to show 0 when partial payment has been made.

**Fix:** Filter payments to only include actual paid amounts; exclude display-only pending rows from the sum.

---

### Issue 3: Dashboard Money Rounding (BUG-DASH-002)

**Impact:** All monetary values lose paise precision

**Affected API Calls:**
- `store.todayRevenue()` → `DashboardComponent.money()`
- `store.todayExpenses()` → `DashboardComponent.money()`
- `store.todayPending()` → `DashboardComponent.money()`
- `store.paymentMethodTotals()` → collections display

**Root Cause:** `money()` function uses `Math.round()` instead of 2-decimal formatting.

**Fix:** Replace `Math.round` with `toFixed(2)` or `Intl.NumberFormat('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })`.

---

### Issue 4: Dashboard Transaction Miscount (BUG-DASH-003)

**Impact:** Today's transactions count is wrong

**Affected API Calls:**
- `store.todayServicesCount()` — feeds "Today's transactions" KPI
- `store.todayVisits()` — feeds "Today's customers" KPI

**Root Cause:** `todayVisits` feeds customers and `todayServicesCount` feeds transactions — conflating visits and service units.

**Fix:** Define distinct customer and transaction identifiers; aggregate separately.

---

### Issue 5: Missing Quantity Control (BUG-POS-001)

**Impact:** Cannot sell multiple quantities of a service

**Affected API Calls:**
- `store.addServiceEntry()` — payload sets `quantity: 1` hardcoded

**Root Cause:** UI has no quantity control; service-entry payload hardcodes quantity.

**Fix:** Add quantity field to POS UI; pass quantity through create_service_entry RPC.

---

### Issue 6: Search/Filter Limitations (BUG-BILL-001)

**Impact:** Cannot search by invoice ID; cannot filter by card payment

**Affected API Calls:**
- `paymentsList()` — search matches customer/employee/reference only

**Root Cause:** Search implementation doesn't include invoice ID; method filter options don't include "card".

**Fix:** Add invoice ID to search fields; add "card" to payment method filter.

---

### Issue 7: Query Parameter Ignored (BUG-NAV-001)

**Impact:** Pending-payment filter shortcut doesn't work

**Affected API Calls:**
- `paymentsList()` — starts at "all", ignores `?filter=pending` query param

**Root Cause:** Payment component doesn't read route query parameters.

**Fix:** Read and apply `?filter=` query parameter on component initialization.

---

## API Test Coverage

| Test Type | Count | Status |
|-----------|-------|--------|
| Isolated SQL checks | 97 | Passed |
| Unit assertions | 69 | Passed |
| Live hosted API tests | Not performed | Blocked (no staging credentials) |
| API response validation | Partial | Local only |

---

## Recommendations

1. Apply 8 pending migrations to hosted Supabase project
2. Fix receipt paid/balance calculation before any payment-related release
3. Fix dashboard money rounding (replace Math.round)
4. Fix dashboard transaction counting (distinct identifiers)
5. Add quantity control to POS
6. Add invoice ID search and card filter
7. Fix query parameter handling for pending-payment filter
