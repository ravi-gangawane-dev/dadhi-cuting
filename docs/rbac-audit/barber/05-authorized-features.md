# Authorized employee features

Audit date: 2026-12-21, Asia/Calcutta. Baseline: e3c2b15.

**Evidence boundary:** PASS/FAIL/PARTIAL refer only to the cited repository-source, disposable PGlite or intercepted-browser scope. Actual Supabase Auth, HTTP API authorization, deployed RLS and Edge functions remain BLOCKED. No production accounts, schemas or data were changed. No tests bypassed real authentication; SQL identities and Auth responses were synthetic fixtures.

The following allowed reads/calculations were verified in the stated local scope. Login/password mechanisms are not marked passed merely because fixture login works.

| ID | Module | Permission / feature | Expected | Status | Actual / limitation | Evidence | Defect IDs |
|---|---|---|---|---|---|---|---|
| ACT04 | Employee Management | View own profile | Allowed | PASS | Own mapped staff record and route accessible | [DB01](evidence/sanitized-logs/database-results.json), [UI-desktop-route-3](evidence/sanitized-logs/browser-results.json) |  |
| ACT08 | POS / Service Entry | View own transactions | Allowed | PASS | Own records and recent dashboard data available | [DB02](evidence/sanitized-logs/database-results.json), [UI-desktop-route-1](evidence/sanitized-logs/browser-results.json) |  |
| ACT32 | Appointments | View assigned appointments | Allowed | PASS | Assigned rows only by default and route accessible | [DB03](evidence/sanitized-logs/database-results.json), [UI-desktop-route-5](evidence/sanitized-logs/browser-results.json) |  |
| CAT01 | Service Categories | View active categories | Allowed | PASS | Active same-salon categories returned offline | [DB06](evidence/sanitized-logs/database-results.json) |  |
| DASH01 | Dashboard | Today personal revenue | Personal/authorized scope only | PASS | Default summary is personal 200, not salon 400 | [DB04](evidence/sanitized-logs/database-results.json) |  |
| DASH02 | Dashboard | Today customers served | Personal/authorized scope only | PASS | Personal visits=1; customer count is a visit count, not distinct-person count | [DB04](evidence/sanitized-logs/database-results.json) |  |
| DASH04 | Dashboard | Today completed services | Personal/authorized scope only | PASS | Personal summary services=1; offline fixture and source verified | [DB04](evidence/sanitized-logs/database-results.json) |  |
| DASH06 | Dashboard | Assigned upcoming appointments | Personal/authorized scope only | PASS | Default assigned RLS plus upcomingAppointments filter; no other appointments returned | [DB03](evidence/sanitized-logs/database-results.json), Source review (not runtime) |  |
| POS03 | POS / Service Entry | Server price calculation ignores client price | Allowed with self ownership | PASS | Granted direct RPC ignores unit_price=1 and bills catalog 200 | [DB38](evidence/sanitized-logs/database-results.json) |  |
| POS05 | POS / Service Entry | Duplicate transaction prevention | Allowed with self ownership | PASS | Same request ID returns same invoice in granted offline RPC | [DB38](evidence/sanitized-logs/database-results.json) |  |
| NAV04 | Navigation | Browser refresh/history cannot bypass restricted expenses | Scoped consistent access | PASS | Reload/history keeps forbidden expenses unavailable on desktop and mobile | [UI-desktop-refresh](evidence/sanitized-logs/browser-results.json), [UI-mobile-refresh](evidence/sanitized-logs/browser-results.json) |  |

## Available with limitations

| ID | Module | Permission / feature | Expected | Status | Actual / limitation | Evidence | Defect IDs |
|---|---|---|---|---|---|---|---|
| ACT02 | Authentication | Logout | Allowed | PARTIAL | Fixture clears both tabs and re-entry; real server session invalidation blocked | [UI-session-logout](evidence/sanitized-logs/session-results.json) |  |
| ACT05 | Employee Management | Edit permitted personal information | Allowed | PARTIAL | Own user_profiles update succeeds offline; UI save and real Auth profile flow not executed | [DB29](evidence/sanitized-logs/database-results.json) |  |
| ACT13 | Billing | Generate and view own receipt | Allowed | PARTIAL | Own invoice renders/print handler exists, but paid amount/balance are wrong; actual print dialog not executed | [DB02](evidence/sanitized-logs/database-results.json), [UI-desktop-paid-receipt](evidence/sanitized-logs/browser-results.json), [UI-granted-paid-receipt](evidence/sanitized-logs/browser-results.json) | BAR-08 |
| ACT18 | Pending Payments | Collect pending payments | Configurable | PARTIAL | Default denied; broad grant permits colleague collection; no dedicated toggle and UI still denies | [DB11](evidence/sanitized-logs/database-results.json), [DB33](evidence/sanitized-logs/database-results.json), [UI-granted-route-9](evidence/sanitized-logs/browser-results.json) | BAR-06, BAR-02, BAR-11 |
| ACT23 | Service Management | View active services and prices | Allowed, active-only | PARTIAL | Active catalog available but archived records also returned by database | [DB06](evidence/sanitized-logs/database-results.json), [DB46](evidence/sanitized-logs/database-results.json), [UI-desktop-route-4](evidence/sanitized-logs/browser-results.json) | BAR-15 |
| ACT27 | Reports & Analytics | View own performance | Allowed | PARTIAL | Personal summary RPC works, full report route denied | [DB04](evidence/sanitized-logs/database-results.json), [UI-desktop-route-10](evidence/sanitized-logs/browser-results.json) | BAR-13 |
| ACT33 | Appointments | Manage assigned appointments | Configurable | PARTIAL | Broad grant enables writes and revokes them, but also covers colleagues and fixed-role UI does not reflect it | [CAP03](evidence/sanitized-logs/capability-results.json), [DB37](evidence/sanitized-logs/database-results.json) | BAR-07, BAR-02, BAR-11 |
| SAL01 | Salon Profile | Read-only business information | Allowed | PARTIAL | Business row loads but dedicated profile route is owner-only | [DB05](evidence/sanitized-logs/database-results.json), [UI-desktop-route-11](evidence/sanitized-logs/browser-results.json) | BAR-13 |
| POS01 | POS / Service Entry | Default walk-in customer | Allowed with self ownership | PARTIAL | Source defaults to cust_walkin; real employee POS unreachable | Source review (not runtime), [UI-desktop-route-6](evidence/sanitized-logs/browser-results.json) | BAR-01 |
