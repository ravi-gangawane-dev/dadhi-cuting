# Employee / Barber failed-permissions implementation plan

Date: 2026-12-22, Asia/Calcutta. Status: plan only; application changes have not started.

## Objective and scope

Resolve the 11 FAIL assessments in the saved December 21 audit. Several assessments share a root cause, so implement them in coordinated changes rather than eleven separate patches. Preserve owner, manager, receptionist and accountant behavior and salon isolation.

The user excluded the eight NOT IMPLEMENTED items: CFG01, CFG02, CFG03, CFG05, CFG06, CFG07, CFG08 and CFG09. Do not add their configuration controls, discount limits, correction-request workflow or colleague-availability feature. Historical audit results remain historical; exclusions do not turn failures or missing features into passes.

### Proposed behavior for implementation

- An active employee with an active salon membership can create their own transactions, create/select customers through a limited POS interface, record payments against their own transactions, and read their own receipts. This deliberately changes the historical read-only employee default to satisfy the failed audit's expected workflow.
- Derive the employee and salon from authenticated server context. Reject a supplied colleague employee ID, cross-salon resource ID, missing employee mapping or inactive employee mapping.
- Employees cannot apply discounts. Reject nonzero employee discounts on the server and remove the employee discount input. This is the proposed resolution for ACT17 without implementing the excluded discount toggle or maximum-limit feature. Preserve authorized non-employee discount behavior.
- Payment access is limited to own transactions; no separate configurable pending-payment permission or salon-wide collection access is added. Existing own outstanding balances can use the same self-scoped payment operation.
- Existing additive capability grants must not expand an employee's financial access to other employees. Revoking an additive grant does not remove the new role-default self-service access; disabling membership or archiving the employee must block it.
- Personal transaction/performance views may expose existing own history, but no history-visibility setting is added. No commission-visibility or receipt-sharing setting is added.

These are explicit planning assumptions, not claims about the existing application. ACT17 will be recorded as resolved under a revised fixed-denial policy, not as delivery of configurable discounts.

## Implementation sequence

### 1. Establish the permission contract and regression cases

Map operations to role defaults, existing grants, feature availability and resource ownership. Use the same named operations in route checks, navigation, UI controls and server tests. Keep server authorization authoritative.

Add focused regression coverage in the existing database and browser harnesses for the failed IDs below. Include employee A, colleague B, another salon and positive owner/manager/receptionist cases. Preserve the original evidence and record new runs separately.

Acceptance: every failed ID has an explicit expected result; ACT17's changed policy and the eight exclusions are documented. Tests distinguish default self-service from additive grants.

### 2. Fix server ownership and data access before opening UI routes

Create a new forward migration; do not rewrite already-applied migrations.

- Update `create_service_entry` to authorize narrow employee self-service, resolve the active employee identity, reject colleague assignment and enforce zero employee discount. Validate customer/service salon membership and calculate prices/totals on the server.
- Update `record_payment` to allow active employees to pay only their own salon transactions. Validate amounts, remaining balance and idempotency; denied requests must persist no changes.
- Review all applicable RLS policies together, including permissive grant policies. Remove the salon-wide employee financial read expansion from `record_services`; scope entries, items, payments, receipts and report aggregates to the authenticated employee.
- Supply limited customer lookup/create operations for POS. Return only fields needed for identification, enforce salon scoping, and avoid exposing unrestricted notes or other employees' financial history. Do not open unrestricted customer administration merely to support selection.
- Ensure active membership and employee mapping are checked for both default and granted operations. Constrain any additional read path used by personal appointments or performance before exposing it in navigation.

Primary references: `supabase/migrations/202610240001_core.sql`, `supabase/migrations/202610250006_staff_permissions.sql`, later migrations affecting these objects, and `scripts/rbac-audit/barber-database.mjs`.

Acceptance: own create/payment/customer operations succeed; colleague and cross-salon requests, inactive identities and employee discounts fail without writes. Existing broad grants cannot bypass these checks. Authorized staff workflows continue to pass.

### 3. Align frontend authorization and complete POS/payment/receipt

- Replace fixed-role-only decisions for affected operations in `salon-store.service.ts`, `auth.guard.ts` and `app.routes.ts` with shared effective-access checks. Preserve feature gates and unrelated administrative restrictions.
- Load the caller's existing capability state through correctly scoped grants/RLS; clear stale authorization state after logout, salon changes and refresh. Never treat read errors as a successful permission load.
- In `add-service.component.ts` and its template, select the authenticated employee after store loading and lock employee selection for employees. Show an actionable blocked state if the mapping is unavailable. Keep staff selection for authorized administrative roles.
- Connect limited customer lookup and creation to POS; support the existing walk-in path.
- Update payment screens to load the authorized transaction by ID and obtain amount, balance and ownership from the server. Query-string amounts and employee names are display hints, not authority.
- Ensure own payment rows populate receipts correctly. Refresh transaction, payment, receipt and dashboard state after writes, including partial payments and retried submissions.

