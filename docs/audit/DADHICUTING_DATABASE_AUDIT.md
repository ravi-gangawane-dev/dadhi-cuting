# DadhiCuting — current working-tree audit

Audit finalized 2026-12-19T18:14:26.024Z (UTC; local zone Asia/Calcutta). Repository main, HEAD c3667384e4e251a8924704a824110851d05e4ec6, **dirty working tree** identified by [238-file SHA-256 manifest](evidence/resume-20261219/snapshot.json) and [final hash verification](evidence/resume-20261219/revision-validation.json). Evidence from the original clean revision and previous reports is historical; current conclusions use CURRENT-* logs and resume-20261219 evidence. Prior reports are preserved in [prior-reports](evidence/resume-20261219/prior-reports/). Do not combine their counts with this audit.

Audit only: no product logic/schema changes, hosted business writes, deployments, dependency installation, commits or pushes were performed during this audit. Existing user changes were preserved.

Live-harness limitation: the conservative POST allowlist also blocked a read-only storage signed-URL request. The resulting “Failed to fetch” message on the salon profile screenshot is a harness artifact, not a confirmed product defect. Logo rendering/storage remains unverified. Path-only page assertions do not prove error-free page functionality; failed HTTP responses are reported separately, and aborted requests are visible in CURRENT-LIVE.log rather than the HTTP response inventory.

## Hosted read-only inspection

[Catalog evidence](evidence/current-live-schema.json) records 21 public tables, RLS enabled on all 21, 79 policies, 60 indexes and 31 public functions. Primary/foreign/unique/check constraints, nullability, indexes, triggers and function definitions are included in the read-only catalog extraction; their presence alone does not prove every policy is correct. Hosted migration history has 13 versions, while the working tree has 21 migration files. Pending: 202612190001 through 202612190008. No migration was applied by the audit.

Hosted customer active filtering fails; new service and salon preference fields fail read-only schema checks. SQL SELECT contract failure is decisive compatibility evidence; no hosted mutation failure is claimed.

## Isolated database behavior

84 base assertions and 13 extended assertions pass using actual migrations in PGlite with mocked Auth/Storage schemas. Coverage includes transactional invoice creation, decimal validation, idempotency key payload conflicts, atomic split receipts, negative/overpayment rejection, direct-write rejection, reversal/void rules, historical prices, RLS role/tenant isolation, closed-day protection, customer archive and new service/preferences columns. [Base log](evidence/CURRENT-DB.log), [extended results](evidence/database-extended.json).

Isolated reconciliation: revenue INR 540.70, receipts INR 420.45, expenses INR 20.20, outstanding INR 120.25. Methods: cash INR 220.35, UPI INR 100.10, card INR 100.00. Three visits / five service units. Exact SQL NUMERIC arithmetic and checks protect persisted amounts; browser rupee-number calculations are not a formal universal floating-point proof. [Records and aggregates](evidence/financial-reconciliation.json). Receipt UI still miscounts synthetic pending rows (BUG-RECEIPT-001).

Hosted reconciliation is zero-financial-data only and cannot establish non-empty accuracy. Single-connection PGlite Promise.all queues do not demonstrate true concurrent transactions. Query plans on representative volume, actual hosted storage policy round trips, backup/restore, and independent-connection races remain BLOCKED.

## Integrity and workflow boundary

UI calls SalonStoreService → SalonDataService → create-service/receipt/closing RPC → transaction and policies → refreshed store. Fixture intercepts replace the API boundary; isolated SQL starts at the database boundary. They cannot be spliced together into a claimed live end-to-end pass. Test records are synthetic and in memory; cleanup verified by database/process destruction in [inventory](evidence/test-data-inventory.json).
