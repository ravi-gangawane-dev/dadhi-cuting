# CHARUSADH — Failed Features

**Total Failed Features:** 12  
**Definition:** Feature exists, but its primary functionality does not work.

---

## Failed Features List

| ID | Module | Feature | Primary Defect | Route | Severity | Priority |
|----|--------|---------|----------------|-------|----------|----------|
| CUST-002 | Customer Management | Customer listing | Hosted SELECT contracts fail — `customers.active` absent; HTTP 400 | /customers | HIGH | P1 |
| CUST-005 | Customer Management | Customer archiving | Hosted SELECT contracts fail — `customers.active` absent; HTTP 400 | /customers | HIGH | P1 |
| CUST-006 | Customer Management | Customer search | Hosted SELECT contracts fail — `customers.active` absent; HTTP 400 | /customers | HIGH | P1 |
| CUST-007 | Customer Management | Pagination | Hosted SELECT contracts fail — `customers.active` absent; HTTP 400 | /customers | HIGH | P1 |
| SVC-001 | Service Management | Service creation | Hosted SELECT contracts fail — `services.description`/`image_url` absent; HTTP 400 | /catalog/services | HIGH | P1 |
| SVC-004 | Service Management | Service editing | Hosted SELECT contracts fail — `services.description`/`image_url` absent; HTTP 400 | /catalog/services | HIGH | P1 |
| SVC-009 | Service Management | Service description | Hosted SELECT contracts fail — `services.description` absent; HTTP 400 | /catalog/services | HIGH | P1 |
| SVC-010 | Service Management | Service image | Hosted SELECT contracts fail — `services.image_url` absent; HTTP 400 | /catalog/services | HIGH | P1 |
| SET-004 | Application Settings | Date format configuration | Hosted SELECT contracts fail — `salons.date_format` absent; HTTP 400 | /settings; /settings/salon | HIGH | P1 |
| SET-005 | Application Settings | Receipt preferences | Hosted SELECT contracts fail — `salons.receipt_preferences` absent; HTTP 400 | /settings; /settings/salon | HIGH | P1 |
| BILL-010 | Billing and Invoice Management | Receipt sharing | Share copies authenticated receipt URL; signed-out recipient redirected to login; not remotely reachable on localhost | /payments; /payments/collect; /receipts/:id | MEDIUM | P2 |
| DASH-005 | Dashboard | Today's transactions | Transaction card uses service-unit count — two invoices with three items display 3 transactions | /dashboard | MEDIUM | P2 |

---

## Failure Details by Severity

### HIGH / P1 (10 features) — All caused by BUG-DEPLOY-001

**Root Cause:** Eight hosted database migrations remain unapplied. Missing columns: `customers.active`, `services.description`, `services.image_url`, `salons.date_format`, `salons.receipt_preferences`.

**Affected Files:**
- `src/app/core/data-access/salon-data.service.ts:75-78` — `customersPage()` queries `customers.active`
- `src/app/core/services/salon-store.service.ts:708-738` — `addService()`/`updateService()`/`updateServiceImage()` write `description`/`image_url`
- `supabase/migrations/202612190001_customer_archiving.sql` through `202612190008_service_description_limit.sql`

**Fix:** Review and apply all eight pending migrations to dedicated staging, then test compatibility and rollback/backup before authorized production release.

**Regression Impact:** Customer listing, archiving, search, pagination; service creation, editing, description, image; date format configuration; receipt preferences.

---

### MEDIUM / P2 (2 features)

#### BILL-010 — Receipt sharing
- **Defect:** BUG-SHARE-001
- **Root Cause:** Share copies the current authenticated receipt URL. A signed-out recipient is redirected to login; on localhost it is also not remotely reachable.
- **Files:** `src/app/features/payments/receipt/receipt.component.ts:98`, `src/app/app.routes.ts:128`
- **Fix:** Provide an authorized shareable receipt artifact or an explicitly designed secure recipient flow; do not remove authentication from the staff route.

#### DASH-005 — Today's transactions
- **Defect:** BUG-DASH-003
- **Root Cause:** Confirmed: `todayVisits` feeds customers and `todayServicesCount` feeds transactions. Two invoices with three items display 3 transactions instead of 2.
- **File:** `src/app/features/dashboard/dashboard.component.ts:150`
- **Fix:** Define distinct customer and transaction identifiers and aggregate separately; test walk-ins, repeats and multiple items.

---

## Features Preventing Production Deployment

All 12 failed features prevent production deployment, but the 10 HIGH-severity features (CUST-002, CUST-005, CUST-006, CUST-007, SVC-001, SVC-004, SVC-009, SVC-010, SET-004, SET-005) are the most critical because they completely break core customer and service management on the hosted environment.

## Failures Affecting Billing and Financial Calculations

- BILL-010 — Receipt sharing cannot be used by customers (auth barrier)

## Failures Affecting Customer Data

- CUST-002 — Customer listing fails (HTTP 400)
- CUST-005 — Customer archiving fails
- CUST-006 — Customer search fails
- CUST-007 — Pagination fails

## Security Vulnerabilities

- BILL-010 — Receipt sharing relies on authenticated URL; no secure recipient flow for signed-out users

## Data Integrity Issues

- None confirmed in failed features (all failures are schema-contract or navigation issues, not data corruption)

## Critical Workflow Failures

- All 12 failed features block critical business workflows (customer management, service management, settings, dashboard transactions, receipt sharing)

---

## Retest Status

| ID | Retest Status |
|----|--------------|
| CUST-002 | Pending (requires migration application) |
| CUST-005 | Pending (requires migration application) |
| CUST-006 | Pending (requires migration application) |
| CUST-007 | Pending (requires migration application) |
| SVC-001 | Pending (requires migration application) |
| SVC-004 | Pending (requires migration application) |
| SVC-009 | Pending (requires migration application) |
| SVC-010 | Pending (requires migration application) |
| SET-004 | Pending (requires migration application) |
| SET-005 | Pending (requires migration application) |
| BILL-010 | Pending (requires secure share flow implementation) |
| DASH-005 | Pending (requires transaction identifier fix) |
