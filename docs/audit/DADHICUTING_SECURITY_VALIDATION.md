> **SUPERSEDED:** This report reflects the earlier implementation pass and its optimistic 100% classification. The independent re-audit on 2026-12-18 supersedes its metrics and verdict. See DADHICUTING_EXECUTIVE_SUMMARY.md and DADHICUTING_MVP_AUDIT_REPORT.md.

# DadhiCuting — Security Validation (Phase 1 MVP Completion)

**Date:** 2026-12-18

---

## 1. Tenant isolation

- All new tables/columns live on existing salon-scoped tables (`customers`, `services`, `salons`) covered by existing RLS (`private.has_role`, `salon_id` scope). No policy was weakened.
- `customers` archive/restore uses existing update RLS + `salon_id` filter in `SalonDataService.update`; DB test confirms another salon's owner updates 0 rows.
- Customers list search now filters `active` server-side within the salon query.

## 2. Storage security (service images)

New migration `202612190007_service_storage.sql` redefines the three `storage.objects` policies narrowly:

- **Insert/Delete:** path must be in `salon-private` bucket, second folder segment in `logo|employees|expenses|services`; `services` requires owner/manager of the salon UUID in segment 1; `logo` remains owner-only.
- **Select:** `services` images readable by any active member of that salon (owner, manager, receptionist, employee, accountant); all other folders remain owner/manager only.
- Uploaded files: JPEG/PNG/WebP only, ≤5 MB, magic-byte content validation, random UUID filenames under `<salon>/services/`.
- Old file deleted only after the database reference is saved and only if it is inside the same salon/folder prefix.

DB tests confirm: owner upload allowed; employee upload denied; cross-salon owner upload denied; receptionist read of own salon allowed; cross-salon read returns 0 rows; owner delete allowed.

## 3. Receipt access & sharing

- `/receipts/:id` is protected by `authGuard`.
- Receipt data is read from already RLS-filtered client state; no new public endpoint was added.
- Share text contains no customer PII; only the authenticated receipt URL is shared/copied.
- Print styles hide navigation and action buttons.

## 4. CSV export

- Export is built from the salon-scoped `report_summary` RPC result only.
- Shared serializer `toCsv` quotes all cells, doubles quotes, and prefixes text cells starting with `=`, `+`, `-`, `@`, tab or CR with `'` to prevent spreadsheet formula injection. Unit tests verify this.

## 5. Input validation

- Service description: trimmed, UI max 500 chars, DB CHECK ≤ 500 chars.
- Date format: DB CHECK restricts to `DD/MM/YYYY`, `MM/DD/YYYY`, `YYYY-MM-DD`; default `DD/MM/YYYY`.
- Receipt preferences: DB CHECK `jsonb_typeof = 'object'`; default `{}`.
- Service image: MIME allow-list, size limit, content signature check.
- Customer archive trigger: ignores no-op updates; rejects changes when the salon's current business day is closed (day-lock).

## 6. Remaining risks / limitations

- Cross-tenant HTTP verification against the hosted Supabase project was not executed (no authorized test credentials). All isolation evidence is from the isolated PGlite harness with real migrations/RLS.
- `autoPrint` triggers `window.print()` automatically when a receipt loads; this is a salon-level preference and should be reviewed with users if undesirable.
- Live storage signing and upload behavior against hosted Supabase Storage still needs one manual smoke test with test accounts.
