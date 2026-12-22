# Failed permissions and unique defect details

Audit date: 2026-12-21, Asia/Calcutta. Baseline: e3c2b15.

**Evidence boundary:** PASS/FAIL/PARTIAL refer only to the cited repository-source, disposable PGlite or intercepted-browser scope. Actual Supabase Auth, HTTP API authorization, deployed RLS and Edge functions remain BLOCKED. No production accounts, schemas or data were changed. No tests bypassed real authentication; SQL identities and Auth responses were synthetic fixtures.

| ID | Module | Permission / feature | Expected | Status | Actual / limitation | Evidence | Defect IDs |
|---|---|---|---|---|---|---|---|
| ACT07 | POS / Service Entry | Create own transaction | Allowed | FAIL | Default employee RPC rejects; route denies even after grant | [DB07](evidence/sanitized-logs/database-results.json), [UI-granted-route-6](evidence/sanitized-logs/browser-results.json) | BAR-01, BAR-02 |
| ACT15 | Payment Management | Record own transaction payment | Allowed | FAIL | Default employee RPC and collection route deny access | [DB11](evidence/sanitized-logs/database-results.json), [UI-desktop-route-9](evidence/sanitized-logs/browser-results.json) | BAR-01, BAR-02 |
| ACT17 | POS / Service Entry | Apply discounts | Configurable | FAIL | Broad creation capability accepts discount without distinct permission or maximum | [DB32](evidence/sanitized-logs/database-results.json) | BAR-05, BAR-11 |
| ACT19 | Customer Management | Create customer | Allowed | FAIL | Default RLS insert and customer route deny employee | [DB08](evidence/sanitized-logs/database-results.json), [UI-desktop-route-7](evidence/sanitized-logs/browser-results.json) | BAR-01 |
| ACT20 | Customer Management | Select existing customer | Allowed | FAIL | Default customer SELECT empty; POS inaccessible | [DB09](evidence/sanitized-logs/database-results.json), [UI-desktop-route-6](evidence/sanitized-logs/browser-results.json) | BAR-01 |
| DASH03 | Dashboard | Today transactions count | Personal/authorized scope only | FAIL | UI Transactions card binds service units instead of visit/entry count | Source review (not runtime) | BAR-16 |
| DASH09 | Dashboard | Quick service entry | Personal/authorized scope only | FAIL | POS inaccessible to employee even with grant | [UI-desktop-route-6](evidence/sanitized-logs/browser-results.json), [UI-granted-route-6](evidence/sanitized-logs/browser-results.json) | BAR-01, BAR-02 |
| POS02 | POS / Service Entry | Automatic employee selection locked to identity | Allowed with self ownership | FAIL | UI takes first active employee, not identity; RPC accepts colleague employee ID | Source review (not runtime), [DB31](evidence/sanitized-logs/database-results.json) | BAR-04 |
| POS04 | POS / Service Entry | Transaction ownership derives from identity | Allowed with self ownership | FAIL | created_by is correct but employee_id comes from unscoped client input | [DB31](evidence/sanitized-logs/database-results.json), [DB38](evidence/sanitized-logs/database-results.json) | BAR-04 |
| POS06 | POS / Service Entry | Complete employee save/payment/receipt workflow | Allowed with self ownership | FAIL | Cannot enter POS or payment UI as employee; cannot finish requested workflow | [UI-granted-route-6](evidence/sanitized-logs/browser-results.json), [UI-granted-route-9](evidence/sanitized-logs/browser-results.json) | BAR-01, BAR-02 |
| NAV01 | Navigation | Expected seven-item employee navigation | Scoped consistent access | FAIL | Requested personal workflow menu absent | [UI-desktop-nav](evidence/sanitized-logs/browser-results.json), [UI-mobile-nav](evidence/sanitized-logs/browser-results.json) | BAR-14 |

## Reproduce safely

```powershell
node scripts/rbac-audit/barber-database.mjs
node scripts/rbac-audit/barber-capabilities.mjs
npm run build -- --configuration development
node scripts/rbac-audit/barber-browser.mjs
$env:RBAC_MODES = "session"
node scripts/rbac-audit/barber-browser.mjs
Remove-Item Env:RBAC_MODES
node scripts/rbac-audit/report.mjs
```

