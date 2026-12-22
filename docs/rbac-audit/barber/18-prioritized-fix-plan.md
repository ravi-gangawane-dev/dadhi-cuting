# Prioritized fix plan — recommendations only

Audit date: 2026-12-21, Asia/Calcutta. Baseline: e3c2b15.

**Evidence boundary:** PASS/FAIL/PARTIAL refer only to the cited repository-source, disposable PGlite or intercepted-browser scope. Actual Supabase Auth, HTTP API authorization, deployed RLS and Edge functions remain BLOCKED. No production accounts, schemas or data were changed. No tests bypassed real authentication; SQL identities and Auth responses were synthetic fixtures.

No fixes were applied. Resolve the documented product requirement discrepancy before changing default employee access. Do not solve missing access by granting the current broad capabilities to every employee.

| Priority | Defects | Work | Acceptance / retest |
|---|---|---|---|
| P0 — release gate | BAR-03, BAR-04, BAR-05, BAR-06, BAR-07, BAR-12 | Scope granted reads/writes to active authenticated employee; separate other-staff authority, discounts/limits and pending collection; align archiving with revocation | DB30–37/45 fail now and must pass with positive self-owned counterparts. Assert raw HTTP responses contain no colleagues records and denied writes do not persist. |
| P1 — employee workflow | BAR-01, BAR-02, BAR-08, BAR-09, BAR-13 | Approve default workflow contract, add narrow self-service paths, own payment read/receipt correctness, readable capability state, route/component alignment | Complete real employee transaction/payment/receipt workflow; exact balance assertions; grant/revoke/reload and audit verification. |
| P1 — authorization presentation | BAR-10, BAR-14, BAR-17 | Separate account profile from salon administration; personal navigation; suspension before onboarding | Direct URL/refresh/history/mobile controls reject forbidden pages; profile/password remains accessible; suspended account shows lock screen. |
| P2 — optional permissions and metrics | BAR-11, BAR-15, BAR-16 | Implement agreed fine-grained options; active-only catalog contract; range-aware personal KPIs | Each option has enable/disable/audit/live-session tests; multi-day/multi-service fixtures prove correct counts. |
| Required independent verification | LIVE01–LIVE06 | Run in isolated full Supabase with actual six-account authentication | All relevant backend, Edge and RLS assertions repeated through HTTP; deployed migration/grant parity recorded. |

Broad existing manage_services/manage_expenses capabilities and employee read-only defaults are historical design facts, not signed approval for changing the proposed policy. Fixes must preserve positive owner/manager/receptionist behavior and tenant isolation while tightening employee scope.
