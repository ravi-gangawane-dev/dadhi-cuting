# Backend authorization

Audit date: 2026-12-21, Asia/Calcutta. Baseline: e3c2b15.

**Evidence boundary:** PASS/FAIL/PARTIAL refer only to the cited repository-source, disposable PGlite or intercepted-browser scope. Actual Supabase Auth, HTTP API authorization, deployed RLS and Edge functions remain BLOCKED. No production accounts, schemas or data were changed. No tests bypassed real authentication; SQL identities and Auth responses were synthetic fixtures.

The application calls Supabase PostgREST and SQL RPCs directly. Server-side checks were executed as authenticated SQL roles only, not through a real HTTP Auth boundary.

| Surface | Observed control | Result / limitation |
|---|---|---|
| create_service_entry | Active membership or record_services; salon feature; active employee in supplied salon; service pricing; discount numeric bounds; idempotency | Default employee denied; granted employee may choose another staff and unauthorized discount. DB07/31/32/38/43 |
| record_payment | Role or record_services; salon feature; same-salon completed invoice; amount/confirmation/idempotency checks | No employee ownership or pending permission. DB11/33 |
| report_summary | SECURITY INVOKER; RLS-filtered aggregates | Correct default isolation, incorrect paid balance without payment rows; broad grant expands aggregates. DB04/12/34 |
| void_service_entry / void_payment | Owner/manager role check | Employee rejected; unchanged data. DB21/22 |
| set_member_role/active/permission | Active owner predicate, role validation and audit | Self-elevation rejected; revoke/current role checks work offline. DB13/14/39/44/51, CAP05 |
| manage-employee-account Edge | getUser verifies caller, then active owner in requested salon before service-role actions | Source-reviewed only; real Edge HTTP tests BLOCKED |
| platform-admin-ops Edge | getUser and backend platform_admins membership | Source-reviewed only; real HTTP tests BLOCKED |

Sensitive responses are not generally field-projected: SalonDataService.list selects *. Hiding payments in the employee store does not prevent network exposure under grants. Ownership checks must precede reads and writes, not rely on UI employee selectors. No crypto/token-forgery testing was performed.