Audit test exit code 1 means the acceptance assertions found defects; do not weaken assertions. PGlite scripts have no hosted network path. Browser requests are intercepted and the served bundle substitutes a synthetic endpoint/public key. No actual secrets are needed. Each SQL mutation case rolls back; denied operations check privileged unchanged state. Baseline database and unit suites are separate from these acceptance tests.

## BAR-01 — Default employee self-service workflow denied

- Severity: HIGH — release blocker.
- Classification: UNDER-PERMISSIVE.
- Modules: POS / Service Entry, Payment Management, Customer Management, Dashboard.
- Feature / permission IDs: ACT07, ACT15, ACT19, ACT20, DASH09, POS01, POS06.
- Role: employee (Barber); grant requirements stated in actual behavior.
- Route: /services/new; /customers; /payments/collect.
- API surface: POST /rest/v1/rpc/create_service_entry; POST /rest/v1/rpc/record_payment; GET/POST /rest/v1/customers.
- Expected: Create own services/payments and select/create customers by default.
- Actual / confirmed root cause: Fixed role RPC checks and customer RLS exclude employees. Default own transaction creation and payment recording throw Not authorized; customer insert is rejected and customer reads return no rows.
- Source files: `supabase/migrations/202610250006_staff_permissions.sql:116`, `supabase/migrations/202610240001_core.sql:156`, `src/app/app.routes.ts:66`.
- Evidence: [DB07](evidence/sanitized-logs/database-results.json), [DB08](evidence/sanitized-logs/database-results.json), [DB09](evidence/sanitized-logs/database-results.json), [DB11](evidence/sanitized-logs/database-results.json), [UI-desktop-route-6](evidence/sanitized-logs/browser-results.json), [UI-desktop-route-7](evidence/sanitized-logs/browser-results.json), [UI-desktop-route-9](evidence/sanitized-logs/browser-results.json).
- Reproduction: Run the commands below with the six synthetic identities, locate the cited test IDs, and compare expected assertions with saved actual outcomes. For capability findings, enable only the named capability as Salon A owner, perform the cited operation as Barber A, and compare visible/changed rows with owner-observed state.
- Recommended fix: Resolve the proposed-vs-existing requirements discrepancy; if approved, implement narrow self-owned workflows and limited customer projection, then align routes.
- Retest: Keep the failing assertion, require it to pass after a separately approved fix, add a positive authorized case, and repeat with real employee Auth and HTTP requests in isolated Supabase. Verify denied writes preserve persisted state and revoked sessions follow the agreed policy.

## BAR-02 — Granted capabilities do not unlock employee UI

- Severity: HIGH — release blocker.
- Classification: UNDER-PERMISSIVE, INCONSISTENT.
- Modules: POS / Service Entry, Payment Management, Pending Payments, Appointments, Dashboard, Configurable Permissions, Authentication.
- Feature / permission IDs: ACT07, ACT15, ACT18, ACT33, DASH09, POS06, POS07, CFG10, SES06.
- Role: employee (Barber); grant requirements stated in actual behavior.
- Route: /services/new; /payments; /customers.
- API surface: set_member_permission; create_service_entry.
- Expected: Owner-enabled capability gives matching frontend and backend access.
- Actual / confirmed root cause: record_services succeeds in offline SQL, but granted employee routes still redirect to dashboard. canOperate/canAccess and route allowlists inspect fixed roles only. Employees do not load their capability rows into their own authorization state.
- Source files: `src/app/app.routes.ts:66`, `src/app/core/services/salon-store.service.ts:87`, `src/app/core/services/salon-store.service.ts:960`.
- Evidence: [DB38](evidence/sanitized-logs/database-results.json), [UI-granted-route-6](evidence/sanitized-logs/browser-results.json), [UI-granted-route-8](evidence/sanitized-logs/browser-results.json), [CAP01](evidence/sanitized-logs/capability-results.json), [CAP03](evidence/sanitized-logs/capability-results.json).
- Reproduction: Run the commands below with the six synthetic identities, locate the cited test IDs, and compare expected assertions with saved actual outcomes. For capability findings, enable only the named capability as Salon A owner, perform the cited operation as Barber A, and compare visible/changed rows with owner-observed state.
- Recommended fix: Resolve one effective-permission contract for routes, navigation, controls and server operations; test grant/revoke in a live session.
- Retest: Keep the failing assertion, require it to pass after a separately approved fix, add a positive authorized case, and repeat with real employee Auth and HTTP requests in isolated Supabase. Verify denied writes preserve persisted state and revoked sessions follow the agreed policy.

