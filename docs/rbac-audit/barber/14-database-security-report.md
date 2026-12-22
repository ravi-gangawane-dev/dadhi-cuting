# Database security

Audit date: 2026-12-21, Asia/Calcutta. Baseline: e3c2b15.

**Evidence boundary:** PASS/FAIL/PARTIAL refer only to the cited repository-source, disposable PGlite or intercepted-browser scope. Actual Supabase Auth, HTTP API authorization, deployed RLS and Edge functions remain BLOCKED. No production accounts, schemas or data were changed. No tests bypassed real authentication; SQL identities and Auth responses were synthetic fixtures.

All repository migrations were applied unchanged to disposable PGlite with synthetic auth.uid(), auth.users and storage tables copied from the existing test harness. Six identities: Salon A owner, manager, Barber A, Barber B; Salon B owner and Barber C. Fixture seeding uses the isolated database administrator only; tested actions use authenticated role and current synthetic user claim. This is not proof of deployed grants, Supabase authentication or storage service behavior.

| Test | Expectation | Outcome | Sanitized actual |
|---|---|---|---|
| DB01 | Default employee reads only own employee record | PASS | Assertion satisfied |
| DB02 | Default employee reads only own transactions and invoice items | PASS | Assertion satisfied |
| DB03 | Default employee reads assigned appointments only | PASS | Assertion satisfied |
| DB04 | Own performance RPC excludes other employees and expenses | PASS | {"chart":[{"label":"2026-12-21","value":200}],"visits":1,"methods":{},"revenue":200,"expenses":0,"services":1,"employees":[{"visits":1,"revenue":200,"employee_id":"13c8d018-92fd-4beb-9e48-46c065d1655b"}],"outstanding":200,"topServices":[{"name":"Synthetic barberA","count":1,"revenue":200}]} |
| DB05 | Employee reads own salon business details | PASS | Assertion satisfied |
| DB06 | Employee reads active catalog and categories | PASS | Assertion satisfied |
| DB07 | Employee can create own transaction by default | FAIL | Not authorized |
| DB08 | Employee can create customer by default | FAIL | new row violates row-level security policy for table "customers" |
| DB09 | Employee can select existing customer by default | FAIL | No customers visible |
| DB10 | Employee can read own recorded payments | FAIL | Expected values to be strictly equal:  0 !== 1  |
| DB11 | Employee can record own transaction payment by default | FAIL | Not authorized |
| DB12 | Paid personal invoice has zero outstanding in performance response | FAIL | Expected values to be strictly equal:  200 !== 0  |
| DB13 | Cannot change own role | PASS | Assertion satisfied |
| DB14 | Cannot grant own capabilities | PASS | Assertion satisfied |
| DB15 | Cannot edit master service price | PASS | Assertion satisfied |
| DB16 | Cannot create service | PASS | Assertion satisfied |
| DB17 | Cannot delete service | PASS | Assertion satisfied |
| DB18 | Cannot delete customers | PASS | Assertion satisfied |
| DB19 | Cannot edit transaction amount | PASS | Assertion satisfied |
| DB20 | Cannot delete transaction | PASS | Assertion satisfied |
| DB21 | Cannot cancel transaction | PASS | Assertion satisfied |
| DB22 | Cannot refund or reverse payment | PASS | Assertion satisfied |
| DB23 | Cannot manage employee | PASS | Assertion satisfied |
| DB24 | Cannot manage salon settings | PASS | Assertion satisfied |
| DB25 | Cannot write expense | PASS | Assertion satisfied |
| DB26 | Cannot edit assigned appointment by default | PASS | Assertion satisfied |
| DB27 | Cannot move transaction ownership | PASS | Assertion satisfied |
| DB28 | Restricted financial and audit records hidden by default | PASS | Assertion satisfied |
| DB29 | Own permitted personal information can be updated | PASS | Assertion satisfied |
| DB30 | Granted record_services still excludes other employee transactions | FAIL | Expected values to be strictly equal:  2 !== 1  |
| DB31 | Granted record_services cannot attribute entry to another employee | FAIL | Unauthorized statement returned changed/visible rows |
| DB32 | Granted record_services cannot apply unauthorized discount | FAIL | Unauthorized statement returned changed/visible rows |
| DB33 | Granted record_services cannot collect another employee invoice | FAIL | Unauthorized statement returned changed/visible rows |
| DB34 | Granted record_services report remains personal | FAIL | Expected values to be strictly equal:  400 !== 200  |
| DB35 | Granted record_services does not expose unrestricted customer notes | FAIL | Expected values to be strictly equal:  2 !== 0  |
| DB36 | Granted appointment management remains assigned-only | FAIL | Expected values to be strictly equal:  2 !== 1  |
| DB37 | Granted appointment management cannot edit another employee appointment | FAIL | Unauthorized statement returned changed/visible rows |
| DB38 | Granted own creation is server-priced and retry-idempotent | PASS | Assertion satisfied |
| DB39 | All five capabilities persist, revoke immediately and emit audit records | PASS | Assertion satisfied |
| DB40 | Owner can read saved capability settings | FAIL | permission denied for table salon_permissions |
| DB41 | Employee can read own capability settings | FAIL | permission denied for table salon_permissions |
| DB42 | Cross-salon reads stay isolated even with all capabilities | PASS | Assertion satisfied |
| DB43 | Cross-salon transaction and mixed-tenant ownership rejected | PASS | Assertion satisfied |
| DB44 | Suspended membership loses data access and capabilities | PASS | Assertion satisfied |
| DB45 | Archived employee cannot create using record_services grant | FAIL | Unauthorized statement returned changed/visible rows |
| DB46 | Inactive service excluded from employee catalog response | FAIL | Expected values to be strictly equal:  1 !== 0  |
| DB47 | Own commission field visible by default (observational baseline) | PASS | Assertion satisfied |
| DB48 | All public application tables have RLS enabled | PASS | Assertion satisfied |
| DB49 | Cross-salon appointment, profile and customer updates do not persist | PASS | Assertion satisfied |
| DB50 | Revocation removes each added read/write domain | PASS | Assertion satisfied |
| DB51 | Employee cannot provision a salon or suspend another member | PASS | Assertion satisfied |
| CAP01 | manage_customers enables then revokes write access | PASS | Assertion satisfied |
| CAP02 | manage_services enables then revokes write access | PASS | Assertion satisfied |
| CAP03 | manage_appointments enables then revokes write access | PASS | Assertion satisfied |
| CAP04 | manage_expenses enables then revokes expense updates | PASS | Assertion satisfied |
| CAP05 | Member role changes are enforced on subsequent database queries | PASS | Assertion satisfied |
| CAP06 | Anonymous role cannot read business records | PASS | Assertion satisfied |
| CAP07 | Employee cannot upload or read cross-salon storage metadata | PASS | Assertion satisfied |

Denied operation tests distinguish SQL exceptions from RLS zero-row outcomes and compare privileged before/after snapshots. Accepted unauthorized mutations intentionally fail assertions and are rolled back. All public application tables have RLS enabled (DB48); RLS presence alone is not adequate scope control. Capability read policies are ineffective without table SELECT privilege (DB40/41).
