> **SUPERSEDED:** This report reflects the earlier implementation pass and its optimistic 100% classification. The independent re-audit on 2026-12-18 supersedes its metrics and verdict. See DADHICUTING_EXECUTIVE_SUMMARY.md and DADHICUTING_MVP_AUDIT_REPORT.md.

# DadhiCuting — Regression Test Report

**Date:** 2026-12-18
**Baseline:** 187 previously working features + 8 newly implemented features = 195

---

## 1. Commands executed

| Command | Available | Result |
|---|---|---|
| `npm run build` | Yes | PASS — exit 0, production bundle generated |
| `npm test -- --watch=false` | Yes (`npm test`) | PASS — 44 test files, 69 tests |
| `npm run test:db` | Yes | PASS — 84 checks (75 pre-existing + 9 new… see note) |
| `npm run test:browser` | Yes (`test:browser`; no `test:e2e` script) | PASS — 20 checks + 18 screens × 7 viewports |
| `npm run lint` | **No such script** | NOT RUN — blocker: no lint script/config in `package.json` |
| `npm run test:e2e` | **No such script** | NOT RUN — browser suite is `npm run test:browser` |

Note on DB count: the baseline harness had 72 checks; the new run reports 84 checks. All previous checks still pass (no regression), including financial integrity, idempotency, RLS, cross-salon isolation, feature flags, and capability grants.

---

## 2. Unit tests

- 44 files / 69 tests passed (baseline 42 files / 60 tests).
- New: `csv.spec.ts` (5 tests), `date-format.spec.ts` (4 tests).

## 3. Database integration tests (`npm run test:db`)

All 14 migrations applied cleanly (13 baseline + new 2026121900xx migrations). New checks passed:

1. Service description defaults empty and image_url nullable.
2. Service description and image_url persist.
3. Description > 500 characters rejected.
4. Customer archive/restore updates `active` and writes both audit actions.
5. Another salon cannot archive this salon's customer (0 rows, value unchanged).
6. Archive blocked on a closed business day.
7. `date_format` default `DD/MM/YYYY`; invalid value rejected; valid update persists.
8. `receipt_preferences` default `{}`; array rejected; object update persists.
9. Owner can upload under `<salon>/services/`.
10. Employee and another salon's owner are denied service image upload.
11. Receptionist can read own salon service image; other salon reads 0 rows.
12. Owner can delete own salon service file.

## 4. Browser tests (`npm run test:browser`)

- 16 baseline checks all still pass (login/session, employees, customers, services, POS entry, partial/remaining payment, receipt reversal, expense, closing, dashboard trend, notifications, appointments, dialog keyboard, logout).
- 4 new checks passed:
  - Configurable date format and receipt preferences persist after reload.
  - Receipt page renders invoice details with Print/Share actions.
  - Reports CSV export downloads `dadhicutting-report-<from>_<to>.csv`.
  - Customer archive hides the row; "Include archived customers" shows "(Archived)"; restore brings it back.
- Responsive pass: 18 screens × 7 viewports (320×568 → 1440×900), no overflow, no broken images, no covered controls.

## 5. Regression conclusion

No regressions detected in the existing 187-feature baseline across build, unit, database, and browser suites. All 8 new features have executed test evidence.
