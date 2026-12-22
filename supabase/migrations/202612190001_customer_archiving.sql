-- Customer archiving: add active flag to customers table
begin;

alter table public.customers
  add column if not exists active boolean not null default true;

create index if not exists customers_active_idx on public.customers(salon_id, active);

create or replace function private.audit_customer_archive()
returns trigger language plpgsql security definer set search_path='' as $$
begin
  insert into public.audit_logs(salon_id, actor_user_id, action, entity_type, entity_id)
  values (new.salon_id, auth.uid(),
    case when new.active then 'RESTORE_CUSTOMER' else 'ARCHIVE_CUSTOMER' end,
    'customers', new.id);
  return new;
end $$;

drop trigger if exists archive_customer_audit on public.customers;
create trigger archive_customer_audit
  before update of active on public.customers
  for each row execute function private.audit_customer_archive();

grant update(active) on public.customers to authenticated;

commit;
