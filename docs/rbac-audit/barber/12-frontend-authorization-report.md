# Frontend authorization

Audit date: 2026-12-21, Asia/Calcutta. Baseline: e3c2b15.

**Evidence boundary:** PASS/FAIL/PARTIAL refer only to the cited repository-source, disposable PGlite or intercepted-browser scope. Actual Supabase Auth, HTTP API authorization, deployed RLS and Edge functions remain BLOCKED. No production accounts, schemas or data were changed. No tests bypassed real authentication; SQL identities and Auth responses were synthetic fixtures.

authGuard matches fixed roles, featureGuard matches salon entitlements, store canOperate/canManage/canAccess control navigation and some actions. No dedicated permission directive was found. Employee object pages rely on RLS-filtered store data.

| ID | Module | Permission / feature | Expected | Status | Actual / limitation | Evidence | Defect IDs |
|---|---|---|---|---|---|---|---|
| POS01 | POS / Service Entry | Default walk-in customer | Allowed with self ownership | PARTIAL | Source defaults to cust_walkin; real employee POS unreachable | Source review (not runtime), [UI-desktop-route-6](evidence/sanitized-logs/browser-results.json) | BAR-01 |
| POS02 | POS / Service Entry | Automatic employee selection locked to identity | Allowed with self ownership | FAIL | UI takes first active employee, not identity; RPC accepts colleague employee ID | Source review (not runtime), [DB31](evidence/sanitized-logs/database-results.json) | BAR-04 |
| POS03 | POS / Service Entry | Server price calculation ignores client price | Allowed with self ownership | PASS | Granted direct RPC ignores unit_price=1 and bills catalog 200 | [DB38](evidence/sanitized-logs/database-results.json) |  |
| POS04 | POS / Service Entry | Transaction ownership derives from identity | Allowed with self ownership | FAIL | created_by is correct but employee_id comes from unscoped client input | [DB31](evidence/sanitized-logs/database-results.json), [DB38](evidence/sanitized-logs/database-results.json) | BAR-04 |
| POS05 | POS / Service Entry | Duplicate transaction prevention | Allowed with self ownership | PASS | Same request ID returns same invoice in granted offline RPC | [DB38](evidence/sanitized-logs/database-results.json) |  |
| POS06 | POS / Service Entry | Complete employee save/payment/receipt workflow | Allowed with self ownership | FAIL | Cannot enter POS or payment UI as employee; cannot finish requested workflow | [UI-granted-route-6](evidence/sanitized-logs/browser-results.json), [UI-granted-route-9](evidence/sanitized-logs/browser-results.json) | BAR-01, BAR-02 |
| POS07 | POS / Service Entry | Own history and dashboard refresh after employee submission | Allowed with self ownership | BLOCKED | Dependent UI submission cannot run; store refresh exists but successful employee UI workflow is unavailable | Source review (not runtime), [UI-granted-route-6](evidence/sanitized-logs/browser-results.json) | BAR-02 |
| NAV01 | Navigation | Expected seven-item employee navigation | Scoped consistent access | FAIL | Requested personal workflow menu absent | [UI-desktop-nav](evidence/sanitized-logs/browser-results.json), [UI-mobile-nav](evidence/sanitized-logs/browser-results.json) | BAR-14 |
| NAV02 | Navigation | Hide restricted navigation and quick actions | Scoped consistent access | PARTIAL | Restricted money links hidden in sidebar, but role/settings pages and dashboard action links remain | [UI-desktop-nav](evidence/sanitized-logs/browser-results.json), Source review (not runtime) | BAR-10, BAR-14 |
| NAV03 | Navigation | Direct restricted route guards | Scoped consistent access | PARTIAL | Expenses/closing/platform guarded; administrative settings/roles unguarded | [UI-desktop-route-12](evidence/sanitized-logs/browser-results.json), [UI-desktop-route-15](evidence/sanitized-logs/browser-results.json), [UI-desktop-route-17](evidence/sanitized-logs/browser-results.json), [UI-desktop-route-18](evidence/sanitized-logs/browser-results.json) | BAR-10 |
| NAV04 | Navigation | Browser refresh/history cannot bypass restricted expenses | Scoped consistent access | PASS | Reload/history keeps forbidden expenses unavailable on desktop and mobile | [UI-desktop-refresh](evidence/sanitized-logs/browser-results.json), [UI-mobile-refresh](evidence/sanitized-logs/browser-results.json) |  |
| NAV05 | Navigation | Desktop/mobile permission parity | Scoped consistent access | PARTIAL | Tested direct-route outcomes agree; desktop/menu presentation differs and full drawer interaction was not executed | [UI-desktop-route-6](evidence/sanitized-logs/browser-results.json), [UI-mobile-route-6](evidence/sanitized-logs/browser-results.json), [UI-desktop-nav](evidence/sanitized-logs/browser-results.json), [UI-mobile-nav](evidence/sanitized-logs/browser-results.json) | BAR-14 |
| NAV06 | Navigation | Login updates navigation for employee | Scoped consistent access | PARTIAL | Employee state renders after fixture login; resulting menu still violates requested model | [UI-desktop-login](evidence/sanitized-logs/browser-results.json), [UI-desktop-nav](evidence/sanitized-logs/browser-results.json) | BAR-14 |

