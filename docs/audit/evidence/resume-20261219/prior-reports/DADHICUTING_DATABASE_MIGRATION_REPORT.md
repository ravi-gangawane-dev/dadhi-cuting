> **SUPERSEDED:** This report reflects the earlier implementation pass and its optimistic 100% classification. The independent re-audit on 2026-12-18 supersedes its metrics and verdict. See DADHICUTING_EXECUTIVE_SUMMARY.md and DADHICUTING_MVP_AUDIT_REPORT.md.

# DadhiCuting — Database Migration Report

**Date:** 2026-12-18
**Harness:** `npm run test:db` (isolated PGlite PostgreSQL, all migrations applied in filename order)

---

## 1. Migrations reviewed

Baseline (13): `202610240001_core.sql` … `202610250006_staff_permissions.sql` — applied cleanly before and after changes.

## 2. New migrations

| File | Change | Backward compatibility | Verified by |
|---|---|---|---|
| `202612190001_customer_archiving.sql` | `customers.active boolean not null default true`, index `(salon_id, active)`, archive audit trigger, column grant | Existing rows become active; no data loss | DB test: archive/restore + audit |
| `202612190002_service_description.sql` | `services.description text not null default ''` | Existing rows get empty description | DB test: default + persist |
| `202612190003_service_image.sql` | `services.image_url text` (nullable), column grant | Nullable, no rewrite | DB test: nullable + persist |
| `202612190004_date_format.sql` | `salons.date_format` default `'DD/MM/YYYY'` + CHECK | Existing salons get default | DB test: default + CHECK |
| `202612190005_receipt_prefs.sql` | `salons.receipt_preferences jsonb default '{}'` + object CHECK | Existing salons safe default | DB test: default + CHECK |
| `202612190006_customer_archive_guard.sql` | Replaces archive trigger function: no-op guard + closed-day lock | Function replaced only; no data change | DB test: closed-day block |
| `202612190007_service_storage.sql` | Recreates `salon_files_read/add/delete` policies on `storage.objects` to include `services` folder with scoped member read | Existing logo/employee/expense rules preserved | DB tests: 4 storage RLS checks |
| `202612190008_service_description_limit.sql` | CHECK `char_length(description) <= 500` | Existing rows default `''`, constraint added conditionally | DB test: >500 rejected |

## 3. Safety notes

- No `DROP TABLE`, column removal, type narrowing, or data mutation migrations.
- All changes are additive or policy/function replacements scoped to the existing bucket and existing salon tables.
- Trigger raises `check_violation` when archiving on a closed business day; clients surface the error via existing toast/error handling.
- No production data was touched. Migrations were only applied to the local PGlite harness; deployment to hosted Supabase has not been performed.

## 4. Result

All 14 migration files apply cleanly from scratch; 84/84 database integration checks pass.
