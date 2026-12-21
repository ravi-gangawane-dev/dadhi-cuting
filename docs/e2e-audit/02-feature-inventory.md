# CHARUSADH — Feature Inventory

**Total Features Discovered:** 253  
**Modules in Scope:** 16 core MVP modules + 4 additional modules (Daily Closing, Platform Administration, Notifications, Workspace Navigation)  
**Previous Baseline:** 195 features (expanded to 253 in current audit)  
**Source:** `docs/e2e-audit/feature-status.json` (2026-12-20T08:41:53.545Z)

---

## Module 1: Authentication and Authorization

| ID | Feature | Priority | Status | Route |
|----|---------|----------|--------|-------|
| AUTH-001 | User registration | P1 | BLOCKED | /auth/login; /auth/signup |
| AUTH-002 | User login | P1 | BLOCKED | /auth/login |
| AUTH-003 | Session management | P1 | BLOCKED | /auth/login |
| AUTH-004 | Password change | P1 | BLOCKED | /dashboard |
| AUTH-005 | Protected routes | P1 | BLOCKED | All guarded routes |
| AUTH-006 | Session expiration | P1 | BLOCKED | All routes |
| AUTH-007 | Role-based permissions | P1 | PARTIALLY WORKING | /services/new, /employees/:id |
| AUTH-008 | Route-level authorization | P1 | PARTIALLY WORKING | /services/new, /employees/:id |
| AUTH-009 | Component-level authorization | P1 | PARTIALLY WORKING | /services/new, /employees/:id |

---

## Module 2: Salon Profile Management

| ID | Feature | Priority | Status | Route |
|----|---------|----------|--------|-------|
| SALON-001 | Salon profile creation | P1 | BLOCKED | /onboarding |
| SALON-002 | Salon profile editing | P1 | BLOCKED | /settings/salon |
| SALON-003 | Logo upload | P2 | BLOCKED | /settings/salon |
| SALON-004 | Business hours configuration | P2 | BLOCKED | /settings/salon |
| SALON-005 | Timezone configuration | P2 | BLOCKED | /settings/salon |

---

## Module 3: Dashboard

| ID | Feature | Priority | Status | Route | Defect |
|----|---------|----------|--------|-------|--------|
| DASH-001 | Today's revenue | P2 | PARTIALLY WORKING | /dashboard | BUG-DASH-002 (paise rounding) |
| DASH-002 | Weekly revenue | P2 | PARTIALLY WORKING | /dashboard | BUG-DASH-002 |
| DASH-003 | Monthly revenue | P2 | PARTIALLY WORKING | /dashboard | BUG-DASH-004 (range gap) |
| DASH-004 | Today's customer count | P2 | PARTIALLY WORKING | /dashboard | BUG-DASH-003 (miscount) |
| DASH-005 | Today's transactions | P2 | FAILED | /dashboard | BUG-DASH-003 (service-unit count) |
| DASH-006 | Total employees | P2 | PARTIALLY WORKING | /dashboard | — |
| DASH-007 | Total services | P2 | PARTIALLY WORKING | /dashboard | — |
| DASH-008 | Total customers | P2 | PARTIALLY WORKING | /dashboard | — |
| DASH-009 | Recent transactions | P2 | BLOCKED | /dashboard | Staging requirement |
| DASH-010 | Revenue charts | P2 | PARTIALLY WORKING | /dashboard | BUG-DASH-002 |
| DASH-011 | Date filters | P2 | PARTIALLY WORKING | /dashboard | KPI/chart ignore selected range |
| DASH-012 | Net income | P2 | PARTIALLY WORKING | /dashboard | BUG-DASH-002 |
| DASH-013 | Cash collection | P2 | PARTIALLY WORKING | /dashboard | BUG-DASH-002 |
| DASH-014 | UPI collection | P2 | PARTIALLY WORKING | /dashboard | BUG-DASH-002 |
| DASH-015 | Card collection | P2 | PARTIALLY WORKING | /dashboard | BUG-DASH-002 |
| DASH-016 | Employee count | P2 | PARTIALLY WORKING | /dashboard | — |
| DASH-017 | Employee performance summary | P2 | PARTIALLY WORKING | /dashboard | BUG-DASH-002 |
| DASH-018 | Quick action buttons | P2 | PARTIALLY WORKING | /dashboard | UI permission inconsistency |
| DASH-019 | Date range filtering | P2 | PARTIALLY WORKING | /dashboard | KPI/chart ignore range |

---

## Module 4: Employee Management

