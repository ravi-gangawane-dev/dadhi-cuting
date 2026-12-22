# Existing RBAC architecture

Initial discovery recorded before audit execution, 2026-12-21 (Asia/Calcutta), baseline commit e3c2b15. Audit only; no business logic or migration edits.

## Identity and roles

Supabase Auth supplies identity. `employees.user_id` links an Auth account to a staff record (unique non-null account index); `salon_members` maps account and salon to active owner, manager, receptionist, employee or accountant. Barber is the employee role, not a separate role. Platform administrators use separate private membership and MFA checks.

`AuthService` uses password login, email/mobile OTP, password recovery and update, persistent sessions, refresh, and sign-out through supabase-js. `must_change_password` is a user-metadata hint shown on Dashboard, not a mandatory server authorization boundary. Session revocation and real Auth behavior require a non-production Auth server.

## Angular

`authGuard` restores the store, checks onboarding/suspension/platform state, and matches route `data.roles`. `featureGuard` checks salon feature entitlements, not employee capabilities. `SalonStoreService.canOperate` admits owner/manager/receptionist; `canManage` admits owner/manager. `canAccess` drives navigation but is not itself a route guard. No reusable permission directive was found in the inspected sources.

POS, customers and payments have role allowlists excluding employees. Reports excludes employees. Dashboard, employees (including `:id`), appointments, receipts, settings and role-information routes admit authenticated salon employees. Components rely on the store's RLS-filtered records for object visibility. The store requests `select('*')` across operational tables and calls `report_summary`; it explicitly discards payments in employee UI state.

## Backend and database

Browser data access goes directly to Supabase PostgREST and RPCs. There is no separate Angular application API middleware. `private.has_role` checks current active membership; `private.own_employee` checks active employee mapping AND employee membership. Tables use RLS and column-level grants. Default employees read their own employee, entries, entry items and appointments; they read salon/catalog data but have no default customer/payment reads. Financial writes use security-definer RPCs with explicit authorization; report_summary is security-invoker and respects caller RLS. Composite foreign keys constrain tenant relationships.

`manage-employee-account` verifies the caller token, requires active owner membership in the requested salon, then uses server-side service-role operations. `platform-admin-ops` has separate platform authorization. Neither Edge deployment is exercised by offline SQL tests.

## Configurable access and requirement discrepancy

Migration `202610250006_staff_permissions.sql` adds five capabilities: record_services, manage_customers, manage_appointments, manage_services, manage_expenses. They are additive to fixed role access; revocation cannot remove role defaults. `set_member_permission` is owner-only and writes audit entries. The schema revokes all table privileges on salon_permissions and declares policies without a SELECT grant; runtime verification is pending.

The code documents employee access as personal read-only and grants as additive salon-domain access. The submitted acceptance matrix instead requires employee self-service creation/payment/customer workflows and narrowly scoped configurable actions. No signed approval for either requirements baseline was found. Report deviations against the submitted matrix without silently redefining roles or treating existing design comments as approved product requirements.

## Environment and test boundaries

One Angular environment file and a linked hosted Supabase project were found; no designated staging/test accounts are confirmed. `supabase status` fails because Docker/Podman are absent. Hosted resources are not touched. Actual Supabase authentication, HTTP authorization, deployed RLS/schema parity, Edge functions and token lifecycle tests are BLOCKED. A disposable PGlite database can execute repository migrations using synthetic Auth/Storage schemas and six synthetic identities; this is offline policy evidence, not authenticated Supabase evidence. Playwright fixtures test the actual Angular bundle with intercepted synthetic API responses, not the real authentication server.

## Source map

- `src/app/core/services/auth.service.ts`, `auth.guard.ts`, `feature.guard.ts`, `salon-store.service.ts`
- `src/app/core/data-access/supabase.service.ts`, `salon-data.service.ts`
- `src/app/app.routes.ts`; shared app-sidebar and bottom-navigation components
- `supabase/migrations/202610240001_core.sql`, `202610240002_operations.sql`, `202610250001_platform_rbac.sql`, `202610250006_staff_permissions.sql`
- `supabase/functions/manage-employee-account/index.ts`, `supabase/functions/platform-admin-ops/index.ts`

Execution evidence and final classification are in the adjacent reports and evidence directory. This discovery document makes no passing-test claim.

## Execution follow-up

The suspected capability-table read problem was reproduced for both owner and employee (DB40/41). The broad-grant scope and fixed-route mismatch were also reproduced; see BAR-02 through BAR-07. Historical `docs/backend-integration-report.md` and `docs/supabase-setup.md` explicitly describe employee access as read-only, and the earlier general audit BUG-ROLE-001 already recorded the route/capability mismatch. The new proposed matrix remains the audit acceptance baseline; historical implementation documentation is not treated as signed product approval.
