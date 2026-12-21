-- Receipt preferences: add receipt_preferences column to salons table
begin;

alter table public.salons
  add column if not exists receipt_preferences jsonb not null default '{}'
  check (jsonb_typeof(receipt_preferences) = 'object');

grant update(receipt_preferences) on public.salons to authenticated;

commit;
