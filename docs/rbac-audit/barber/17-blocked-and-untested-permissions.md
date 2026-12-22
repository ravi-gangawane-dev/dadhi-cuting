# Blocked and untested work

Audit date: 2026-12-21, Asia/Calcutta. Baseline: e3c2b15.

**Evidence boundary:** PASS/FAIL/PARTIAL refer only to the cited repository-source, disposable PGlite or intercepted-browser scope. Actual Supabase Auth, HTTP API authorization, deployed RLS and Edge functions remain BLOCKED. No production accounts, schemas or data were changed. No tests bypassed real authentication; SQL identities and Auth responses were synthetic fixtures.

| ID | Module | Permission / feature | Expected | Status | Actual / limitation | Evidence | Defect IDs |
|---|---|---|---|---|---|---|---|
| ACT01 | Authentication | Login | Allowed | BLOCKED | Real employee login unavailable; fixture form succeeds | [UI-desktop-login](evidence/sanitized-logs/browser-results.json) |  |
| ACT03 | Authentication | Change own password | Allowed | BLOCKED | Auth SDK updateUser and 8-character UI validation exist; real update not executed | Source review (not runtime) |  |
| POS07 | POS / Service Entry | Own history and dashboard refresh after employee submission | Allowed with self ownership | BLOCKED | Dependent UI submission cannot run; store refresh exists but successful employee UI workflow is unavailable | Source review (not runtime), [UI-granted-route-6](evidence/sanitized-logs/browser-results.json) | BAR-02 |
| SES01 | Authentication | Invalid credential rejection | Secure identity/session behavior | BLOCKED | Fixture error handling passes; real Auth rejection unavailable | [UI-session-invalid](evidence/sanitized-logs/session-results.json) |  |
| SES02 | Authentication | Password reset and recovery | Secure identity/session behavior | BLOCKED | Email/mobile OTP and reset UI exist; real delivery/recovery untested | Source review (not runtime) |  |
| SES04 | Authentication | Session expiration and refresh | Secure identity/session behavior | BLOCKED | SDK auto refresh configured; no isolated real Auth clock/token tests | Source review (not runtime) |  |
| LIVE01 | Environment Verification | Real Supabase employee login and token validation | Verified in isolated non-production Supabase | BLOCKED | Docker/Podman unavailable; linked hosted project not confirmed non-production. No production access attempted. |  |  |
| LIVE02 | Environment Verification | Authenticated PostgREST/RPC authorization and persisted no-change checks | Verified in isolated non-production Supabase | BLOCKED | Docker/Podman unavailable; linked hosted project not confirmed non-production. No production access attempted. |  |  |
| LIVE03 | Environment Verification | Deployed schema/RLS/grants parity with repository migrations | Verified in isolated non-production Supabase | BLOCKED | Docker/Podman unavailable; linked hosted project not confirmed non-production. No production access attempted. |  |  |
| LIVE04 | Environment Verification | Owner Edge provisioning/reset/revoke and platform endpoints | Verified in isolated non-production Supabase | BLOCKED | Docker/Podman unavailable; linked hosted project not confirmed non-production. No production access attempted. |  |  |
| LIVE05 | Environment Verification | Real permission enable/revoke and audit visibility across active sessions | Verified in isolated non-production Supabase | BLOCKED | Docker/Podman unavailable; linked hosted project not confirmed non-production. No production access attempted. |  |  |
| LIVE06 | Environment Verification | Cross-salon hosted API/export isolation with all six accounts | Verified in isolated non-production Supabase | BLOCKED | Docker/Podman unavailable; linked hosted project not confirmed non-production. No production access attempted. |  |  |

## Environmental blocker

`supabase status` reported that Docker and Podman are unavailable. One linked hosted project and one Angular environment file exist, but neither is established as development/staging. No new hosted project was provisioned, no real test accounts were created, and no production data was read or modified. Endpoint/keys are intentionally omitted from artifacts. [Environment evidence](evidence/sanitized-logs/environment.json).

## Explicit unexecuted facets

- Actual Supabase login, invalid-password rejection, reset/change password, token expiry/refresh, first-login enforcement and global revocation.
- Authenticated HTTP CRUD/RPC/Edge calls, deployed policy/grant parity, concurrent token/session revocation and server audit persistence.
- Full POS → payment → receipt UI workflow (employee routes deny access), successful employee UI submission refresh, print/share destination behavior and downloaded export content.
- Historical/multiple-service date-range interactions, every mobile drawer/control action, configurable owner UI toggles and refresh-state persistence.
- Real browser session behavior after externally changed roles and session invalidation across devices.

These facets are included as BLOCKED or PARTIAL assessments rather than being silently called passed; there are no standalone NOT TESTED rows because their parent assessments explicitly record the missing facet. No non-applicable exclusions were used. Missing fine-grained features are NOT IMPLEMENTED, not environment-blocked.

To unblock: supply or start an authorized isolated Supabase stack with all migrations and deployed Edge functions; provision the six dedicated accounts through supported admin flows; use their real password login sessions; repeat all positive/negative HTTP cases and verify persisted records before/after denials. New hosted provisioning would require approval.
