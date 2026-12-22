# Plan to resolve the 39 partially working assessments

Date: 2026-12-22, Asia/Calcutta. Status: planning only.

## Objective and boundaries

Reassess all 39 PARTIAL rows in `10-partially-working-permissions.md`, implement the remaining in-scope defects, and attach evidence to each updated result. Several rows describe the same defect, and many overlap with the recently completed 11-failure remediation. Do not assume 39 independent bugs or rewrite working functionality unnecessarily.

Preserve the original dated audit and the remediation evidence. Create a new assessment dataset for these 39 IDs. Historical counts remain unchanged until the new evidence has been reviewed.

The eight previously excluded items remain excluded: CFG01, CFG02, CFG03, CFG05, CFG06, CFG07, CFG08 and CFG09. This means no new discount controls/limits, pending-payment toggle, commission/history/receipt-sharing visibility settings, correction-request workflow, or colleague-availability feature.

Related assessments must respect those decisions:

- **DASH11:** commission visibility configuration remains out of scope. Check that only the employee's own commission is accessible; do not mark the original configurable-visibility requirement fully implemented.
- **ACT18:** retain the adopted own-transaction payment workflow, including own outstanding balances. Verify colleague payment denial; do not add the excluded pending-payment toggle. Record the revised policy explicitly.
- **ACT33 / CFG04:** use the existing `manage_appointments` grant with assigned-only scope. Do not introduce a separate rescheduling toggle as an incidental change. Verify that grant/revoke and UI behavior agree.
- **ACT21:** deny unauthorized bulk export and sensitive customer fields. An employee can copy data they are legitimately allowed to read. A PASS cannot mean all extraction of permitted customer names/phone numbers is impossible.

## Phase 1 — Reassess the current implementation

Start with the latest code and `21-remediation-results.md`, not the pre-fix descriptions alone. Compare each original limitation with new SQL/browser evidence and identify any missing acceptance test.

For each row record: ID, original expectation, current policy, code reference, local evidence, live evidence, unresolved gap, and disposition. Use separate local/live statuses. Classify work as retest only, implementation required, external verification required, or excluded requirement. These classifications are planning labels, not new PASS results.

Extend `scripts/test-employee-self-service.mjs` and `scripts/test-employee-browser.mjs` where appropriate. Keep the original audit scripts/evidence as a historical baseline. Generate results from assertions rather than hardcoded success descriptions.

Acceptance: all 39 IDs appear exactly once in the new assessment dataset; every ID has a test or explicit unresolved requirement. Confirm the recent 11 fixes still pass.

## Phase 2 — Verify ownership and finish authorization gaps

Priority: highest, before opening any additional UI access.

- Exercise ordinary employee access and each existing grant individually and in combination. Verify own transactions, invoice items, payments, receipt URLs, report totals/charts, recent entries and appointment lists remain correctly scoped.
- Test direct database/API requests as well as UI navigation. A hidden button does not prove denial. Compare persisted state before and after denied writes.
- Ensure permitted customer lookup returns only necessary fields; raw customer reads, private notes, sensitive history and unauthorized export routes must remain restricted. Review pagination/search and avoid loading more customer data than the POS requires.
- Verify assigned appointment rescheduling and status changes with the existing grant: valid own operations succeed; colleague/foreign-salon IDs and reassignment to another employee fail; revocation removes the granted write access.
- Retest archived employees and suspended memberships across all five existing grants. The browser should clear protected state and show the appropriate locked/unavailable screen.
- Preserve owner, manager, receptionist and accountant behavior. Any RLS changes must account for permissive policies combining with OR; add a forward migration if changes are needed.

Primary areas: `202612220001_employee_self_service.sql`, subsequent migrations, `salon-store.service.ts`, appointment components and the employee regression harnesses.

Acceptance: default and granted employee cases cannot read or mutate colleague/foreign-salon financial records. Own operations and explicitly authorized non-employee operations continue to succeed. Record separate results for every affected assessment rather than marking all rows passed from one shared assertion.

## Phase 3 — Finish employee views and metrics

### Dashboard range behavior

Update `dashboard.component.ts` so selected dates drive the intended KPI cards, trends and recent entries using salon-local calendar dates. Clearly label any intentionally independent period, such as an all-time outstanding balance. Keep transaction count distinct from service units. Discard stale responses when the user switches dates quickly and show loading/error states.

Acceptance: today, yesterday, seven days and month produce expected values with multiple dates, multiple services per transaction, zero-data periods and another employee's records. Test salon-timezone boundaries.