## BAR-03 — Service capability leaks other employees financial records

- Severity: HIGH — release blocker.
- Classification: OVER-PERMISSIVE, DATA LEAKAGE, CROSS-EMPLOYEE, DATABASE CONTROL.
- Modules: POS / Service Entry, Billing, Customer Management, Reports & Analytics, Dashboard, Data Isolation.
- Feature / permission IDs: ACT09, ACT14, ACT21, ACT28, ACT29, ACT39, DASH05, DASH07, DASH08, DASH12, DASH13, DASH14, ISO01.
- Role: employee (Barber); grant requirements stated in actual behavior.
- Route: /dashboard; /receipts/:id; data used by exports.
- API surface: GET /rest/v1/service_entries, service_entry_items, payments, customers; POST /rest/v1/rpc/report_summary.
- Expected: Own entries, invoice items, receipts, payment details and performance only.
- Actual / confirmed root cause: perm_read_entries/items/payments grant salon-wide SELECT when record_services is set. Two employees entries become visible, report revenue rises from 200 to 400, and Playwright renders the other employee receipt. Customer rows including unrestricted notes are also exposed by perm_read_customers.
- Source files: `supabase/migrations/202610250006_staff_permissions.sql:71`, `supabase/migrations/202610250006_staff_permissions.sql:77`, `supabase/migrations/202610240002_operations.sql:100`.
- Evidence: [DB30](evidence/sanitized-logs/database-results.json), [DB34](evidence/sanitized-logs/database-results.json), [DB35](evidence/sanitized-logs/database-results.json), [UI-granted-other-receipt](evidence/sanitized-logs/browser-results.json).
- Reproduction: Run the commands below with the six synthetic identities, locate the cited test IDs, and compare expected assertions with saved actual outcomes. Enable record_services as Salon A owner, query as Barber A, then open Barber B receipt in the granted browser fixture.
- Recommended fix: Constrain each granted read to the authenticated employee; provide limited customer search fields and independently authorized aggregates.
- Retest: Keep the failing assertion, require it to pass after a separately approved fix, add a positive authorized case, and repeat with real employee Auth and HTTP requests in isolated Supabase. Verify denied writes preserve persisted state and revoked sessions follow the agreed policy.

## BAR-04 — Granted employee can create transactions for a colleague

- Severity: HIGH — release blocker.
- Classification: OVER-PERMISSIVE, CROSS-EMPLOYEE, BACKEND CONTROL, SCOPE ESCALATION.
- Modules: POS / Service Entry, Authentication, Data Isolation.
- Feature / permission IDs: POS02, POS04, SES09, ISO01.
- Role: employee (Barber); grant requirements stated in actual behavior.
- Route: /services/new (direct RPC despite route denial).
- API surface: POST /rest/v1/rpc/create_service_entry.
- Expected: Backend derives or validates self employee ownership.
- Actual / confirmed root cause: create_service_entry validates p_employee is active and in p_salon but does not require employees.user_id = auth.uid(). A record_services employee successfully creates an entry assigned to Barber B. Tenant membership is checked; this is not cross-salon access or owner-role acquisition.
- Source files: `supabase/migrations/202610250006_staff_permissions.sql:125`.
- Evidence: [DB31](evidence/sanitized-logs/database-results.json), [DB43](evidence/sanitized-logs/database-results.json).
- Reproduction: Run the commands below with the six synthetic identities, locate the cited test IDs, and compare expected assertions with saved actual outcomes. For capability findings, enable only the named capability as Salon A owner, perform the cited operation as Barber A, and compare visible/changed rows with owner-observed state.
- Recommended fix: Derive employee ownership from the active identity; make any cross-employee assignment a distinct explicit permission.
- Retest: Keep the failing assertion, require it to pass after a separately approved fix, add a positive authorized case, and repeat with real employee Auth and HTTP requests in isolated Supabase. Verify denied writes preserve persisted state and revoked sessions follow the agreed policy.

## BAR-05 — Discount authorization and maximum limit absent

