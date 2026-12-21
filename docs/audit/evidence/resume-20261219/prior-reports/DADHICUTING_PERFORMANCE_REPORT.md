# DadhiCuting — Performance Report

**Audit ID:** DC-AUDIT-20261218-REAUDIT · **Date:** 2026-12-18

## 1. Build measurements (production build)

From `docs/audit/evidence/AUDIT-BUILD.log`:
- main JS: 183.04 kB raw / 45.93 kB transfer
- styles CSS: 40.71 kB raw / 7.52 kB transfer
- Initial total: 600.88 kB raw / 147.45 kB transfer
- Feature chunks are lazy-loaded per route.

## 2. Runtime & data

- Browser fixture harness completes all checks in seconds; no timing benchmark captured.
- Customers list uses bounded pagination (25/page; 500-row loader pages); employee and expense lists filter in memory.
- Server aggregates use `report_summary` RPC.
- Service images/logo use signed URLs; no image optimization pipeline verified.

## 3. Core Web Vitals

NOT MEASURED. No Lighthouse or Playwright performance trace was executed; LCP, INP and CLS are unknown. No claim of meeting the 2.5s / 200ms / 0.1 targets can be made.

## 4. Recommendations

- Measure LCP/INP/CLS on the production build with a defined network profile.
- Benchmark report_summary and customersPage with large synthetic datasets (>10k rows).
- Consider server-side pagination for employees/expenses.
- Add image compression for service images.
