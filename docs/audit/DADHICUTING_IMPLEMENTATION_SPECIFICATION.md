# DadhiCuting — Implementation Specification: 8 Missing Features

**Source:** DadhiCuting Phase 1 MVP Audit  
**Commit:** c3667384e4e251a8924704a824110851d05e4ec6  
**Status:** Implementation-ready specification (not implemented yet)  
**Files affected:** Schema migrations, Angular components, services, routes  

---

## Feature 1: CUST-005 — Customer Archiving

**Module:** Customer Management  
**Priority:** P1  
**Severity:** MEDIUM  
**Current state:** No `active`/`deleted_at` column on `customers` table; no archive UI.

### Database Migration (New File)
**File:** `supabase/migrations/202612190001_customer_archiving.sql`

```sql
begin;

-- Add active flag to customers table
alter table public.customers
  add column if not exists active boolean not null default true;

-- Index for efficient active customer queries
create index if not exists customers_active_idx on public.customers(salon_id, active);

-- Update RLS policies to respect active flag
-- (Existing operational_read/select policies remain; add active filter where needed)

-- Archive trigger: audit on archive/unarchive
create or replace function private.audit_customer_archive()
returns trigger language plpgsql security definer set search_path='' as $$
begin
  insert into public.audit_logs(salon_id, actor_user_id, action, entity_type, entity_id)
  values (new.salon_id, auth.uid(),
    case when new.active then 'RESTORE_CUSTOMER' else 'ARCHIVE_CUSTOMER' end,
    'customers', new.id);
  return new;
end $$;

create trigger archive_customer_audit
  before update of active on public.customers
  for each row execute function private.audit_customer_archive();

-- Grant update on active column
grant update(active) on public.customers to authenticated;

commit;
```

### Store Service Changes
**File:** `src/app/core/services/salon-store.service.ts`

Add methods:
```typescript
async archiveCustomer(id: string, active: boolean) {
  return this.mutation(() =>
    this.data.update('customers', id, this.salon().id, { active }),
  );
}
```

### UI Changes
**File:** `src/app/features/customers/customers-list/customers-list.component.ts`
- Add archive/restore button per customer row
- Filter archived customers out of default list (or show with toggle)
- Show archived customers with visual indicator

### Acceptance Criteria
- [ ] Customer can be archived (active = false)
- [ ] Archived customer excluded from default customer list
- [ ] Archived customer can be restored (active = true)
- [ ] Archive/restore action is audited in audit_logs
- [ ] Archive/restore respects day-lock (cannot archive on closed day)

---

## Feature 2: SVC-009 — Service Description

**Module:** Service Management  
**Priority:** P2  
**Severity:** LOW  
**Current state:** No `description` column on `services` table.

### Database Migration (New File)
**File:** `supabase/migrations/202612190002_service_description.sql`

```sql
begin;

alter table public.services
  add column if not exists description text not null default '';

grant update(description) on public.services to authenticated;

commit;
```

### Store Service Changes
**File:** `src/app/core/services/salon-store.service.ts`

Update `addService` and `updateService`:
```typescript
async addService(p: { name: string; category: string; price: number; durationMinutes: number; description?: string }) {
  return this.mutation(() =>
    this.data.insert('services', {
      salon_id: this.salon().id,
      name: p.name,
      category_id: this.categories().find((c) => c.name === p.category)?.id,
      price: p.price,
      duration_minutes: p.durationMinutes,
      description: p.description ?? '',
    }),
  );
}

async updateService(id: string, p: Partial<SalonService & { description?: string }>) {
  return this.mutation(() =>
    this.data.update('services', id, this.salon().id, {
      ...(p.category !== undefined ? { category_id: this.categories().find((c) => c.name === p.category)?.id } : {}),
      ...(p.name !== undefined ? { name: p.name } : {}),
      ...(p.price !== undefined ? { price: p.price } : {}),
      ...(p.durationMinutes !== undefined ? { duration_minutes: p.durationMinutes } : {}),
      ...(p.active !== undefined ? { active: p.active } : {}),
      ...(p.description !== undefined ? { description: p.description } : {}),
    }),
  );
}
```

### UI Changes
**File:** `src/app/features/services/add-service/add-service.component.html`
- Add description textarea field

**File:** `src/app/features/services/services-list/services-list.component.ts`
- Display description in service card

### Acceptance Criteria
- [ ] Service description can be set when creating a service
- [ ] Service description can be edited
- [ ] Description is displayed in service listing/card
- [ ] Description is stored in database

---

## Feature 3: SVC-010 — Service Image

**Module:** Service Management  
**Priority:** P2  
**Severity:** MEDIUM  
**Current state:** No `image_url` column on `services` table; no upload UI.

### Database Migration (New File)
**File:** `supabase/migrations/202612190003_service_image.sql`