- Severity: HIGH — release blocker.
- Classification: OVER-PERMISSIVE, MISSING CONTROL, BACKEND CONTROL.
- Modules: POS / Service Entry, Configurable Permissions.
- Feature / permission IDs: ACT17, CFG01, CFG02.
- Role: employee (Barber); grant requirements stated in actual behavior.
- Route: /services/new (direct RPC).
- API surface: POST /rest/v1/rpc/create_service_entry.
- Expected: Discounts only under explicit permission and maximum authorized limit.
- Actual / confirmed root cause: The creation RPC accepts a discount from 0 to subtotal for anyone with record_services. The isolated employee applies 199 discount to a 200 service without a discount permission. Numeric validation exists but is not discount authorization.
- Source files: `supabase/migrations/202610250006_staff_permissions.sql:135`.
- Evidence: [DB32](evidence/sanitized-logs/database-results.json).
- Reproduction: Run the commands below with the six synthetic identities, locate the cited test IDs, and compare expected assertions with saved actual outcomes. For capability findings, enable only the named capability as Salon A owner, perform the cited operation as Barber A, and compare visible/changed rows with owner-observed state.
- Recommended fix: Add server-enforced discount capability and limit; default to no discount. Keep catalog-derived prices.
- Retest: Keep the failing assertion, require it to pass after a separately approved fix, add a positive authorized case, and repeat with real employee Auth and HTTP requests in isolated Supabase. Verify denied writes preserve persisted state and revoked sessions follow the agreed policy.

## BAR-06 — Payment collection is not scoped to own transactions

- Severity: HIGH — release blocker.
- Classification: OVER-PERMISSIVE, CROSS-EMPLOYEE, BACKEND CONTROL, SCOPE ESCALATION.
- Modules: Pending Payments, Configurable Permissions, Authentication, Data Isolation.
- Feature / permission IDs: ACT18, CFG03, SES09, ISO01.
- Role: employee (Barber); grant requirements stated in actual behavior.
- Route: /payments/collect (direct RPC).
- API surface: POST /rest/v1/rpc/record_payment.
- Expected: Record own payments; pending collections require explicit configurable access.
- Actual / confirmed root cause: record_payment accepts any completed invoice in the salon under record_services. Barber A can add a payment to Barber B invoice without a pending-collection permission. No employee-ownership predicate is applied.
- Source files: `supabase/migrations/202610250006_staff_permissions.sql:160`.
- Evidence: [DB33](evidence/sanitized-logs/database-results.json).
- Reproduction: Run the commands below with the six synthetic identities, locate the cited test IDs, and compare expected assertions with saved actual outcomes. For capability findings, enable only the named capability as Salon A owner, perform the cited operation as Barber A, and compare visible/changed rows with owner-observed state.
- Recommended fix: Authorize invoice ownership and separate pending-payment authority before mutating receipts.
- Retest: Keep the failing assertion, require it to pass after a separately approved fix, add a positive authorized case, and repeat with real employee Auth and HTTP requests in isolated Supabase. Verify denied writes preserve persisted state and revoked sessions follow the agreed policy.

## BAR-07 — Appointment capability grants access beyond assigned appointments

- Severity: HIGH — release blocker.
- Classification: OVER-PERMISSIVE, DATA LEAKAGE, CROSS-EMPLOYEE, DATABASE CONTROL.
- Modules: Appointments, Configurable Permissions.
- Feature / permission IDs: ACT33, ACT34, CFG04.
- Role: employee (Barber); grant requirements stated in actual behavior.
- Route: /appointments.
- API surface: GET/PATCH /rest/v1/appointments.
- Expected: Configurable management is restricted to assigned appointments.
- Actual / confirmed root cause: manage_appointments enables salon-wide appointment SELECT and UPDATE, including another employee appointment notes. Grant and revoke work, but the scope exceeds assigned-only acceptance criteria.
- Source files: `supabase/migrations/202610250006_staff_permissions.sql:80`, `supabase/migrations/202610250006_staff_permissions.sql:95`.
- Evidence: [DB36](evidence/sanitized-logs/database-results.json), [DB37](evidence/sanitized-logs/database-results.json), [CAP03](evidence/sanitized-logs/capability-results.json).
- Reproduction: Run the commands below with the six synthetic identities, locate the cited test IDs, and compare expected assertions with saved actual outcomes. For capability findings, enable only the named capability as Salon A owner, perform the cited operation as Barber A, and compare visible/changed rows with owner-observed state.
- Recommended fix: Constrain assigned ownership on both USING and WITH CHECK; define separate availability projection if needed.
- Retest: Keep the failing assertion, require it to pass after a separately approved fix, add a positive authorized case, and repeat with real employee Auth and HTTP requests in isolated Supabase. Verify denied writes preserve persisted state and revoked sessions follow the agreed policy.

