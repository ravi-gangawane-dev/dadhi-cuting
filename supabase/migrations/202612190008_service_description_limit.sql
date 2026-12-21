-- Service description validation: keep stored descriptions within the UI limit.
begin;

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'services_description_len'
  ) then
    alter table public.services
      add constraint services_description_len check (char_length(description) <= 500);
  end if;
end $$;

commit;
