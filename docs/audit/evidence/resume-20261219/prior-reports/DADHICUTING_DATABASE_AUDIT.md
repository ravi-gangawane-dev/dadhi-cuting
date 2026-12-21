# DadhiCuting — Database & Backend Audit

**Audit ID:** DC-AUDIT-20261218-REAUDIT · **Date:** 2026-12-18
**Method:** isolated PGlite PostgreSQL harness (`npm run test:db`); all 14 migrations applied in order; mocked auth/storage schemas.

## 1. Schema inventory

Tables: salons, user_profiles, salon_members, employees, customers, service_categories, services, service_entries, service_entry_items, payments, expense_categories, expenses, daily_closings, appointments, notifications, audit_logs, platform tables, storage object policies.

Phase 1 migrations verified applied:
- 202612190001 customer archiving (active + index + audit trigger)
- 202612190002 service description
- 202612190003 service image
- 202612190004 date format (CHECK)
- 202612190005 receipt preferences (jsonb object CHECK)
- 202612190006 customer archive guard (day-lock + no-op guard)
- 202612190007 service storage policies (services folder)
- 202612190008 service description length CHECK (≤500)

## 2. Verified backend behaviors (84/84 PASS)

- Financial: server-calculated discounted invoice; overpayment and negative payment denied; NaN/null rejected; partial/split payments; reversal restores balance; unpaid void vs paid protection; report exact revenue/receipts/expenses.
- Integrity: idempotency by request_id; changed payload rejected; invalid item rolls back entire invoice; direct financial insert/total edit denied.
- Closing: server cash/variance calculation; duplicate closing rejected; closed-day blocks reversal/expense deletion/customer archive/late mutations.
- RLS/roles: cross-salon SELECT/mutations/RPC/foreign-key denied; receptionist cannot manage staff/expenses/close/void; employee read scoping; accountant read-only; owner membership/role/capability rules; feature flags gate RPCs; capability grants audited.
- New features: description/image/date/receipt-pref constraints; customer archive audit/cross-salon/closed-day; service image storage upload/deny/read/delete isolation.

## 3. Data model observations

- Money uses numeric(12,2) with CHECK constraints — no floating-point storage.
- Financial writes occur through RPCs with transaction integrity (invalid item rollback verified).
- Migration 202612190007 recreates storage policies; existing folder rules preserved.

## 4. Limitations

- Hosted Supabase project not inspected or migrated (no credentials; requires approval).
- Storage API upload behavior (bytes/signed URL) is mocked in PGlite; only RLS policy logic is verified.
- No loaded-dataset query performance benchmarking was performed.