## BAR-08 — Own paid receipts and balances are incorrect

- Severity: HIGH — release blocker.
- Classification: UNDER-PERMISSIVE, INCONSISTENT.
- Modules: Billing.
- Feature / permission IDs: ACT13.
- Role: employee (Barber); grant requirements stated in actual behavior.
- Route: /receipts/:id; /dashboard.
- API surface: GET /rest/v1/payments; POST /rest/v1/rpc/report_summary.
- Expected: Employee sees accurate own receipt payment status and totals.
- Actual / confirmed root cause: Default RLS returns no payments to employees, so report_summary treats the paid 200 invoice as outstanding 200. Even after record_services returns payment rows, SalonStoreService explicitly replaces employee payments with []; own receipt shows Paid 0 / Balance 200.
- Source files: `supabase/migrations/202610240001_core.sql:161`, `src/app/core/services/salon-store.service.ts:339`, `src/app/core/services/salon-store.service.ts:921`.
- Evidence: [DB10](evidence/sanitized-logs/database-results.json), [DB12](evidence/sanitized-logs/database-results.json), [UI-desktop-paid-receipt](evidence/sanitized-logs/browser-results.json), [UI-granted-paid-receipt](evidence/sanitized-logs/browser-results.json).
- Reproduction: Run the commands below with the six synthetic identities, locate the cited test IDs, and compare expected assertions with saved actual outcomes. For capability findings, enable only the named capability as Salon A owner, perform the cited operation as Barber A, and compare visible/changed rows with owner-observed state.
- Recommended fix: Allow narrowly scoped own-payment reads and retain them in employee UI state; test partially paid, paid and reversed receipts.
- Retest: Keep the failing assertion, require it to pass after a separately approved fix, add a positive authorized case, and repeat with real employee Auth and HTTP requests in isolated Supabase. Verify denied writes preserve persisted state and revoked sessions follow the agreed policy.

## BAR-09 — Capability settings cannot be read back

- Severity: MEDIUM.
- Classification: UNDER-PERMISSIVE, INCONSISTENT.
- Modules: Configurable Permissions.
- Feature / permission IDs: CFG10.
- Role: employee (Barber); grant requirements stated in actual behavior.
- Route: /settings/roles.
- API surface: GET /rest/v1/salon_permissions.
- Expected: Owner and employee can read permitted current capability settings.
- Actual / confirmed root cause: salon_permissions revokes all authenticated privileges and defines SELECT policies without granting SELECT. Both owner and employee SELECT fail with permission denied, while the security-definer setter persists grants and audit rows.
- Source files: `supabase/migrations/202610250006_staff_permissions.sql:20`, `src/app/core/services/salon-store.service.ts:629`.
- Evidence: [DB39](evidence/sanitized-logs/database-results.json), [DB40](evidence/sanitized-logs/database-results.json), [DB41](evidence/sanitized-logs/database-results.json).
- Reproduction: Run the commands below with the six synthetic identities, locate the cited test IDs, and compare expected assertions with saved actual outcomes. For capability findings, enable only the named capability as Salon A owner, perform the cited operation as Barber A, and compare visible/changed rows with owner-observed state.
- Recommended fix: Grant only required SELECT privileges with owner/self RLS; show read failures rather than rendering absent permission states. Verify against hosted grants.
- Retest: Keep the failing assertion, require it to pass after a separately approved fix, add a positive authorized case, and repeat with real employee Auth and HTTP requests in isolated Supabase. Verify denied writes preserve persisted state and revoked sessions follow the agreed policy.

## BAR-10 — Administrative pages exposed to employees

