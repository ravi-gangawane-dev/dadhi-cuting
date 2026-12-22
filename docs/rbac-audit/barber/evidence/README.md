# Evidence index

All identities/records are synthetic. No real Supabase request was made by the audit harnesses.

- sanitized-logs/database-results.json: 51 offline acceptance assertions; expected failures retained.
- sanitized-logs/capability-results.json: seven additional grant/revoke, role and storage checks.
- sanitized-logs/browser-results.json: 81 actual Angular fixture assertions across desktop/mobile/granted modes.
- sanitized-logs/session-results.json: five fixture-only session checks.
- sanitized-logs/browser-fixture.json and browser-granted-fixture.json: actual offline RLS-filtered data used by browsers.
- sanitized-logs/environment.json and audit-execution-summary.json: scope/provenance.
- sanitized-logs/build.log, unit-tests.log, existing-database.log: separate baseline checks.
- screenshots/: synthetic screens; paid-receipt, navigation and suspension evidence.
- traces/: Playwright traces; synthetic endpoint/public key and synthetic session values only. Open locally with `npx playwright show-trace <path>`.

Do not interpret intercepted Auth responses as successful authentication testing. Reports classify live Auth/API/deployed RLS separately as BLOCKED.
