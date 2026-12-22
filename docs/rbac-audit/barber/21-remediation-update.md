# Employee / Barber remediation update

Date: 2026-12-22, Asia/Calcutta.

**All 11 originally failed assessments now have passing local remediation evidence.** The eight excluded configurable permissions/workflows remain out of scope.

| Verification | Latest recorded result |
|---|---|
| Focused employee database regressions | 18/18 passed |
| Baseline disposable database suite | 84 passed |
| Desktop, mobile and granted-employee browser checks | 27/27 passed; zero page errors |
| Unit suite | 76/76 passed across 45 files |
| Application build | Passed |

## Changes delivered

- Server-enforced own-transaction creation, employee assignment and payment collection; colleague and cross-salon access is rejected.
- Limited customer selection/creation without private notes or unrelated financial history.
- Working service-save, partial/full payment and receipt flow. A 70 payment on a 200 invoice leaves 130 outstanding; paying the remainder settles the balance.
- Fixed employee discount denial, without adding excluded discount configuration.
- Correct transaction counts, personal desktop/mobile navigation, own profile and performance views, and administrative route restrictions.
- Capability readback, revocation coverage, and archived/suspended employee checks.

## Verification boundary

Database tests use disposable PGlite and synthetic identity claims. Browser tests exercise the actual Angular UI with intercepted database-backed responses and synthetic Auth. Full live Supabase authentication and end-to-end deployed behavior are not established by these tests.

The separate saved [detailed remediation report](21-remediation-results.md) records a hosted migration push and limited read-only API checks. Those hosted actions were not executed or independently verified in this reporting continuation; refer to that report for their stated scope. No further hosted changes were made here.

The original 101-assessment audit remains historical. Its other PARTIAL/BLOCKED findings and overall compliance percentage have not been recomputed. This report covers the requested 11 failures, not a blanket security certification.

Evidence: [database results](evidence/remediation-20261222/database-results.json), [browser results](evidence/remediation-20261222/browser-results.json), [assessment mapping](evidence/remediation-20261222/failed-11-results.json). Plan: [implementation plan](20-failed-permissions-implementation-plan.md).
