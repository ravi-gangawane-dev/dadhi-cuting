# DadhiCuting — current working-tree audit

Audit finalized 2026-12-19T18:14:26.024Z (UTC; local zone Asia/Calcutta). Repository main, HEAD c3667384e4e251a8924704a824110851d05e4ec6, **dirty working tree** identified by [238-file SHA-256 manifest](evidence/resume-20261219/snapshot.json) and [final hash verification](evidence/resume-20261219/revision-validation.json). Evidence from the original clean revision and previous reports is historical; current conclusions use CURRENT-* logs and resume-20261219 evidence. Prior reports are preserved in [prior-reports](evidence/resume-20261219/prior-reports/). Do not combine their counts with this audit.

Audit only: no product logic/schema changes, hosted business writes, deployments, dependency installation, commits or pushes were performed during this audit. Existing user changes were preserved.

Live-harness limitation: the conservative POST allowlist also blocked a read-only storage signed-URL request. The resulting “Failed to fetch” message on the salon profile screenshot is a harness artifact, not a confirmed product defect. Logo rendering/storage remains unverified. Path-only page assertions do not prove error-free page functionality; failed HTTP responses are reported separately, and aborted requests are visible in CURRENT-LIVE.log rather than the HTTP response inventory.

Automated layout checks cover **126 screen/viewport combinations**, at 360×800, 390×844, 430×932, 768×1024, 1024×768, 1366×768 and 1920×1080. They check horizontal overflow, broken images and last-control clearance; all these geometry assertions passed. This is not a claim that all overlays, text sizes, translated states and touch interactions are usable. Extra fixture screens such as appointments are supporting checks, not additions to the 195-feature baseline.

[Geometry results](evidence/resume-20261219/responsive.json), [DOM observations](evidence/resume-20261219/screen-observations.json), [screenshots](evidence/resume-20261219/screenshots/). A targeted receipt screenshot was manually viewed: Paid INR 200 and Balance INR 0 coexist with CASH 50 and PENDING 150. The bottom bar also crosses the action area in this capture; this is a visual observation needing separate interaction/scroll verification, not an additional confirmed counted defect.

Dialog keyboard navigation/Escape passed in the fixture. Automated DOM observations cover labels/headings, unnamed controls and target dimensions. Counts are heuristic: a target below 24 px may meet spacing exceptions, so these are not automatic WCAG failures. Full contrast, screen-reader, 200% text resize, zoom, focus-return and Marathi coverage were not certified. Axe was not installed and no dependencies were added.

Edge runs support the audited workflows; Chrome only signed-out login smoke. Firefox and WebKit could not launch because browser binaries are missing. No Safari/physical-device compatibility claim. [Browser evidence](evidence/resume-20261219/browsers.json).

Functional UX gaps: non-persistent Marathi, misplaced language shortcut, missing quantities/new customer flow, employee pagination and expense search, incomplete invoice filters/search, and inaccessible shared receipt. See linked BUG records.