```sql
begin;

alter table public.services
  add column if not exists image_url text;

grant update(image_url) on public.services to authenticated;

commit;
```

### Storage Policy Update
**File:** `supabase/migrations/202610240003_storage.sql` (or new migration)

Add service image folder to storage policy:
```sql
-- Allow service images in salon-private bucket under 'services' folder
-- (Add to existing salon_files_add policy condition)
```

### Store Service Changes
**File:** `src/app/core/services/salon-store.service.ts`

```typescript
async updateServiceImage(id: string, imageUrl: string) {
  return this.mutation(() =>
    this.data.update('services', id, this.salon().id, { image_url: imageUrl }),
  );
}
```

### UI Changes
**File:** `src/app/features/services/add-service/add-service.component.html`
- Add image upload input
- Display service image thumbnail

**File:** `src/app/features/services/services-list/services-list.component.ts`
- Display service image in card

### Acceptance Criteria
- [ ] Service image can be uploaded
- [ ] Image URL is stored in database
- [ ] Image is displayed in service listing
- [ ] Image file type validated (jpeg, png, webp)

---

## Feature 4: BILL-011 — Receipt Generation

**Module:** Billing  
**Priority:** P2  
**Severity:** MEDIUM  
**Current state:** No receipt generation component or endpoint.

### New Component
**File:** `src/app/features/payments/receipt/receipt.component.ts` (new)

```typescript
import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SalonStoreService } from '../../../core/services/salon-store.service';

@Component({
  selector: 'app-receipt',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './receipt.component.html',
  styleUrl: './receipt.component.scss',
})
export class ReceiptComponent {
  readonly store = inject(SalonStoreService);
  readonly invoiceId = signal('');
  readonly entry = signal<any>(null);
  readonly payments = signal<any[]>([]);

  async ngOnInit() {
    // Load invoice and payment details
  }

  printReceipt() {
    window.print();
  }
}
```

**File:** `src/app/features/payments/receipt/receipt.component.html` (new)
- Print-friendly receipt layout
- Invoice details, items, amounts, payment method, date, customer info

### Route Addition
**File:** `src/app/app.routes.ts`

```typescript
{
  path: 'receipts/:id',
  loadComponent: () =>
    import('./features/payments/receipt/receipt.component').then(
      (m) => m.ReceiptComponent,
    ),
},
```

### Store Service Changes
**File:** `src/app/core/services/salon-store.service.ts`

```typescript
async getReceipt(entryId: string) {
  const entry = this.serviceEntries().find((e) => e.id === entryId);
  const entryPayments = this.payments().filter((p) => p.service_entry_id === entryId);
  return { entry, payments: entryPayments };
}
```

### UI Changes
**File:** `src/app/features/payments/payments-list/payments-list.component.ts`
- Add "View Receipt" button/link per invoice
- Navigate to `/receipts/:id`

### Acceptance Criteria
- [ ] Receipt page accessible from payments list
- [ ] Receipt shows invoice details (items, amounts, discount, total)
- [ ] Receipt shows payment method(s) and amount(s)
- [ ] Receipt is printable (window.print)
- [ ] Receipt shows business name and customer info

---

## Feature 5: BILL-012 — Receipt Sharing

**Module:** Billing  
**Priority:** P2  
**Severity:** LOW  
**Current state:** No receipt sharing mechanism.

### Receipt Component Changes
**File:** `src/app/features/payments/receipt/receipt.component.ts`

```typescript
async shareReceipt() {
  const receiptData = this.generateReceiptData();
  if (navigator.share) {
    await navigator.share({
      title: `Invoice ${this.invoiceId()}`,
      text: 'Receipt for your service',
      url: window.location.href,
    });
  } else {
    // Fallback: copy to clipboard
    await navigator.clipboard.writeText(window.location.href);
    this.toast.success('Receipt link copied to clipboard.');
  }
}
```

### UI Changes
**File:** `src/app/features/payments/receipt/receipt.component.html`
- Add "Share Receipt" button

### Acceptance Criteria
- [ ] Receipt can be shared via native share API
- [ ] Receipt link can be copied to clipboard
- [ ] Share button visible on receipt page

---

## Feature 6: REP-014 — CSV/Excel Export

**Module:** Reports and Analytics  
**Priority:** P2  
**Severity:** MEDIUM  
**Current state:** No export functionality.

### New Component Method
**File:** `src/app/features/reports/reports.component.ts`

```typescript
async exportToCSV() {
  const report = await this.store.report(this.fromDate, this.toDate);
  const csvContent = this.convertToCSV(report);
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', `report_${this.fromDate}_to_${this.toDate}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