| ID | Feature | Priority | Status | Route |
|----|---------|----------|--------|-------|
| EMP-001 | Employee list | P1 | BLOCKED | /employees |
| EMP-002 | Employee creation | P1 | BLOCKED | /employees |
| EMP-003 | Employee editing | P1 | BLOCKED | /employees/:id |
| EMP-004 | Employee deactivation | P1 | BLOCKED | /employees/:id |
| EMP-005 | Employee profile view | P2 | BLOCKED | /employees/:id |

---

## Module 5: Customer Management

| ID | Feature | Priority | Status | Route | Defect |
|----|---------|----------|--------|-------|--------|
| CUST-001 | Customer list | P1 | BLOCKED | /customers | BUG-DEPLOY-001 (migration) |
| CUST-002 | Customer listing | P1 | FAILED | /customers | BUG-DEPLOY-001 |
| CUST-003 | Customer creation | P1 | BLOCKED | /customers | BUG-DEPLOY-001 |
| CUST-004 | Customer editing | P1 | BLOCKED | /customers/:id | BUG-DEPLOY-001 |
| CUST-005 | Customer archiving | P1 | FAILED | /customers | BUG-DEPLOY-001 |
| CUST-006 | Customer search | P1 | FAILED | /customers | BUG-DEPLOY-001 |
| CUST-007 | Pagination | P1 | FAILED | /customers | BUG-DEPLOY-001 |
| CUST-008 | Customer profile | P2 | BLOCKED | /customers/:id | — |
| CUST-009 | Customer service history | P2 | PARTIALLY WORKING | /customers/:id | Multi-service details incomplete |
| CUST-010 | Customer archiving/restore | P1 | BLOCKED | /customers/:id | BUG-DEPLOY-001 |

---

## Module 6: Service Category Management

| ID | Feature | Priority | Status | Route |
|----|---------|----------|--------|-------|
| CAT-001 | Category list | P1 | BLOCKED | /catalog/services |
| CAT-002 | Category creation | P1 | BLOCKED | /catalog/services |
| CAT-003 | Category editing | P1 | BLOCKED | /catalog/services |
| CAT-004 | Category deactivation | P1 | BLOCKED | /catalog/services |

---

## Module 7: Service Management

| ID | Feature | Priority | Status | Route | Defect |
|----|---------|----------|--------|-------|--------|
| SVC-001 | Service creation | P1 | FAILED | /catalog/services | BUG-DEPLOY-001 |
| SVC-002 | Service editing | P1 | BLOCKED | /catalog/services | BUG-DEPLOY-001 |
| SVC-003 | Service deletion | P1 | BLOCKED | /catalog/services | BUG-DEPLOY-001 |
| SVC-004 | Service listing | P1 | FAILED | /catalog/services | BUG-DEPLOY-001 |
| SVC-005 | Service description | P1 | FAILED | /catalog/services | BUG-DEPLOY-001 |
| SVC-006 | Service image | P1 | FAILED | /catalog/services | BUG-DEPLOY-001 |
| SVC-007 | Service pricing | P1 | BLOCKED | /catalog/services | BUG-DEPLOY-001 |
| SVC-008 | Service duration | P1 | BLOCKED | /catalog/services | BUG-DEPLOY-001 |
| SVC-009 | Service active/inactive | P1 | BLOCKED | /catalog/services | BUG-DEPLOY-001 |
| SVC-010 | Service search | P2 | BLOCKED | /catalog/services | BUG-DEPLOY-001 |

---

## Module 8: POS / Quick Service Entry

| ID | Feature | Priority | Status | Route | Defect |
|----|---------|----------|--------|-------|--------|
| POS-001 | Service entry | P1 | BLOCKED | /services/new | — |
| POS-002 | Stylist selection | P1 | BLOCKED | /services/new | — |
| POS-003 | Automatic price calculation | P1 | BLOCKED | /services/new | — |
| POS-004 | Quantity management | P1 | PARTIALLY WORKING | /services/new | BUG-POS-001 (no UI control) |
| POS-005 | Discount application | P1 | BLOCKED | /services/new | — |
| POS-006 | Payment method selection | P1 | BLOCKED | /services/new | — |

---

## Module 9: Billing and Invoice Management

