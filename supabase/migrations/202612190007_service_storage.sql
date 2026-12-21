-- Service images: allow owner/manager uploads and deletes under <salon>/services/,
-- and let every active salon member read service images (needed for POS/reception).
begin;

drop policy if exists salon_files_read on storage.objects;
create policy salon_files_read on storage.objects for select to authenticated using(
  bucket_id='salon-private'
  and (
    ((storage.foldername(name))[2] = 'services'
      and private.has_role(
        (storage.foldername(name))[1]::uuid,
        array['owner','manager','receptionist','employee','accountant']
      ))
    or ((storage.foldername(name))[2] is distinct from 'services'
      and private.has_role((storage.foldername(name))[1]::uuid, array['owner','manager']))
  )
);

drop policy if exists salon_files_add on storage.objects;
create policy salon_files_add on storage.objects for insert to authenticated with check(
  bucket_id='salon-private'
  and (storage.foldername(name))[2] in ('logo','employees','expenses','services')
  and private.has_role(
    (storage.foldername(name))[1]::uuid,
    case when (storage.foldername(name))[2] = 'logo' then array['owner'] else array['owner','manager'] end
  )
);

drop policy if exists salon_files_delete on storage.objects;
create policy salon_files_delete on storage.objects for delete to authenticated using(
  bucket_id='salon-private'
  and (storage.foldername(name))[2] in ('logo','employees','expenses','services')
  and private.has_role(
    (storage.foldername(name))[1]::uuid,
    case when (storage.foldername(name))[2] = 'logo' then array['owner'] else array['owner','manager'] end
  )
);

commit;