- Severity: MEDIUM.
- Classification: OVER-PERMISSIVE, INCONSISTENT.
- Modules: Application Settings, Navigation.
- Feature / permission IDs: ACT36, ACT37, NAV02, NAV03.
- Role: employee (Barber); grant requirements stated in actual behavior.
- Route: /settings; /settings/roles.
- API surface: PATCH /rest/v1/salons; POST /rest/v1/rpc/set_member_role.
- Expected: Application settings and role-management navigation denied; own account settings remain allowed.
- Actual / confirmed root cause: /settings and /settings/roles have no role constraint and are visible in desktop navigation. Settings renders salon preference controls. Backend salon update and role-change tests deny writes; this is page/control exposure, not successful role escalation.
- Source files: `src/app/app.routes.ts:49`, `src/app/app.routes.ts:230`, `src/app/core/services/salon-store.service.ts:960`.
- Evidence: [UI-desktop-route-17](evidence/sanitized-logs/browser-results.json), [UI-desktop-route-18](evidence/sanitized-logs/browser-results.json), [DB13](evidence/sanitized-logs/database-results.json), [DB24](evidence/sanitized-logs/database-results.json).
- Reproduction: Run the commands below with the six synthetic identities, locate the cited test IDs, and compare expected assertions with saved actual outcomes. For capability findings, enable only the named capability as Salon A owner, perform the cited operation as Barber A, and compare visible/changed rows with owner-observed state.
- Recommended fix: Separate own-account profile/password from salon administration; gate admin routes and controls using server-aligned authorization.
- Retest: Keep the failing assertion, require it to pass after a separately approved fix, add a positive authorized case, and repeat with real employee Auth and HTTP requests in isolated Supabase. Verify denied writes preserve persisted state and revoked sessions follow the agreed policy.

## BAR-11 — Requested fine-grained configuration missing

- Severity: MEDIUM.
- Classification: MISSING CONTROL.
- Modules: POS / Service Entry, Pending Payments, Appointments, Dashboard, Configurable Permissions.
- Feature / permission IDs: ACT17, ACT18, ACT33, DASH11, CFG01, CFG02, CFG03, CFG04, CFG05, CFG06, CFG07, CFG08, CFG09.
- Role: employee (Barber); grant requirements stated in actual behavior.
- Route: /settings/roles; /employees/:id.
- API surface: POST /rest/v1/rpc/set_member_permission (only five accepted keys).
- Expected: Owner can configure each of the nine requested employee options independently.
- Actual / confirmed root cause: Only five broad additive capabilities exist. No dedicated permission keys exist for discounts, maximum discount, pending collection, assigned rescheduling, commission visibility, history visibility, receipt sharing, correction requests or colleague availability. Assigned rescheduling is approximated by overbroad manage_appointments; correction-request workflow is absent.
- Source files: `supabase/migrations/202610250006_staff_permissions.sql:11`, `src/app/features/settings/roles/roles.component.ts:42`.
- Evidence: [DB39](evidence/sanitized-logs/database-results.json), [CAP01](evidence/sanitized-logs/capability-results.json), [CAP02](evidence/sanitized-logs/capability-results.json), [CAP03](evidence/sanitized-logs/capability-results.json), [CAP04](evidence/sanitized-logs/capability-results.json).
- Reproduction: Run the commands below with the six synthetic identities, locate the cited test IDs, and compare expected assertions with saved actual outcomes. For capability findings, enable only the named capability as Salon A owner, perform the cited operation as Barber A, and compare visible/changed rows with owner-observed state.
- Recommended fix: Specify each option and its default, resource scope and revocation policy; implement separately from role defaults and log all changes.
- Retest: Keep the failing assertion, require it to pass after a separately approved fix, add a positive authorized case, and repeat with real employee Auth and HTTP requests in isolated Supabase. Verify denied writes preserve persisted state and revoked sessions follow the agreed policy.

## BAR-12 — Archiving employee does not revoke granted access

- Severity: HIGH — release blocker.
- Classification: OVER-PERMISSIVE, MISSING CONTROL, BACKEND CONTROL.
- Modules: Authentication.
- Feature / permission IDs: SES05.
- Role: employee (Barber); grant requirements stated in actual behavior.
- Route: /services/new (direct RPC).
- API surface: POST /rest/v1/rpc/create_service_entry.
- Expected: Archived employee cannot continue authorized employee operations.
- Actual / confirmed root cause: private.has_permission checks active salon membership but not employees.active. After the owner archives Barber A, its record_services grant still lets it create an entry for active Barber B. This is distinct from membership suspension, which is enforced.
- Source files: `supabase/migrations/202610250006_staff_permissions.sql:38`, `supabase/migrations/202610240001_core.sql:109`.
- Evidence: [DB45](evidence/sanitized-logs/database-results.json), [DB44](evidence/sanitized-logs/database-results.json).
- Reproduction: Run the commands below with the six synthetic identities, locate the cited test IDs, and compare expected assertions with saved actual outcomes. For capability findings, enable only the named capability as Salon A owner, perform the cited operation as Barber A, and compare visible/changed rows with owner-observed state.
- Recommended fix: Define archive/session policy and check the active employee mapping consistently for granted operations; revoke membership/grants as required.
- Retest: Keep the failing assertion, require it to pass after a separately approved fix, add a positive authorized case, and repeat with real employee Auth and HTTP requests in isolated Supabase. Verify denied writes preserve persisted state and revoked sessions follow the agreed policy.