Acceptance: an employee completes customer selection/creation → service save → payment → receipt, with correct employee, totals and remaining balance. A direct URL, refresh or manipulated request cannot expose a colleague transaction. Double submission does not duplicate a charge or payment.

### 4. Correct dashboard metrics and employee navigation

- Fix the transaction KPI in `dashboard.component.ts` to count transaction entries rather than service units. Verify the aggregate's meaning before reusing `todayVisits`; retain a separate service count where displayed. Keep the displayed time period and salon timezone consistent.
- Filter quick actions through the same access rules and link Quick Service Entry to the working POS flow.
- Update `app-sidebar.component.ts` and desktop/mobile templates to provide My Dashboard, Quick Service Entry, My Transactions, My Appointments, My Performance, My Profile and Logout, subject to applicable feature availability.
- Reuse suitable existing pages with self-scoped modes; add a small personal view only where reuse would expose administration. Personal profile access must not unlock salon settings or role management. My Appointments does not introduce colleague availability or new rescheduling permissions.

Acceptance: all seven expected destinations/actions work on desktop and mobile; no administrative links appear for ordinary employees. Two transactions containing five service units show two transactions. Another employee's records do not change personal metrics.

### 5. Verify and update reports

Run focused unit/guard tests, `npm run test:db`, `npm test -- --watch=false`, the development build and the targeted audit database/capability/browser harnesses. Test fresh login fixtures, refresh, direct links, own/colleague records, partial payments, retries, grants/revocations and inactive accounts.

Inspect `scripts/rbac-audit/report.mjs` before regenerating reports: it contains hardcoded finding descriptions and expectations. Update it to reflect actual new evidence and the explicit policy changes; do not relabel old results or weaken ownership assertions to manufacture passes. Keep the original dated report available.

Repeat authentication, HTTP/RPC authorization, deployed RLS and payment persistence tests in an isolated Supabase environment before claiming deployed verification. The previous report records that Docker/Podman were unavailable and the linked hosted project was not confirmed as non-production. Recheck environment availability at implementation time. Do not use an unidentified hosted environment for test mutations.

Acceptance: all 11 assessments have fresh evidence or an explicit remaining blocker. The eight excluded options remain out of implementation scope. Report local and deployed results separately; do not declare the entire application secure just because these eleven assessments pass.

## Traceability for the 11 failed assessments

| ID | Implementation | Required acceptance evidence |
|---|---|---|
| ACT07 | Steps 2–3: self-owned service creation and POS route | Default active employee saves own transaction; colleague assignment rejected |
| ACT15 | Steps 2–3: own-payment authorization and route | Own full/partial payment succeeds; colleague payment denied |
| ACT17 | Steps 2–3: fixed employee discount denial | Nonzero discount rejected by backend even with existing broad grant; employee input absent |
| ACT19 | Steps 2–3: limited customer creation | Employee creates same-salon customer through supported workflow; foreign salon rejected |
| ACT20 | Steps 2–3: limited customer selection | Existing same-salon customer selectable without notes or unrelated financial exposure |
| DASH03 | Step 4: transaction count | Multi-service fixture counts entries rather than units |
| DASH09 | Steps 3–4: authorized quick action | Dashboard action opens working employee POS |
| POS02 | Steps 2–3: identity-derived locked employee | UI remains locked to caller; forged colleague ID rejected |
| POS04 | Step 2: server-owned transaction identity | Persisted employee and creator match authenticated identity |
| POS06 | Step 3: complete workflow | Browser completes save/payment/receipt; correct balance and no duplicate retry |
| NAV01 | Step 4: personal navigation | Seven destinations/actions verified on desktop/mobile and direct refresh |

## Delivery boundaries

Deliver in order: server migration and authorization tests; frontend authorization and transaction flow; navigation and metric correction; verification evidence and refreshed report. Do not enable the employee UI in a deployed build before its server restrictions are deployed and verified.

Dependencies include the previously reported cross-employee financial reads, payment-row visibility and capability readback defects where they prevent safe completion of this workflow. Other audit findings are not automatically included. Preserve unrelated staged files. No commit, push, deployment or hosted data mutation is part of this planning task.
