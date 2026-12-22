# Remediation results for the 12/21 failed permissions

Run date: 2026-12-22, Asia/Calcutta. Source list: `09-failed-permissions.md` / `permission-results.json` (11 `FAIL` rows). Original dated evidence under `evidence/sanitized-logs/` is unchanged; this run is recorded under `evidence/remediation-20261222/`.

**Result: 11 / 11 fixed** in the disposable PGlite + intercepted Angular browser harnesses (synthetic Auth), with read-only hosted API verification after pushing the pending migrations.

| # | ID | Status | Evidence in `evidence/remediation-20261222/` |
|---|---|---|---|
| 1 | ACT07 | PASS | `database-results.json` (`ACT07`); `browser-results.json` (`*-ACT19-ACT07`) |
| 2 | ACT15 | PASS | `database-results.json` (`ACT15`); `browser-results.json` (`*-ACT15-POS06`) |
| 3 | ACT17 | PASS (fixed denial) | `database-results.json` (`ACT17`); `browser-results.json` (`*-DASH09-POS02`, no discount input) |
| 4 | ACT19 | PASS | `database-results.json` (`ACT19`, `PRIVILEGES`); `browser-results.json` (`*-ACT19-ACT07`) |
| 5 | ACT20 | PASS | `database-results.json` (`ACT20`, `CUSTOMER-GRANTS`); `browser-results.json` (`*-ACT20`) |
| 6 | DASH03 | PASS | `database-results.json` (`DASH03`); `browser-results.json` (`*-DASH03`) |
| 7 | DASH09 | PASS | `browser-results.json` (`*-DASH09-POS02`); `database-results.json` (`ACT07`, `ISOLATION`) |
| 8 | POS02 | PASS | `database-results.json` (`POS02`, `ISOLATION`); `browser-results.json` (`*-DASH09-POS02`) |
| 9 | POS04 | PASS | `database-results.json` (`POS04`, `ACT07`); `browser-results.json` (`*-ACT19-ACT07`) |
| 10 | POS06 | PASS | `browser-results.json` (`*-ACT15-POS06`); `database-results.json` (`ACT15`, `ISOLATION`) |
| 11 | NAV01 | PASS | `browser-results.json` (`*-NAV01`, `*-personal-routes`, `*-logout`) |

Machine-readable mapping: `evidence/remediation-20261222/failed-11-results.json`.

## Harness totals

- `npm run test:employee:db` — 18/18 PASS
- `npm run test:employee:browser` — 27/27 PASS, 0 page errors (desktop, mobile, granted employee)
- `npm run test:db` — 84 checks PASS
- `npx ng test --watch=false` — 76/76 PASS (45 files)
- `npx ng build` — PASS

## Scope notes

- ACT17 is resolved as a **fixed employee discount denial** (server rejects nonzero employee discounts; POS hides discount input), not an added configurable CFG control. The eight excluded items (`CFG01, CFG02, CFG03, CFG05, CFG06, CFG07, CFG08, CFG09`) remain unimplemented.
- Hosted verification on `qtsvejbzvdizavoevnoi` was read-only after `supabase db push` (10 pending migrations): `salon_permissions` 200, `employee_customers` 200 limited projection, and `record_payment` now applies ownership validation (`"Only your own payments are allowed"`) instead of the legacy `"Not authorized"`. No hosted payment or data mutation was performed.
- Remaining audit rows outside these 11 (`PARTIAL`, `BLOCKED`, `NOT IMPLEMENTED`, `PASS`) were not recomputed here; historical reports remain historical.
