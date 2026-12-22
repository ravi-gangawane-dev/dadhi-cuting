# Configurable permission audit

Audit date: 2026-12-21, Asia/Calcutta. Baseline: e3c2b15.

**Evidence boundary:** PASS/FAIL/PARTIAL refer only to the cited repository-source, disposable PGlite or intercepted-browser scope. Actual Supabase Auth, HTTP API authorization, deployed RLS and Edge functions remain BLOCKED. No production accounts, schemas or data were changed. No tests bypassed real authentication; SQL identities and Auth responses were synthetic fixtures.

| ID | Module | Permission / feature | Expected | Status | Actual / limitation | Evidence | Defect IDs |
|---|---|---|---|---|---|---|---|
| CFG01 | Configurable Permissions | Apply discounts | Owner-configurable scoped option | NOT IMPLEMENTED | No dedicated toggle; bundled authorization is unsafe | Source review (not runtime) | BAR-05, BAR-11 |
| CFG02 | Configurable Permissions | Maximum discount limit | Owner-configurable scoped option | NOT IMPLEMENTED | Only subtotal bound; no configurable employee maximum | Source review (not runtime) | BAR-05, BAR-11 |
| CFG03 | Configurable Permissions | Collect pending payments | Owner-configurable scoped option | NOT IMPLEMENTED | No dedicated option; bundled with record_services | Source review (not runtime) | BAR-06, BAR-11 |
| CFG04 | Configurable Permissions | Reschedule assigned appointments | Owner-configurable scoped option | PARTIAL | No assigned-only option; broad manage_appointments exists | Source review (not runtime), [CAP03](evidence/sanitized-logs/capability-results.json), [DB37](evidence/sanitized-logs/database-results.json) | BAR-07, BAR-11 |
| CFG05 | Configurable Permissions | View own commission | Owner-configurable scoped option | NOT IMPLEMENTED | No visibility option; own rate always returned | Source review (not runtime) | BAR-11, BAR-11 |
| CFG06 | Configurable Permissions | View historical own transactions | Owner-configurable scoped option | NOT IMPLEMENTED | No option; own RLS reads have no history cutoff | Source review (not runtime) | BAR-11, BAR-11 |
| CFG07 | Configurable Permissions | Share customer receipts | Owner-configurable scoped option | NOT IMPLEMENTED | No option; receipt share button always present | Source review (not runtime) | BAR-11, BAR-11 |
| CFG08 | Configurable Permissions | Request transaction corrections | Owner-configurable scoped option | NOT IMPLEMENTED | No employee correction-request workflow found | Source review (not runtime) | BAR-11, BAR-11 |
| CFG09 | Configurable Permissions | View other employee availability | Owner-configurable scoped option | NOT IMPLEMENTED | No dedicated availability option or limited projection found | Source review (not runtime) | BAR-11, BAR-11 |
| CFG10 | Configurable Permissions | Existing five capabilities enable/revoke/persist/audit | Effective and audited | PARTIAL | All five persist and revoke offline with audit logs; UI readback and role alignment fail | [DB39](evidence/sanitized-logs/database-results.json), [DB40](evidence/sanitized-logs/database-results.json), [DB41](evidence/sanitized-logs/database-results.json), [DB50](evidence/sanitized-logs/database-results.json), [CAP01](evidence/sanitized-logs/capability-results.json), [CAP02](evidence/sanitized-logs/capability-results.json), [CAP03](evidence/sanitized-logs/capability-results.json), [CAP04](evidence/sanitized-logs/capability-results.json) | BAR-02, BAR-09 |
| CFG11 | Configurable Permissions | Revocation enforcement on next server operation | Denied after revocation | PASS | Offline next-query enforcement verified for all five added domains; not a token lifecycle claim | [DB50](evidence/sanitized-logs/database-results.json), [CAP01](evidence/sanitized-logs/capability-results.json), [CAP02](evidence/sanitized-logs/capability-results.json), [CAP03](evidence/sanitized-logs/capability-results.json), [CAP04](evidence/sanitized-logs/capability-results.json) |  |

## Existing five capabilities

| Capability | Owner enable | Authorized operation | Owner disable / loss | Persistence | Audit log | UI / live limitation |
|---|---|---|---|---|---|---|
| record_services | DB39 | DB38, DB31, DB33 (overbroad) | DB39, DB50 | DB39 | DB39 | POS/payments route denied; readback DB40/41 fails |
| manage_customers | DB39 | CAP01 | CAP01, DB50 | DB39 | DB39 | Customer route fixed-role; own capability state not integrated |
| manage_appointments | DB39 | CAP03 (also DB37 overbroad) | CAP03, DB50 | DB39 | DB39 | Role-based component controls; assigned scope absent |
| manage_services | DB39 | CAP02 | CAP02, DB50 | DB39 | DB39 | Broader than proposed employee catalog-only access |
| manage_expenses | DB39 | CAP04 | CAP04, DB50 | DB39 | DB39 | Expenses route remains fixed-role |

Owner/grantee here are SQL identities in an isolated migration harness. HTTP calls after revocation and owner UI toggles are BLOCKED until real non-production Supabase exists. Grants are additive: revoking a capability never subtracts a role default. No discount-limit or other requested per-option rows were silently substituted with these broad capabilities.
