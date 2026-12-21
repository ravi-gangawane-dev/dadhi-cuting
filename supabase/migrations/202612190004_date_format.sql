-- Date format configuration: add date_format column to salons table
begin;

alter table public.salons
  add column if not exists date_format text not null default 'DD/MM/YYYY'
  check (date_format in ('DD/MM/YYYY', 'MM/DD/YYYY', 'YYYY-MM-DD'));

grant update(date_format) on public.salons to authenticated;

commit;
