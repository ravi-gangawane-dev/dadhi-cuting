# Authentication and session security

Audit date: 2026-12-21, Asia/Calcutta. Baseline: e3c2b15.

**Evidence boundary:** PASS/FAIL/PARTIAL refer only to the cited repository-source, disposable PGlite or intercepted-browser scope. Actual Supabase Auth, HTTP API authorization, deployed RLS and Edge functions remain BLOCKED. No production accounts, schemas or data were changed. No tests bypassed real authentication; SQL identities and Auth responses were synthetic fixtures.

| ID | Module | Permission / feature | Expected | Status | Actual / limitation | Evidence | Defect IDs |
|---|---|---|---|---|---|---|---|
| ACT01 | Authentication | Login | Allowed | BLOCKED | Real employee login unavailable; fixture form succeeds | [UI-desktop-login](evidence/sanitized-logs/browser-results.json) |  |
| ACT02 | Authentication | Logout | Allowed | PARTIAL | Fixture clears both tabs and re-entry; real server session invalidation blocked | [UI-session-logout](evidence/sanitized-logs/session-results.json) |  |
| ACT03 | Authentication | Change own password | Allowed | BLOCKED | Auth SDK updateUser and 8-character UI validation exist; real update not executed | Source review (not runtime) |  |
| SES01 | Authentication | Invalid credential rejection | Secure identity/session behavior | BLOCKED | Fixture error handling passes; real Auth rejection unavailable | [UI-session-invalid](evidence/sanitized-logs/session-results.json) |  |
| SES02 | Authentication | Password reset and recovery | Secure identity/session behavior | BLOCKED | Email/mobile OTP and reset UI exist; real delivery/recovery untested | Source review (not runtime) |  |
| SES03 | Authentication | First-login password change | Secure identity/session behavior | PARTIAL | Dashboard hint and update handler exist; metadata flag is not mandatory enforcement; real password update blocked | Source review (not runtime) |  |
| SES04 | Authentication | Session expiration and refresh | Secure identity/session behavior | BLOCKED | SDK auto refresh configured; no isolated real Auth clock/token tests | Source review (not runtime) |  |
| SES05 | Authentication | Archived/deactivated employee rejection | Secure identity/session behavior | PARTIAL | Membership suspension blocks DB; archive does not block grants; suspended fixture routes to onboarding | [DB44](evidence/sanitized-logs/database-results.json), [DB45](evidence/sanitized-logs/database-results.json), [UI-session-suspended](evidence/sanitized-logs/session-results.json) | BAR-12, BAR-17 |
| SES06 | Authentication | Permission changes during active sessions | Secure identity/session behavior | PARTIAL | Offline current-claim DB rechecks grants; frontend role cache does not react to external permission changes without reload; live test blocked | [DB39](evidence/sanitized-logs/database-results.json), [DB50](evidence/sanitized-logs/database-results.json), Source review (not runtime) | BAR-02 |
| SES07 | Authentication | Multiple browser tabs | Secure identity/session behavior | PARTIAL | Fixture session restore and logout propagate; real refresh/revocation races blocked | [UI-session-tabs](evidence/sanitized-logs/session-results.json), [UI-session-logout](evidence/sanitized-logs/session-results.json) |  |
| SES08 | Authentication | Role changes | Secure identity/session behavior | PARTIAL | Next DB query uses changed role; real active UI refresh behavior blocked | [CAP05](evidence/sanitized-logs/capability-results.json), Source review (not runtime) |  |
| SES09 | Authentication | Prevent unauthorized privilege escalation | Secure identity/session behavior | PARTIAL | Own role/capability setters deny; broad grants enable cross-employee operation scope escalation | [DB13](evidence/sanitized-logs/database-results.json), [DB14](evidence/sanitized-logs/database-results.json), [DB31](evidence/sanitized-logs/database-results.json), [DB33](evidence/sanitized-logs/database-results.json) | BAR-04, BAR-06 |

## Executed fixture observations

| ID | Scenario | Result | Detail |
|---|---|---|---|
| UI-session-invalid | Invalid login fixture error keeps user on login page | PASS | Assertion satisfied |
| UI-session-login | Employee login form completes against fixture | PASS | Assertion satisfied |
| UI-session-tabs | Second browser tab restores synthetic employee session | PASS | Assertion satisfied |
| UI-session-logout | Logout clears both tabs and prevents dashboard re-entry | PASS | Assertion satisfied |
| UI-session-suspended | Suspended membership goes to account-locked, not onboarding | FAIL | Expected values to be strictly equal: + actual - expected  + '/onboarding' - '/account-locked'  |

Session persistence, auto refresh and URL recovery are configured in SupabaseService. AuthService subscribes to SDK auth changes; store clears its state on logout/user change. The store caches loaded roles and does not subscribe to membership/permission changes. Database current-membership checks help protect next operations but cannot erase already-disclosed browser data. First-login metadata is a hint; mandatory first-password-change policy was not established. Actual token expiration, refresh, email/OTP delivery, logout invalidation and Edge revocation remain BLOCKED.

Suspension fixture: [screenshot](evidence/screenshots/session-suspended.png). It reaches onboarding; DB suspension and onboarding prohibition still hold. Archiving a staff row is not the same as deactivating its membership (BAR-12).
