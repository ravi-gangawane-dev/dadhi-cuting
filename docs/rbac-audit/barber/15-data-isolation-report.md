# Cross-employee and cross-salon isolation

Audit date: 2026-12-21, Asia/Calcutta. Baseline: e3c2b15.

**Evidence boundary:** PASS/FAIL/PARTIAL refer only to the cited repository-source, disposable PGlite or intercepted-browser scope. Actual Supabase Auth, HTTP API authorization, deployed RLS and Edge functions remain BLOCKED. No production accounts, schemas or data were changed. No tests bypassed real authentication; SQL identities and Auth responses were synthetic fixtures.

| ID | Module | Permission / feature | Expected | Status | Actual / limitation | Evidence | Defect IDs |
|---|---|---|---|---|---|---|---|
| ISO01 | Data Isolation | Cross-employee financial isolation | Denied outside authorized scope | PARTIAL | Default isolation passes, scoped grant tests fail | [DB02](evidence/sanitized-logs/database-results.json), [DB30](evidence/sanitized-logs/database-results.json), [DB31](evidence/sanitized-logs/database-results.json), [DB33](evidence/sanitized-logs/database-results.json), [DB34](evidence/sanitized-logs/database-results.json) | BAR-03, BAR-04, BAR-06 |
| ISO02 | Data Isolation | Cross-salon record/report/receipt reads | Denied outside authorized scope | PASS | Salon B records/report absent even with all grants; foreign receipt not rendered | [DB42](evidence/sanitized-logs/database-results.json), [UI-granted-foreign-receipt](evidence/sanitized-logs/browser-results.json) |  |
| ISO03 | Data Isolation | Cross-salon writes and tenant reassignment | Denied outside authorized scope | PASS | Foreign salon/employee create and foreign appointment/customer/profile updates rejected or zero rows; privileged state unchanged | [DB43](evidence/sanitized-logs/database-results.json), [DB49](evidence/sanitized-logs/database-results.json) |  |
| ISO04 | Data Isolation | Owner-only membership and provisioning operations | Denied outside authorized scope | PASS | Employee cannot set own role/capabilities, suspend others or provision salon | [DB13](evidence/sanitized-logs/database-results.json), [DB14](evidence/sanitized-logs/database-results.json), [DB51](evidence/sanitized-logs/database-results.json) |  |
| ISO05 | Data Isolation | Default private data and anonymous access | Denied outside authorized scope | PASS | Financial/audit tables hidden; anon SELECT rejected | [DB28](evidence/sanitized-logs/database-results.json), [CAP06](evidence/sanitized-logs/capability-results.json) |  |
| ISO06 | Data Isolation | Storage metadata isolation and unauthorized uploads | Denied outside authorized scope | PASS | Foreign object hidden and employee upload rejected offline | [CAP07](evidence/sanitized-logs/capability-results.json) |  |

| Data surface | Same employee | Other employee, same salon | Other salon | Evidence |
|---|---|---|---|---|
| Dashboard/reports | Own totals by default | Exposed with record_services | Zero foreign report totals | DB04/34/42 |
| Employees/profile | Own mapping only | No other profile displayed | Hidden | DB01/42; UI-desktop-other-profile |
| Customers | None by default (under-permissive) | All same-salon rows/notes with grant | Hidden | DB09/35/42 |
| Transactions/items | Own by default | Read and attribution possible with grant | Foreign creation/read rejected | DB02/30/31/42/43 |
| Invoices/receipts | Own renders with wrong paid totals | Granted colleague invoice renders | Foreign invoice absent | UI-desktop-paid-receipt; UI-granted-other-receipt; UI-granted-foreign-receipt |
| Payments | Own hidden by default | Grant permits other invoice collection and reads | Rows hidden; cross-salon HTTP write not exercised | DB10/33/42 |
| Appointments | Assigned by default | Grant enables colleagues read/edit | Reads/updates blocked | DB03/36/37/42/49 |
| Exports | UI report/customer export routes denied | Grant exposes equivalent underlying data | Foreign report data absent; export download untested | DB34/35/42 |

No cross-salon defect was reproduced. This is a bounded negative result, not a guarantee about production or every endpoint. All identities and customers are synthetic.