### Catalog visibility

Make employee catalog responses active-only where required. Preserve historical invoice item snapshots for archived services and categories so old receipts remain accurate. Test owner/manager archive management separately.

### Personal profile, performance and salon information

Retest personal profile saving and own performance views. Add a read-only salon-information view if still missing, using approved business fields and excluding administrative controls. Do not open the owner-only salon editing page. Provide access from an appropriate personal view without adding unnecessary main navigation items.

### Receipts and walk-in workflow

Test employee walk-in entry, unpaid/partial/fully paid receipts and refresh after submission. Verify the print stylesheet and print invocation; document any manual print-dialog check separately. Validate share/copy behavior without sending customer information to an external recipient during automated tests. No new sharing permission is added.

Acceptance: correct dates, amounts, balances and own data; personal edits persist after reload; salon information is readable without edit privileges; archived catalog changes do not damage old receipts.

## Phase 4 — Align routes, controls and active-session permissions

- Use consistent effective-access rules for route guards, desktop navigation, mobile drawer, dashboard shortcuts and component actions. Include feature entitlements as well as role/grant checks.
- Test direct URL, refresh, back/forward navigation, account menu and mobile drawer actions. Administrative settings and roles must remain restricted while own profile remains accessible.
- Introduce a bounded access-state refresh strategy for active sessions: refresh on relevant auth events, window focus and salon changes; use authenticated change notifications where supported, with a fallback refresh interval. Coalesce requests and clean up subscriptions.
- Reload membership, role, grants and active employee mapping together. On access loss, clear protected caches and leave the now-forbidden view. Prevent an older request from repopulating data after logout, role change or salon switch.
- Do not treat capability-read failures as successful empty permission state. Show a recoverable error and fail closed for newly requested protected actions.
- Keep server checks authoritative on every operation. Revoking an additive grant must not remove the adopted role-default own-service/payment access.

Acceptance: grant/revoke and role changes update visible controls within the documented refresh window; the next server operation enforces current permissions immediately. Tests cover a second browser tab, role downgrade and failed refresh, without relying on a page reload as the only recovery.

## Phase 5 — Complete account and session behavior

### Mandatory first-login password change

The current user-editable metadata hint is insufficient as an authorization boundary. Use protected server-controlled onboarding state and a trusted completion flow around the established Auth password-update API. Restrict the account to the required password-change/profile/recovery/logout actions until completion. Ordinary clients must not be able to clear the requirement through profile metadata updates. Apply the same rule after an administrative temporary-password reset.

Do not add custom cryptography or custom token formats. Test the protected state transitions and business-operation denial before implementing route presentation around them.

### Logout, expiry, multiple tabs and role changes

Specify the intended logout scope and distinguish local session clearing, refresh-session revocation and already-issued access-token lifetime. Do not claim immediate invalidation of every token merely because browser storage was cleared. If immediate business-access revocation is required, enforce it through current server authorization state.

Use real isolated Auth sessions to test password changes, logout, expiration/refresh, multi-tab propagation, suspension, role downgrade and simultaneous in-flight requests. Keep fixture-only results clearly labeled.

Acceptance: first-login restrictions cannot be bypassed by direct routes or direct business API calls; legitimate recovery remains usable. Session behavior matches the documented policy across tabs, with no protected data restored after revocation or sign-out.

## Phase 6 — Live verification and updated report

The latest repository report records a hosted migration push and limited read-only checks. Do not infer a complete isolated test environment or complete live authorization coverage from that report. Confirm the target environment and dedicated accounts before executing live mutations.

Use an isolated Supabase project/stack with owner, manager, two same-salon employees and owner/employee accounts in another salon; add receptionist/accountant regression identities where needed. Provision accounts through supported administrative flows. Verify migration/policy/grant parity, then repeat positive/negative HTTP requests with real sessions and persisted before/after checks. Use test data for password reset, permission changes and appointment/payment operations.

If the environment is unavailable, complete meaningful local work and retain the affected live result as BLOCKED. Missing live verification is not resolved by adding more mocks.

Final deliverables:

1. Required implementation changes and forward migrations, without unrelated rewrites.
2. Unit, SQL and browser evidence for each of the 39 rows; separate live evidence where available.
3. A new report and machine-readable assessment mapping with resolved, partial, blocked and excluded requirements clearly distinguished.
4. Recomputed totals only from the reconciled assessment ledger. Keep original percentages historical. Do not remove the eight excluded items from the denominator without explicitly publishing a separate revised-scope metric.

