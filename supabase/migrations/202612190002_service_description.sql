-- Service description: add description column to services table
begin;

alter table public.services
  add column if not exists description text not null default '';

grant update(description) on public.services to authenticated;

commit;
