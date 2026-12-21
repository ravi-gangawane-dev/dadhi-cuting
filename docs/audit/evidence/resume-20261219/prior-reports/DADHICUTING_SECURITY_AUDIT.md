# DadhiCuting — Security & Authorization Audit

**Audit ID:** DC-AUDIT-20261218-REAUDIT · **Date:** 2026-12-18
**Scope:** authorized, non-destructive offline verification only.

## 1. Authentication & client

- Client config exposes only the Supabase URL and publishable key (no service-role key in browser bundle).
- `authGuard` redirects unauthenticated users to /auth/login (browser test PASS) and handles onboarding, suspended account and role data.
- `featureGuard` fails closed when a feature entitlement is unavailable (server-evaluated `feature_state`).
- Live Supabase Auth enforcement could not be verified (no credentials) — AUTH-001/004/005/007/010 BLOCKED.

## 2. Authorization (verified in DB harness)

- RLS enabled on all salon-scoped tables; policies scope by salon_id and private.has_role.
- Role matrix verified: owner/manager/receptionist/employee/accountant; cross-salon SELECT/mutations/RPC denied; receptionist cannot close day/void/manage staff/expenses; employee read scope; capability grants audited; owner cannot escalate roles or self-assign platform roles.
- Feature flags/entitlements enforced server-side.

## 3. Storage security

- Bucket `salon-private` is private; existing logo/employee/expense policies preserved.
- New service-image policy: owner/manager upload/delete under `<salon>/services/`; all active salon members may read service images; other salons denied (4 DB storage checks PASS).
- Client validates MIME type, 5 MB size limit and file magic bytes; random UUID paths; old file removed only after DB update.
- Upload execution against hosted Storage is BLOCKED (not tested end-to-end).

## 4. Application security checks

- CSV export: quotes cells and prefixes formula-leading text with apostrophe (unit tests PASS).
- Receipt routes require auth; no public receipt link; share text contains no customer PII.
- Input validation: service description ≤500 (UI + DB), date format CHECK, receipt preferences object CHECK, numeric CHECKs on money.
- XSS: Angular template escaping used; no unsafe innerHTML found in reviewed components.
- Audit logging: archive/restore, capability changes, closing, voids, platform actions write audit rows (DB tests PASS).

## 5. Verification gaps

- No critical or high code security vulnerability observed in the offline evidence.
- Hosted multi-account RLS HTTP test, hosted Auth flows, hosted storage upload, non-owner browser UI checks (ROLE-008) and axe accessibility were not executed.

## 6. Dependency audit

`npm audit --omit=dev` → 0 vulnerabilities (production dependencies). Dev dependency audit was not re-run in this pass; prior evidence recorded 5 findings (2 critical, 3 moderate) in dev tooling.
