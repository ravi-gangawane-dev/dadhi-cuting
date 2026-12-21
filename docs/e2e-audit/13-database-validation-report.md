# CHARUSADH — Database Validation Report

**Database:** Supabase PostgreSQL  
**Project:** qtsvejbzvdizavoevnoi (hosted)  
**Migration Files:** 21 total (13 applied, 8 pending)

---

## Migration Status

### Applied Migrations (13)

| Migration | Description |
|-----------|-------------|
| 202610240001_core.sql | Core schema |
| 202610240002_operations.sql | Operations tables |
| 202610240003_storage.sql | Storage buckets/policies |
| 202610240004_integrity.sql | Integrity constraints |
| 202610240005_onboarding.sql | Onboarding flow |
| 202610240006_corrections.sql | Schema corrections |
| 202610240007_mobile_login.sql | Mobile login |
| 202610250001_platform_rbac.sql | Platform RBAC |
| 202610250002_feature_flags.sql | Feature flags |
| 202610250003_platform_admin_verdict_rpc.sql | Admin verdict RPC |
| 202610250004_owner_role_additions.sql | Owner role |
| 202610250005_feature_state_scope.sql | Feature state scope |
| 202610250006_staff_permissions.sql | Staff permissions |

### Pending Migrations (8) — NOT APPLIED TO HOSTED

| Migration | Description | Columns Added |
|-----------|-------------|---------------|
| 202612190001_customer_archiving.sql | Customer archiving | `customers.active` (boolean, default true) |
| 202612190002_service_description.sql | Service description | `services.description` (text, default '') |
| 202612190003_service_image.sql | Service image | `services.image_url` (text, nullable) |
| 202612190004_date_format.sql | Date format config | `salons.date_format` (text, check constraint) |
| 202612190005_receipt_prefs.sql | Receipt preferences | `salons.receipt_preferences` (jsonb, default '{}') |
| 202612190006_customer_archive_guard.sql | Archive guard | Replaces audit trigger with day-lock |
| 202612190007_service_storage.sql | Service storage | Storage policies for service images |
| 202612190008_service_description_limit.sql | Description limit | CHECK constraint `char_length(description) <= 500` |

---

## Missing Columns on Hosted (Confirmed Failures)

| Column | Table | Migration | Features Affected |
|--------|-------|-----------|-------------------|
| `customers.active` | customers | 202612190001 | CUST-002, CUST-005, CUST-006, CUST-007 |
| `services.description` | services | 202612190002 | SVC-001, SVC-004, SVC-009 |
| `services.image_url` | services | 202612190003 | SVC-001, SVC-004, SVC-010 |
| `salons.date_format` | salons | 202612190004 | SET-004 |
| `salons.receipt_preferences` | salons | 202612190005 | SET-005 |

---

## Table Schema (from database.types.ts)

### salons
| Column | Type | Nullable | Default |
|--------|------|----------|---------|
| id | string | NO | — |
| name | string | NO | — |
| phone | string | NO | — |
| address | string | NO | — |
| logo_url | string | YES | null |
| opening_hours | Json | NO | — |
| timezone | string | NO | — |
| language | 'en' \| 'mr' | NO | — |
| name_marathi | string | NO | — |
| tagline | string | NO | — |
| tagline_marathi | string | NO | — |
| date_format | string | NO | 'DD/MM/YYYY' |
| receipt_preferences | Json | NO | '{}' |
| created_at | string | NO | — |
| updated_at | string | NO | — |

### customers
| Column | Type | Nullable | Default |
|--------|------|----------|---------|
| id | string | NO | — |
| salon_id | string | NO | — |
| full_name | string | NO | — |
| phone | string | NO | — |
| gender | string | YES | null |
| notes | string | NO | — |
| active | boolean | NO | true |
| updated_at | string | NO | — |