| ID | Feature | Priority | Status | Route | Defect |
|----|---------|----------|--------|-------|--------|
| BILL-001 | Invoice creation | P1 | BLOCKED | /payments/collect | — |
| BILL-002 | Invoice details | P1 | PARTIALLY WORKING | /payments; /payments/collect; /receipts/:id | BUG-RECEIPT-001 |
| BILL-003 | Itemized billing | P1 | BLOCKED | /payments; /payments/collect | — |
| BILL-004 | Quantity calculation | P1 | PARTIALLY WORKING | /payments; /payments/collect | BUG-POS-001 |
| BILL-005 | Discount calculation | P1 | BLOCKED | /payments; /payments/collect | — |
| BILL-006 | Accurate final totals | P1 | PARTIALLY WORKING | /payments; /payments/collect; /receipts/:id | BUG-RECEIPT-001 |
| BILL-007 | Invoice search | P1 | PARTIALLY WORKING | /payments; /payments/collect | BUG-BILL-001 (no invoice ID search, no card filter) |
| BILL-008 | Invoice filtering | P1 | PARTIALLY WORKING | /payments; /payments/collect | BUG-BILL-001 |
| BILL-009 | Receipt generation | P1 | PARTIALLY WORKING | /payments; /payments/collect; /receipts/:id | BUG-RECEIPT-001 |
| BILL-010 | Receipt sharing | P2 | FAILED | /payments; /payments/collect; /receipts/:id | BUG-SHARE-001 (auth URL) |

---

## Module 10: Payment Management

| ID | Feature | Priority | Status | Route | Defect |
|----|---------|----------|--------|-------|--------|
| PAY-001 | Payment creation | P1 | BLOCKED | /payments; /payments/collect | — |
| PAY-002 | Payment history | P1 | PARTIALLY WORKING | /payments; /payments/collect | BUG-RECEIPT-001 |
| PAY-003 | Payment reference | P1 | BLOCKED | /payments; /payments/collect | — |
| PAY-004 | Payment amount validation | P1 | BLOCKED | /payments; /payments/collect | — |

---

## Module 11: Pending Payment Management

| ID | Feature | Priority | Status | Route | Defect |
|----|---------|----------|--------|-------|--------|
| DUE-001 | Pending payment list | P1 | BLOCKED | /payments | — |
| DUE-002 | Remaining balance calculation | P1 | PARTIALLY WORKING | /payments | BUG-RECEIPT-001 |
| DUE-003 | Pending payment collection | P1 | BLOCKED | /payments | — |
| DUE-004 | Search and filtering | P1 | PARTIALLY WORKING | /payments | BUG-NAV-001 (?filter=pending ignored) |
| DUE-005 | Accurate total outstanding | P1 | BLOCKED | /payments | — |

---

## Module 12: Appointment Management

| ID | Feature | Priority | Status | Route | Defect |
|----|---------|----------|--------|-------|--------|
| APT-001 | Appointment creation | P2 | BLOCKED | /appointments | — |
| APT-002 | Stylist assignment | P2 | BLOCKED | /appointments | — |
| APT-003 | Reschedule appointment | P2 | PARTIALLY WORKING | /appointments | BUG-APT-001 (duration changes to 30 min) |
| APT-004 | Complete appointment | P2 | BLOCKED | /appointments | — |
| APT-005 | Convert to transaction | P2 | BLOCKED | /appointments | — |

---

## Module 13: Reports and Analytics

| ID | Feature | Priority | Status | Route | Defect |
|----|---------|----------|--------|-------|--------|
| REP-001 | Daily revenue reports | P2 | BLOCKED | /reports | — |
| REP-002 | Weekly revenue reports | P2 | BLOCKED | /reports | — |
| REP-003 | Monthly revenue reports | P2 | BLOCKED | /reports | — |
| REP-004 | Expense reports | P2 | PARTIALLY WORKING | /reports | BUG-REPORT-001 (no detail) |
| REP-005 | Payment reports | P2 | PARTIALLY WORKING | /reports | BUG-REPORT-001 |
| REP-006 | Pending payment reports | P2 | BLOCKED | /reports | — |
| REP-007 | Customer reports | P2 | PARTIALLY WORKING | /reports | BUG-REPORT-001 (visit count only) |
| REP-008 | Payment method breakdown | P2 | PARTIALLY WORKING | /reports | BUG-REPORT-001 |
| REP-009 | Report export (CSV) | P2 | BLOCKED | /reports | — |

---

## Module 14: Expense Management

| ID | Feature | Priority | Status | Route | Defect |
|----|---------|----------|--------|-------|--------|
| EXP-001 | Expense creation | P2 | BLOCKED | /expenses; /expenses/new | — |
| EXP-002 | Expense list | P2 | BLOCKED | /expenses | — |
| EXP-003 | Expense editing | P2 | BLOCKED | /expenses | — |
| EXP-004 | Expense deletion | P2 | BLOCKED | /expenses | — |
| EXP-005 | Expense report | P2 | PARTIALLY WORKING | /expenses; /expenses/new | BUG-REPORT-001 |
| EXP-006 | Accurate expense totals | P2 | BLOCKED | /expenses; /expenses/new | — |

---

## Module 15: Application Settings

