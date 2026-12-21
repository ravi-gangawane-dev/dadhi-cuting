-- Service image: add image_url column to services table
begin;

alter table public.services
  add column if not exists image_url text;

grant update(image_url) on public.services to authenticated;

commit;