### services
| Column | Type | Nullable | Default |
|--------|------|----------|---------|
| id | string | NO | — |
| salon_id | string | NO | — |
| category_id | string | YES | null |
| name | string | NO | — |
| price | number | NO | — |
| duration_minutes | number | NO | — |
| active | boolean | NO | — |
| description | string | NO | '' |
| image_url | string | YES | null |
| updated_at | string | NO | — |

### service_entries
| Column | Type | Nullable |
|--------|------|----------|
| id | string | NO |
| salon_id | string | NO |
| customer_id | string | YES |
| employee_id | string | NO |
| service_date | string | NO |
| status | 'completed' \| 'in_progress' \| 'cancelled' | NO |
| subtotal | number | NO |
| discount_amount | number | NO |
| total_amount | number | NO |
| notes | string | NO |
| request_id | string | NO |
| request_payload | Json | NO |
| created_by | string | NO |
| updated_at | string | NO |

### payments
| Column | Type | Nullable |
|--------|------|----------|
| id | string | NO |
| salon_id | string | NO |
| service_entry_id | string | NO |
| amount | number | NO |
| payment_method | 'cash' \| 'upi' \| 'card' | NO |
| status | 'paid' | NO |
| confirmation | string | NO |
| request_id | string | NO |
| part | number | NO |
| paid_at | string | NO |
| created_by | string | NO |

### expenses
| Column | Type | Nullable |
|--------|------|----------|
| id | string | NO |
| salon_id | string | NO |
| category_id | string | YES |
| amount | number | NO |
| expense_date | string | NO |
| description | string | NO |
| notes | string | NO |
| payment_method | 'cash' \| 'upi' \| 'card' \| 'bank_transfer' | NO |
| attachment_path | string | YES |
| created_by | string | NO |
| updated_at | string | NO |

### daily_closings
| Column | Type | Nullable |
|--------|------|----------|
| id | string | NO |
| salon_id | string | NO |
| closing_date | string | NO |
| opening_cash | number | NO |
| cash_collected | number | NO |
| cash_expenses | number | NO |
| expected_cash | number | NO |
| counted_cash | number | NO |
| difference | number | NO |
| gross_sales | number | NO |
| expenses | number | NO |
| services_count | number | NO |
| closed_by | string | NO |

### appointments
| Column | Type | Nullable |
|--------|------|----------|
| id | string | NO |
| salon_id | string | NO |
| customer_id | string | NO |
| employee_id | string | NO |
| appointment_date | string | NO |
| start_time | string | NO |
| end_time | string | NO |
| status | 'Booked' \| 'Done' \| 'Cancelled' | NO |
| notes | string | NO |
| updated_at | string | NO |

---

## Database Validation Issues

### Issue 1: Eight Unapplied Migrations (BUG-DEPLOY-001)

**Severity:** High  
**Impact:** 10 features fail on hosted; customer GET returns HTTP 400  
**Fix:** Apply migrations 202612190001–202612190008 in order to hosted project

### Issue 2: Missing Table-Level Grants

**Observation:** The application received `42501 permission denied for table customers` error when attempting INSERT. The `authenticated` role lacks table-level permissions.

**Fix:** Grant SELECT, INSERT, UPDATE, DELETE on `public.customers`, `public.services`, `public.salons` to `authenticated` role.

### Issue 3: RLS Policies May Be Missing

**Observation:** Even with table grants, RLS policies may block access if enabled without appropriate policies.

**Fix:** Verify RLS is enabled and policies exist for tenant isolation (salon_id-based access).

---

## Supabase Config (config.toml)

```toml
project_id = "dadhi-cuting"

[auth]
site_url = "https://dadhi-cuting.netlify.app"
additional_redirect_urls = [
  "https://dadhi-cuting.netlify.app/*",
  "http://localhost:4200/*",
]
```

---

## Recommendations

1. Apply all 8 pending migrations to a dedicated staging project first
2. Verify columns exist and customer GET returns 200 on staging
3. Grant table-level permissions to `authenticated` role
4. Verify RLS policies allow tenant-isolated access
5. Test rollback/backup procedures
6. Apply to production only after staging validation and authorization