| ID | Feature | Priority | Status | Route | Defect |
|----|---------|----------|--------|-------|--------|
| SET-001 | Language selection | P2 | PARTIALLY WORKING | /settings; /settings/salon | BUG-LANGUAGE-001 (reload resets) |
| SET-002 | Currency configuration | P2 | NOT IMPLEMENTED | /settings; /settings/salon | BUG-CURRENCY-001 |
| SET-003 | Marathi language | P2 | PARTIALLY WORKING | /settings; /settings/salon | BUG-LANGUAGE-001 |
| SET-004 | Date format configuration | P2 | FAILED | /settings; /settings/salon | BUG-DEPLOY-001 |
| SET-005 | Receipt preferences | P2 | FAILED | /settings; /settings/salon | BUG-DEPLOY-001 |
| SET-006 | User preferences | P2 | PARTIALLY WORKING | /settings; /settings/salon | BUG-SETTINGS-001 (wrong route) |
| SET-007 | Settings persistence | P2 | PARTIALLY WORKING | /settings; /settings/salon | BUG-LANGUAGE-001 |
| SET-008 | Validation and permissions | P2 | BLOCKED | /settings; /settings/salon | Staging requirement |

---

## Module 16: Audit and Activity Logs

| ID | Feature | Priority | Status | Route |
|----|---------|----------|--------|-------|
| AUD-001 | Audit log view | P2 | BLOCKED | /platform-admin/audit |
| AUD-002 | Activity trail | P2 | BLOCKED | /platform-admin/audit |
| AUD-003 | Export audit logs | P2 | BLOCKED | /platform-admin/audit |

---

## Additional Module: Daily Closing (Additional)

| ID | Feature | Priority | Status | Route | Defect |
|----|---------|----------|--------|-------|--------|
| CLOSE-001 | Business date selection | P1 | PARTIALLY WORKING | /closing | BUG-CLOSE-001 (read-only) |
| CLOSE-002 | Opening cash entry | P1 | BLOCKED | /closing | — |
| CLOSE-003 | Cash collection tracking | P1 | BLOCKED | /closing | — |
| CLOSE-004 | Expense tracking | P1 | BLOCKED | /closing | — |
| CLOSE-005 | Expected vs counted cash | P1 | BLOCKED | /closing | — |
| CLOSE-006 | Day closing | P1 | BLOCKED | /closing | — |
| CLOSE-007 | Refund adjustments | P1 | PARTIALLY WORKING | /closing | BUG-CLOSE-001 |
| CLOSE-008 | Open-day reversal | P1 | BLOCKED | /closing | — |
| CLOSE-009 | Audit trail | P1 | BLOCKED | /closing | — |
| CLOSE-010 | Authorized adjustments | P1 | PARTIALLY WORKING | /closing | BUG-CLOSE-001 |

---

## Additional Module: Platform Administration

| ID | Feature | Priority | Status | Route |
|----|---------|----------|--------|-------|
| PLAT-001 | Platform dashboard | P2 | BLOCKED | /platform-admin |
| PLAT-002 | Salon management | P2 | BLOCKED | /platform-admin/salons |
| PLAT-003 | User management | P2 | BLOCKED | /platform-admin/users |
| PLAT-004 | Feature flags | P2 | BLOCKED | /platform-admin/features |
| PLAT-005 | Audit log | P2 | BLOCKED | /platform-admin/audit |
| PLAT-006 | Platform settings | P2 | BLOCKED | /platform-admin/settings |
| PLAT-007 | MFA setup | P2 | BLOCKED | /platform-admin/mfa |

---

## Additional Module: Notifications

| ID | Feature | Priority | Status | Route |
|----|---------|----------|--------|-------|
| NOTIF-001 | Notification list | P2 | BLOCKED | /notifications |
| NOTIF-002 | Mark as read | P2 | BLOCKED | /notifications |

---

## Additional Module: Workspace Navigation (Additional)

| ID | Feature | Priority | Status | Route | Defect |
|----|---------|----------|--------|-------|--------|
| NAV-001 | Sidebar navigation | P2 | BLOCKED | Authenticated shell | — |
| NAV-002 | Navigation history | P2 | BLOCKED | Authenticated shell | — |
| NAV-003 | Pending-payment shortcut and query state | P2 | PARTIALLY WORKING | Authenticated shell | BUG-NAV-001 (?filter=pending ignored) |

---

## Status Count Verification

| Status | Count |
|--------|-------|
| WORKING | 8 |
| PARTIALLY WORKING | 41 |
| FAILED | 12 |
| NOT IMPLEMENTED | 8 |
| BLOCKED | 181 |
| NOT TESTED | 3 |
| **Total** | **253** |

**Verification:** 8 + 41 + 12 + 8 + 181 + 3 = 253 ✓