private convertToCSV(report: any): string {
  const rows = [
    ['Metric', 'Value'],
    ['Revenue', report.revenue ?? 0],
    ['Services', report.services ?? 0],
    ['Visits', report.visits ?? 0],
    ['Expenses', report.expenses ?? 0],
    ['Outstanding', report.outstanding ?? 0],
  ];
  return rows.map(r => r.join(',')).join('\n');
}
```

### UI Changes
**File:** `src/app/features/reports/reports.component.html`
- Add "Export CSV" button
- Button calls `exportToCSV()`

### Acceptance Criteria
- [ ] CSV file downloadable from reports page
- [ ] CSV contains report data (revenue, expenses, visits, etc.)
- [ ] Filename includes date range
- [ ] Export works for all report types (daily, weekly, monthly, custom)

---

## Feature 7: SET-005 — Date Format Configuration

**Module:** Settings  
**Priority:** P2  
**Severity:** LOW  
**Current state:** No date format setting.

### Database Migration (New File)
**File:** `supabase/migrations/202612190004_date_format.sql`

```sql
begin;

alter table public.salons
  add column if not exists date_format text not null default 'DD/MM/YYYY'
  check (date_format in ('DD/MM/YYYY', 'MM/DD/YYYY', 'YYYY-MM-DD'));

grant update(date_format) on public.salons to authenticated;

commit;
```

### Store Service Changes
**File:** `src/app/core/services/salon-store.service.ts`

```typescript
async updateDateFormat(dateFormat: string) {
  await this.mutation(async () => {
    await this.data.update('salons', this.salon().id, this.salon().id, {
      date_format: dateFormat,
    });
    this.salon.update((s) => ({ ...s, dateFormat }));
  });
}
```

### UI Changes
**File:** `src/app/features/settings/settings.component.html`
- Add date format dropdown (DD/MM/YYYY, MM/DD/YYYY, YYYY-MM-DD)
- Bind to salon.dateFormat

**File:** `src/app/features/settings/settings.component.ts`
- Add `updateDateFormat()` method
- Load current dateFormat from salon

### Acceptance Criteria
- [ ] Date format can be selected in settings
- [ ] Date format is persisted to database
- [ ] Dates throughout app respect selected format
- [ ] Default format is DD/MM/YYYY

---

## Feature 8: SET-008 — Receipt Preferences

**Module:** Settings  
**Priority:** P2  
**Severity:** LOW  
**Current state:** No receipt preference code.

### Database Migration (New File)
**File:** `supabase/migrations/202612190005_receipt_prefs.sql`

```sql
begin;

alter table public.salons
  add column if not exists receipt_preferences jsonb not null default '{}'
  check (jsonb_typeof(receipt_preferences) = 'object');

grant update(receipt_preferences) on public.salons to authenticated;

commit;
```

### Store Service Changes
**File:** `src/app/core/services/salon-store.service.ts`

```typescript
async updateReceiptPreferences(preferences: Record<string, boolean | string>) {
  await this.mutation(async () => {
    await this.data.update('salons', this.salon().id, this.salon().id, {
      receipt_preferences: preferences,
    });
    this.salon.update((s) => ({ ...s, receiptPreferences: preferences }));
  });
}
```

### UI Changes
**File:** `src/app/features/settings/settings.component.html`
- Add receipt preference toggles:
  - Include business logo on receipt
  - Include customer phone on receipt
  - Include payment method on receipt
  - Auto-print receipt after payment

**File:** `src/app/features/settings/settings.component.ts`
- Add `updateReceiptPreferences()` method
- Load current preferences from salon.receiptPreferences

### Acceptance Criteria
- [ ] Receipt preferences can be toggled in settings
- [ ] Preferences are persisted to database
- [ ] Default preferences are sensible (all false or appropriate defaults)

---

## Implementation Order (Recommended)

| Order | Feature | Effort | Dependencies |
|-------|---------|--------|--------------|
| 1 | CUST-005: Customer archiving | 1-2 days | None |
| 2 | SVC-009: Service description | 0.5-1 day | None |
| 3 | SVC-010: Service image | 1-2 days | Storage bucket exists |
| 4 | BILL-011: Receipt generation | 2-3 days | None |
| 5 | BILL-012: Receipt sharing | 0.5-1 day | BILL-011 |
| 6 | REP-014: CSV/Excel export | 1 day | None |
| 7 | SET-005: Date format | 0.5-1 day | None |
| 8 | SET-008: Receipt preferences | 0.5-1 day | None |

**Total estimated effort: 7-12 days**

---

## Testing Requirements

For each feature, regression tests should cover:
- [ ] Create/update flow works correctly
- [ ] Data persists to database
- [ ] Data survives page refresh
- [ ] RLS policies enforce correct access
- [ ] Invalid input is rejected
- [ ] Audit log entries are created (where applicable)

---

**Note:** This specification is ready for implementation by your development team. No files in the repository have been modified. All changes must be reviewed, tested, and deployed through your standard CI/CD process.