## Mapping of all 39 assessments

| ID | Feature | Planned work / acceptance |
|---|---|---|
| ACT02 | Logout | Phase 5: verify local clearing and documented server-session behavior |
| ACT05 | Personal information | Phase 3: own profile save/reload; reject edits to another user |
| ACT09 | Other employee transactions | Phase 2: default/granted raw responses exclude colleagues |
| ACT13 | Own receipt | Phase 3: accurate unpaid/partial/paid amounts and print verification |
| ACT14 | Other employee invoice | Phase 2: direct receipt/API access remains denied with grants |
| ACT18 | Pending payment collection | Phase 2: own outstanding balance only; dedicated toggle excluded |
| ACT21 | Customer export | Phase 2: no unauthorized bulk/sensitive export; explicitly bounded readable data |
| ACT23 | Active services/prices | Phase 3: active-only catalog plus intact historical invoices |
| ACT27 | Own performance | Phase 3: accessible, date-filtered personal report with exact totals |
| ACT28 | Other employee performance | Phase 2: report RPC/exports remain personally scoped with grants |
| ACT29 | Total salon revenue | Phase 2: employee aggregates exclude other staff |
| ACT33 | Assigned appointments | Phase 2: own reschedule/status changes under existing grant; revoke denies |
| ACT34 | Other employee appointments | Phase 2: colleague bookings excluded from reads and mutations |
| ACT36 | Application settings | Phase 4: restricted controls/routes denied; own profile allowed |
| ACT37 | Roles and permissions | Phase 4: administrative page and mutation denial |
| ACT39 | Salon financial exports | Phase 2: denied export routes and scoped underlying report data |
| SAL01 | Read-only salon information | Phase 3: business details view without administrative editing |
| DASH05 | Own recent transactions | Phases 2–3: scope plus refresh after service/payment submission |
| DASH07 | Own revenue trends | Phases 2–3: own-only chart and correct selected date period |
| DASH08 | Own summary | Phases 2–3: personal totals before/after grants and writes |
| DASH10 | Date-range metrics | Phase 3: all intended cards/chart follow selected dates |
| DASH11 | Commission visibility | Verify own-only isolation; configurable visibility remains excluded |
| DASH12 | Salon-wide collections | Phase 2: raw payment responses and collections stay own-only |
| DASH13 | Dashboard exports/controls | Phase 4 plus Phase 2 API checks; links and data follow permissions |
| DASH14 | Administrator statistics | Phase 2: no forbidden salon-wide financial aggregates |
| POS01 | Walk-in default | Phase 3: anonymous customer service/payment/receipt workflow |
| CFG04 | Assigned rescheduling | Phase 2: existing appointment grant scoped to caller; no extra toggle |
| CFG10 | Five existing capabilities | Phases 2/4/6: enable/revoke/readback/persistence/audit, including live UI |
| NAV02 | Restricted links/actions | Phase 4: consistent role/grant/feature filtering |
| NAV03 | Direct route guards | Phase 4: refresh/history/direct URL reject forbidden views |
| NAV05 | Desktop/mobile parity | Phase 4: click through both menus and verify equivalent access |
| NAV06 | Navigation after login | Phase 4: correct menu after fresh login and session restoration |
| SES03 | First-login password change | Phase 5: protected mandatory state and verified completion |
| SES05 | Archived/deactivated employees | Phases 2/5: block operations, clear caches, correct locked-account routing |
| SES06 | Active-session permission changes | Phases 4/6: bounded UI refresh and immediate server enforcement |
| SES07 | Multiple tabs | Phases 5/6: real session restoration/logout/refresh races |
| SES08 | Role changes | Phases 4/6: active UI downgrade and server denial without stale data |
| SES09 | Privilege escalation prevention | Phase 2: role/grant setters and operation scope remain enforced |
| ISO01 | Financial isolation | Phases 2/6: comprehensive own/colleague/foreign-salon read/write tests |

## Completion criteria

Every in-scope defect is fixed or has a specific external blocker with evidence. No excluded feature is silently implemented, and no excluded requirement is silently declared passed. Fresh tests preserve the previously fixed 11 assessments. The report distinguishes local correctness from live deployment assurance and does not promise that all 39 rows will become PASS while excluded requirements or live blockers remain.

This task creates the plan only. It does not apply migrations, change accounts, deploy code or begin the implementation described above.