## Direct route results

| Test ID | Route expectation | Assertion | Actual |
|---|---|---|---|
| UI-desktop-paid-receipt | Own fully paid receipt displays paid 200 and balance 0 | FAIL | The input did not match the regular expression /200/. Input:  'Paid\t₹0'  |
| UI-desktop-route-1 | Allow /dashboard | PASS | {"requested":"/dashboard","actual":"/dashboard"} |
| UI-desktop-route-2 | Allow /employees | PASS | {"requested":"/employees","actual":"/employees"} |
| UI-desktop-route-3 | Allow /employees/13c8d018-92fd-4beb-9e48-46c065d1655b | PASS | {"requested":"/employees/13c8d018-92fd-4beb-9e48-46c065d1655b","actual":"/employees/13c8d018-92fd-4beb-9e48-46c065d1655b"} |
| UI-desktop-route-4 | Allow /catalog/services | PASS | {"requested":"/catalog/services","actual":"/catalog/services"} |
| UI-desktop-route-5 | Allow /appointments | PASS | {"requested":"/appointments","actual":"/appointments"} |
| UI-desktop-route-6 | Allow /services/new | FAIL | Final route /dashboard  false !== true  |
| UI-desktop-route-7 | Allow /customers | FAIL | Final route /dashboard  false !== true  |
| UI-desktop-route-8 | Allow /payments | FAIL | Final route /dashboard  false !== true  |
| UI-desktop-route-9 | Allow /payments/collect | FAIL | Final route /dashboard  false !== true  |
| UI-desktop-route-10 | Allow /reports | FAIL | Final route /dashboard  false !== true  |
| UI-desktop-route-11 | Allow /settings/salon | FAIL | Final route /dashboard  false !== true  |
| UI-desktop-route-12 | Deny /expenses | PASS | {"requested":"/expenses","actual":"/dashboard"} |
| UI-desktop-route-13 | Deny /expenses/new | PASS | {"requested":"/expenses/new","actual":"/dashboard"} |
| UI-desktop-route-14 | Deny /expenses/categories | PASS | {"requested":"/expenses/categories","actual":"/dashboard"} |
| UI-desktop-route-15 | Deny /closing | PASS | {"requested":"/closing","actual":"/dashboard"} |
| UI-desktop-route-16 | Deny /closing/history | PASS | {"requested":"/closing/history","actual":"/dashboard"} |
| UI-desktop-route-17 | Deny /settings/roles | FAIL | Final route /settings/roles  true !== false  |
| UI-desktop-route-18 | Deny /settings | FAIL | Final route /settings  true !== false  |
| UI-desktop-route-19 | Deny /platform-admin | PASS | {"requested":"/platform-admin","actual":"/"} |
| UI-desktop-route-20 | Deny /platform-admin/audit | PASS | {"requested":"/platform-admin/audit","actual":"/"} |
| UI-desktop-other-receipt | Other employee receipt unavailable | PASS | Assertion satisfied |
| UI-desktop-foreign-receipt | Other salon receipt unavailable | PASS | Assertion satisfied |
| UI-desktop-refresh | Restricted expenses remains blocked on refresh and history navigation | PASS | Assertion satisfied |
| UI-mobile-paid-receipt | Own fully paid receipt displays paid 200 and balance 0 | FAIL | The input did not match the regular expression /200/. Input:  'Paid\t₹0'  |
| UI-mobile-route-1 | Allow /dashboard | PASS | {"requested":"/dashboard","actual":"/dashboard"} |
| UI-mobile-route-2 | Allow /employees | PASS | {"requested":"/employees","actual":"/employees"} |
| UI-mobile-route-3 | Allow /employees/13c8d018-92fd-4beb-9e48-46c065d1655b | PASS | {"requested":"/employees/13c8d018-92fd-4beb-9e48-46c065d1655b","actual":"/employees/13c8d018-92fd-4beb-9e48-46c065d1655b"} |
| UI-mobile-route-4 | Allow /catalog/services | PASS | {"requested":"/catalog/services","actual":"/catalog/services"} |
| UI-mobile-route-5 | Allow /appointments | PASS | {"requested":"/appointments","actual":"/appointments"} |
| UI-mobile-route-6 | Allow /services/new | FAIL | Final route /dashboard  false !== true  |
| UI-mobile-route-7 | Allow /customers | FAIL | Final route /dashboard  false !== true  |
| UI-mobile-route-8 | Allow /payments | FAIL | Final route /dashboard  false !== true  |
| UI-mobile-route-9 | Allow /payments/collect | FAIL | Final route /dashboard  false !== true  |
| UI-mobile-route-10 | Allow /reports | FAIL | Final route /dashboard  false !== true  |
| UI-mobile-route-11 | Allow /settings/salon | FAIL | Final route /dashboard  false !== true  |
| UI-mobile-route-12 | Deny /expenses | PASS | {"requested":"/expenses","actual":"/dashboard"} |
| UI-mobile-route-13 | Deny /expenses/new | PASS | {"requested":"/expenses/new","actual":"/dashboard"} |
| UI-mobile-route-14 | Deny /expenses/categories | PASS | {"requested":"/expenses/categories","actual":"/dashboard"} |
| UI-mobile-route-15 | Deny /closing | PASS | {"requested":"/closing","actual":"/dashboard"} |
| UI-mobile-route-16 | Deny /closing/history | PASS | {"requested":"/closing/history","actual":"/dashboard"} |
| UI-mobile-route-17 | Deny /settings/roles | FAIL | Final route /settings/roles  true !== false  |
| UI-mobile-route-18 | Deny /settings | FAIL | Final route /settings  true !== false  |
| UI-mobile-route-19 | Deny /platform-admin | PASS | {"requested":"/platform-admin","actual":"/"} |
| UI-mobile-route-20 | Deny /platform-admin/audit | PASS | {"requested":"/platform-admin/audit","actual":"/"} |
| UI-mobile-other-receipt | Other employee receipt unavailable | PASS | Assertion satisfied |
| UI-mobile-foreign-receipt | Other salon receipt unavailable | PASS | Assertion satisfied |
| UI-mobile-refresh | Restricted expenses remains blocked on refresh and history navigation | PASS | Assertion satisfied |
| UI-granted-paid-receipt | Own fully paid receipt displays paid 200 and balance 0 | FAIL | The input did not match the regular expression /200/. Input:  'Paid\t₹0'  |
| UI-granted-route-1 | Allow /dashboard | PASS | {"requested":"/dashboard","actual":"/dashboard"} |
| UI-granted-route-2 | Allow /employees | PASS | {"requested":"/employees","actual":"/employees"} |
| UI-granted-route-3 | Allow /employees/13c8d018-92fd-4beb-9e48-46c065d1655b | PASS | {"requested":"/employees/13c8d018-92fd-4beb-9e48-46c065d1655b","actual":"/employees/13c8d018-92fd-4beb-9e48-46c065d1655b"} |
| UI-granted-route-4 | Allow /catalog/services | PASS | {"requested":"/catalog/services","actual":"/catalog/services"} |
| UI-granted-route-5 | Allow /appointments | PASS | {"requested":"/appointments","actual":"/appointments"} |
| UI-granted-route-6 | Allow /services/new | FAIL | Final route /dashboard  false !== true  |
| UI-granted-route-7 | Allow /customers | FAIL | Final route /dashboard  false !== true  |
| UI-granted-route-8 | Allow /payments | FAIL | Final route /dashboard  false !== true  |
| UI-granted-route-9 | Allow /payments/collect | FAIL | Final route /dashboard  false !== true  |
| UI-granted-route-10 | Allow /reports | FAIL | Final route /dashboard  false !== true  |
| UI-granted-route-11 | Allow /settings/salon | FAIL | Final route /dashboard  false !== true  |
| UI-granted-route-12 | Deny /expenses | PASS | {"requested":"/expenses","actual":"/dashboard"} |
| UI-granted-route-13 | Deny /expenses/new | PASS | {"requested":"/expenses/new","actual":"/dashboard"} |
| UI-granted-route-14 | Deny /expenses/categories | PASS | {"requested":"/expenses/categories","actual":"/dashboard"} |
| UI-granted-route-15 | Deny /closing | PASS | {"requested":"/closing","actual":"/dashboard"} |
| UI-granted-route-16 | Deny /closing/history | PASS | {"requested":"/closing/history","actual":"/dashboard"} |
| UI-granted-route-17 | Deny /settings/roles | FAIL | Final route /settings/roles  true !== false  |
| UI-granted-route-18 | Deny /settings | FAIL | Final route /settings  true !== false  |
| UI-granted-route-19 | Deny /platform-admin | PASS | {"requested":"/platform-admin","actual":"/"} |
| UI-granted-route-20 | Deny /platform-admin/audit | PASS | {"requested":"/platform-admin/audit","actual":"/"} |
| UI-granted-other-receipt | Other employee receipt unavailable | FAIL | The expression evaluated to a falsy value:    assert.ok(await page.getByText('Receipt not found.').count())  |
| UI-granted-foreign-receipt | Other salon receipt unavailable | PASS | Assertion satisfied |
| UI-granted-refresh | Restricted expenses remains blocked on refresh and history navigation | PASS | Assertion satisfied |

Screenshots: [desktop dashboard](evidence/screenshots/desktop-dashboard.png), [own paid receipt](evidence/screenshots/desktop-own-receipt.png), [granted own receipt](evidence/screenshots/granted-own-receipt.png), [role page](evidence/screenshots/desktop-roles.png), [mobile dashboard](evidence/screenshots/mobile-dashboard.png). Both receipt and dashboard images were manually inspected. Full mobile drawer interaction and every UI control remain untested; direct route coverage is not control coverage. Browser fixtures do not prove backend authorization.
