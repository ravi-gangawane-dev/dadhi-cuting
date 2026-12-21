-- Customer archiving guard: ignore no-op updates and respect the day-lock.
begin;

create or replace function private.audit_customer_archive()
returns trigger language plpgsql security definer set search_path='' as $$
begin
  if new.active = old.active then
    return new;
  end if;
  if exists (
    select 1 from public.daily_closings c
    where c.salon_id = new.salon_id
      and c.closing_date = (
        now() at time zone coalesce(
          (select s.timezone from public.salons s where s.id = new.salon_id),
          'Asia/Kolkata'
        )
      )::date
  ) then
    raise exception 'Business day is closed' using errcode = 'check_violation';
  end if;
  insert into public.audit_logs(salon_id, actor_user_id, action, entity_type, entity_id)
  values (new.salon_id, auth.uid(),
    case when new.active then 'RESTORE_CUSTOMER' else 'ARCHIVE_CUSTOMER' end,
    'customers', new.id);
  return new;
end $$;

commit;