## BAR-13 — Personal report and read-only salon profile routes unavailable

- Severity: MEDIUM.
- Classification: UNDER-PERMISSIVE.
- Modules: Reports & Analytics, Salon Profile.
- Feature / permission IDs: ACT27, SAL01.
- Role: employee (Barber); grant requirements stated in actual behavior.
- Route: /reports; /settings/salon.
- API surface: POST /rest/v1/rpc/report_summary; GET /rest/v1/salons.
- Expected: Read business profile and personal performance report.
- Actual / confirmed root cause: Employee personal report RPC and salon reads work offline, but /reports and /settings/salon redirect to dashboard. No dedicated My Performance/read-only salon profile route is present.
- Source files: `src/app/app.routes.ts:192`, `src/app/app.routes.ts:221`.
- Evidence: [DB04](evidence/sanitized-logs/database-results.json), [DB05](evidence/sanitized-logs/database-results.json), [UI-desktop-route-10](evidence/sanitized-logs/browser-results.json), [UI-desktop-route-11](evidence/sanitized-logs/browser-results.json).
- Reproduction: Run the commands below with the six synthetic identities, locate the cited test IDs, and compare expected assertions with saved actual outcomes. For capability findings, enable only the named capability as Salon A owner, perform the cited operation as Barber A, and compare visible/changed rows with owner-observed state.
- Recommended fix: Provide self-scoped report and business-information views without broadening administrative edit permission.
- Retest: Keep the failing assertion, require it to pass after a separately approved fix, add a positive authorized case, and repeat with real employee Auth and HTTP requests in isolated Supabase. Verify denied writes preserve persisted state and revoked sessions follow the agreed policy.

## BAR-14 — Employee navigation does not match authorized workflow

- Severity: MEDIUM.
- Classification: UNDER-PERMISSIVE, INCONSISTENT.
- Modules: Dashboard, Navigation.
- Feature / permission IDs: DASH13, NAV01, NAV02, NAV05, NAV06.
- Role: employee (Barber); grant requirements stated in actual behavior.
- Route: /dashboard and navigation.
- API surface: N/A (navigation).
- Expected: My Dashboard, Quick Service Entry, My Transactions, My Appointments, My Performance, My Profile, Logout.
- Actual / confirmed root cause: Desktop shows generic employee/catalog and administrative links, omits self-service POS and personal reporting/transaction entries; its menu groups omit appointments. Mobile also lacks POS. Route denial is consistent across desktop/mobile, but visible navigation is not the requested employee workspace. Dashboard quick-action links are not filtered by canAccess.
- Source files: `src/app/shared/components/app-sidebar/app-sidebar.component.ts:56`, `src/app/features/dashboard/dashboard.component.ts:37`, `src/app/features/dashboard/dashboard.component.html:51`.
- Evidence: [UI-desktop-nav](evidence/sanitized-logs/browser-results.json), [UI-mobile-nav](evidence/sanitized-logs/browser-results.json), [UI-granted-nav](evidence/sanitized-logs/browser-results.json).
- Reproduction: Run the commands below with the six synthetic identities, locate the cited test IDs, and compare expected assertions with saved actual outcomes. For capability findings, enable only the named capability as Salon A owner, perform the cited operation as Barber A, and compare visible/changed rows with owner-observed state.
- Recommended fix: Build a role-appropriate navigation model from the same scoped permissions and test desktop sidebar, mobile drawer and quick actions.
- Retest: Keep the failing assertion, require it to pass after a separately approved fix, add a positive authorized case, and repeat with real employee Auth and HTTP requests in isolated Supabase. Verify denied writes preserve persisted state and revoked sessions follow the agreed policy.

## BAR-15 — Inactive catalog records returned to employee

