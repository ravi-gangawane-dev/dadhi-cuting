# DadhiCuting — current working-tree audit

Audit finalized 2026-12-19T18:14:26.024Z (UTC; local zone Asia/Calcutta). Repository main, HEAD c3667384e4e251a8924704a824110851d05e4ec6, **dirty working tree** identified by [238-file SHA-256 manifest](evidence/resume-20261219/snapshot.json) and [final hash verification](evidence/resume-20261219/revision-validation.json). Evidence from the original clean revision and previous reports is historical; current conclusions use CURRENT-* logs and resume-20261219 evidence. Prior reports are preserved in [prior-reports](evidence/resume-20261219/prior-reports/). Do not combine their counts with this audit.

Audit only: no product logic/schema changes, hosted business writes, deployments, dependency installation, commits or pushes were performed during this audit. Existing user changes were preserved.

Live-harness limitation: the conservative POST allowlist also blocked a read-only storage signed-URL request. The resulting “Failed to fetch” message on the salon profile screenshot is a harness artifact, not a confirmed product defect. Logo rendering/storage remains unverified. Path-only page assertions do not prove error-free page functionality; failed HTTP responses are reported separately, and aborted requests are visible in CURRENT-LIVE.log rather than the HTTP response inventory.

Local production bundle; Windows desktop; Edge headless mobile viewport; real WAN Supabase; no throttling; single run per page. Dataset: {"employees":0,"customers":0,"services":1,"service_entries":0,"payments":0,"expenses":0}. No traffic shaping or representative production volume. All measurements are single-run laboratory observations, not field Core Web Vitals.

| Page | Load-to-idle ms | LCP ms | CLS | Resources | Heap bytes |
| --- | --- | --- | --- | --- | --- |
| dashboard | 3249 | 2716 | 0.0106 | 32 | 13613854 |
| settings/salon | 3671 | 3008 | 0.0444 | 35 | 16101441 |
| employees | 3646 | 3120 | 0.0052 | 32 | 19293258 |
| customers | 2702 | 2208 | 0.3342 | 34 | 24025844 |
| catalog/services | 2876 | 2368 | 0.0052 | 33 | 25141045 |
| services/new | 2408 | 1888 | 0.0052 | 32 | 29646650 |
| payments | 2355 | 1840 | 0.0052 | 32 | 14740205 |
| expenses | 2000 | 1476 | 0.0052 | 32 | 19226319 |
| closing | 2017 | 1496 | 0.0052 | 31 | 23669349 |
| reports | 2217 | 1520 | 0.0340 | 35 | 28168455 |
| settings | 2301 | 1824 | 0.0052 | 32 | 32961069 |

Reference targets: LCP ≤2500 ms; CLS ≤0.1; INP ≤200 ms. Three measured routes exceed LCP and customer CLS exceeds 0.1. INP was **not measured**. Resource timings and heap snapshots are not a leak test or database query latency benchmark. The failed customer request affects this page measurement.

Production initial bundle: **600.88 kB raw / 147.45 kB estimated transfer**, with lazy feature chunks. [Build log](evidence/CURRENT-BUILD.log). Store refresh fetches paged full histories and multiple related tables; customer search uses server paging, employee UI does not. Representative load, repeated-query plans, image optimization across realistic assets, stress/multi-connection tests and sustained memory profiles remain blocked. No p95 or field percentile is invented.
