# CHARUSADH — Blocked Features

**Total Blocked Features:** 181  
**Definition:** Feature cannot be tested because of an environmental or dependency blocker. Do not classify blocked features as working.

---

## Primary Blocker

The overwhelming majority of blocked features share a single blocker:

> **Full acceptance needs an isolated hosted staging project, synthetic role accounts and write/reload checks. Current business-data access is read-only.**

This blocker prevents testing of write operations, persistence, reload behavior, and authorization for features across all modules. The application cannot be fully verified without provisioning a dedicated staging Supabase project and synthetic test accounts.

---

## Blocked Features by Module

| Module | Blocked Count | Primary Blocker |
|--------|--------------|-----------------|
| Authentication and Authorization | 6 | Staging account requirement |
| Salon Profile Management | 5 | Staging account requirement |
| Dashboard | 6 | Staging / read-only data access |
| Employee Management | 5 | Staging account requirement |
| Customer Management | 5 | Staging / migration-dependent |
| Service Category Management | 4 | Staging account requirement |
| Service Management | 4 | Staging / migration-dependent |
| POS / Quick Service Entry | 5 | Staging account requirement |
| Billing and Invoice Management | 4 | Staging account requirement |
| Payment Management | 3 | Staging account requirement |
| Pending Payment Management | 3 | Staging account requirement |
| Appointment Management | 4 | Staging account requirement |
| Reports and Analytics | 5 | Staging account requirement |
| Expense Management | 5 | Staging account requirement |
| Application Settings | 2 | Staging account requirement |
| Audit and Activity Logs | 3 | Staging account requirement |
| Daily Closing (Additional) | 7 | Staging account requirement |
| Platform Administration | 7 | Staging account requirement |
| Notifications | 2 | Staging account requirement |
| Workspace Navigation (Additional) | 2 | Staging account requirement |
| **Total** | **181** | |

---

## Steps Required to Unblock Testing

1. **Provision a dedicated staging Supabase project** (separate from production `qtsvejbzvdizavoevnoi`)
2. **Apply all 8 pending migrations** to staging (in numeric order 0001–0008)
3. **Create synthetic role accounts** for owner, manager, receptionist, employee, accountant
4. **Configure RLS policies** and table grants on staging
5. **Execute write/reload checks** for all 181 blocked features
6. **Clean up only audit-created records** after testing
7. **Repeat on production** only after staging validation and authorized release

---

## Notable Blocked Features (Sample)

The following blocked features are representative of the 181 total. Each requires the staging environment to unblock:

| ID | Module | Feature | Route | Blocker Detail |
|----|--------|---------|-------|----------------|
| AUTH-001 | Authentication | User registration | /auth/login | Staging account, email/OTP delivery unavailable |
| AUTH-002 | Authentication | User login | /auth/login | Staging account, session expiry control unavailable |
| SALON-001 | Salon Profile | Salon profile creation | /onboarding | Write access blocked on read-only hosted data |
| EMP-001 | Employee Mgmt | Employee list | /employees | Read-only business data |
| CUST-001 | Customer Mgmt | Customer list | /customers | Missing `customers.active` column on hosted |
| SVC-002 | Service Mgmt | Service editing | /catalog/services | Missing `services.description`/`image_url` |
| POS-001 | POS | Service entry | /services/new | Write access blocked |
| BILL-001 | Billing | Invoice creation | /payments/collect | Write access blocked |
| PAY-001 | Payments | Payment creation | /payments/collect | Write access blocked |
| DUE-001 | Pending Payments | Pending payment list | /payments | Write access blocked |
| APT-001 | Appointments | Appointment creation | /appointments | Write access blocked |
| REP-001 | Reports | Daily revenue reports | /reports | Write access blocked |
| EXP-001 | Expenses | Expense creation | /expenses/new | Write access blocked |
| CLOSE-002 | Daily Closing | Opening cash entry | /closing | Write access blocked |
| PLAT-001 | Platform Admin | Platform dashboard | /platform-admin | Platform admin staging unavailable |
| NOTIF-001 | Notifications | Notification list | /notifications | Write access blocked |
| NAV-001 | Workspace Nav | Sidebar navigation | Authenticated shell | Write access blocked |

---

## Unblock Verification Criteria

A blocked feature can be reclassified only when:
1. Staging environment is provisioned and migrations applied
2. Synthetic test accounts exist for all required roles
3. Write/reload/authorization acceptance criteria are executed
4. Evidence (screenshot, trace, log) is captured
5. Test-created records are cleaned up