- Severity: LOW.
- Classification: OVER-PERMISSIVE, MISSING CONTROL.
- Modules: Service Management.
- Feature / permission IDs: ACT23.
- Role: employee (Barber); grant requirements stated in actual behavior.
- Route: /catalog/services; POS catalog.
- API surface: GET /rest/v1/services; GET /rest/v1/service_categories.
- Expected: Active services and categories only.
- Actual / confirmed root cause: catalog_staff policy grants employee SELECT without active=true. Offline SELECT returns an archived service. The UI filters active records in some selectors, which does not enforce an active-only response contract. No confidential financial leakage is inferred from this alone.
- Source files: `supabase/migrations/202610240001_core.sql:175`, `supabase/migrations/202610240001_core.sql:176`.
- Evidence: [DB46](evidence/sanitized-logs/database-results.json).
- Reproduction: Run the commands below with the six synthetic identities, locate the cited test IDs, and compare expected assertions with saved actual outcomes. For capability findings, enable only the named capability as Salon A owner, perform the cited operation as Barber A, and compare visible/changed rows with owner-observed state.
- Recommended fix: Confirm active-only response requirement; apply active filtering in the server read surface while preserving authorized historic invoice snapshots.
- Retest: Keep the failing assertion, require it to pass after a separately approved fix, add a positive authorized case, and repeat with real employee Auth and HTTP requests in isolated Supabase. Verify denied writes preserve persisted state and revoked sessions follow the agreed policy.

## BAR-16 — Dashboard date range and transaction metric are inconsistent

- Severity: MEDIUM.
- Classification: INCONSISTENT.
- Modules: Dashboard.
- Feature / permission IDs: DASH03, DASH10.
- Role: employee (Barber); grant requirements stated in actual behavior.
- Route: /dashboard.
- API surface: POST /rest/v1/rpc/report_summary.
- Expected: Selected personal date range controls personal metrics; transactions and service units distinguished.
- Actual / confirmed root cause: Dashboard period signal filters periodEntries/recent entries, while KPI cards bind todayRevenue/todayVisits/todayServicesCount and weekly trend remains fixed. The Transactions card uses services count rather than entry count. Confirmed source review; historical multi-service UI interaction was not executed.
- Source files: `src/app/features/dashboard/dashboard.component.ts:120`, `src/app/features/dashboard/dashboard.component.ts:154`, `src/app/features/dashboard/dashboard.component.ts:189`.
- Evidence: Source review (not runtime).
- Reproduction: Run the commands below with the six synthetic identities, locate the cited test IDs, and compare expected assertions with saved actual outcomes. Inspect the cited bindings; the range interaction is source-assessed, not an executed historical-data test.
- Recommended fix: Use selected-range personal aggregates and transaction count for transactions. Add multi-service and multi-day fixture assertions.
- Retest: Keep the failing assertion, require it to pass after a separately approved fix, add a positive authorized case, and repeat with real employee Auth and HTTP requests in isolated Supabase. Verify denied writes preserve persisted state and revoked sessions follow the agreed policy.

## BAR-17 — Suspended employee routed to onboarding

- Severity: MEDIUM.
- Classification: INCONSISTENT.
- Modules: Authentication.
- Feature / permission IDs: SES05.
- Role: employee (Barber); grant requirements stated in actual behavior.
- Route: /auth/login -> /onboarding.
- API surface: GET /rest/v1/salon_members; Auth behavior itself blocked.
- Expected: Inactive membership produces locked-account screen.
- Actual / confirmed root cause: ensureLoaded sets both needsOnboarding and accountSuspended for an account with inactive memberships. authGuard checks needsOnboarding first. Fixture login lands at /onboarding instead of /account-locked; offline DB still prevents business access and salon provisioning.
- Source files: `src/app/core/services/salon-store.service.ts:200`, `src/app/core/services/auth.guard.ts:21`.
- Evidence: [UI-session-suspended](evidence/sanitized-logs/session-results.json), [DB44](evidence/sanitized-logs/database-results.json), [DB51](evidence/sanitized-logs/database-results.json).
- Reproduction: Run the commands below with the six synthetic identities, locate the cited test IDs, and compare expected assertions with saved actual outcomes. Set the fixture membership inactive, submit login, observe /onboarding.
- Recommended fix: Resolve suspension before onboarding and add guard tests with both flags true. Verify real Auth/session policy separately.
- Retest: Keep the failing assertion, require it to pass after a separately approved fix, add a positive authorized case, and repeat with real employee Auth and HTTP requests in isolated Supabase. Verify denied writes preserve persisted state and revoked sessions follow the agreed policy.
