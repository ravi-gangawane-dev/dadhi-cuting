begin;

-- Only Auth's trusted writes can complete this requirement. User metadata is
-- deliberately not consulted when clearing it.
create table private.password_requirements (
  user_id uuid primary key references auth.users(id) on delete cascade,
  required boolean not null default true
);
revoke all on private.password_requirements from public, anon, authenticated;
insert into private.password_requirements(user_id)
select id from auth.users where raw_app_meta_data->>'must_change_password' = 'true'
  or raw_user_meta_data->>'must_change_password' = 'true';

create function private.track_password_requirement() returns trigger
language plpgsql security definer set search_path='' as $$
begin
  if TG_OP = 'INSERT' then
    if new.raw_app_meta_data->>'must_change_password' = 'true'
      or new.raw_user_meta_data->>'must_change_password' = 'true' then
      insert into private.password_requirements(user_id) values(new.id);
    end if;
  elsif (new.raw_app_meta_data->>'password_reset_nonce') is distinct from
      (old.raw_app_meta_data->>'password_reset_nonce')
    or (new.raw_app_meta_data->>'must_change_password' = 'true'
      and (old.raw_app_meta_data->>'must_change_password') is distinct from 'true') then
    insert into private.password_requirements(user_id,required) values(new.id,true)
    on conflict(user_id) do update set required=true;
  elsif new.encrypted_password is distinct from old.encrypted_password
    and coalesce(new.encrypted_password,'') <> '' then
    update private.password_requirements set required=false where user_id=new.id;
  end if;
  return new;
end $$;
revoke all on function private.track_password_requirement() from public, anon, authenticated;
create trigger employee_password_requirement after insert or update on auth.users
for each row execute function private.track_password_requirement();

create function public.password_change_required() returns boolean
language sql stable security definer set search_path='' as $$
  select coalesce((select required from private.password_requirements where user_id=auth.uid()),false);
$$;
revoke all on function public.password_change_required() from public,anon;
grant execute on function public.password_change_required() to authenticated;

create or replace function private.has_role(s uuid, roles text[]) returns boolean
language sql stable security definer set search_path='' as $$
 select not public.password_change_required() and exists(
   select 1 from public.salon_members where salon_id=s and user_id=auth.uid() and active and role=any(roles));
$$;
create or replace function private.has_permission(s uuid,u uuid,k text) returns boolean
language sql stable security definer set search_path='' as $$
 select not public.password_change_required() and exists(select 1 from public.salon_permissions p
 join public.salon_members m on m.salon_id=p.salon_id and m.user_id=p.user_id
 where p.salon_id=s and p.user_id=u and p.permission=k and p.granted and m.active and m.role<>'owner'
 and (m.role<>'employee' or (select count(*)=1 from public.employees e where e.salon_id=s and e.user_id=u and e.active)));
$$;

-- Restrictive gate covers direct table policies that do not use has_role.
do $$ declare t record; begin
 for t in select c.table_name from information_schema.columns c
   join pg_catalog.pg_class p on p.relname=c.table_name
   join pg_catalog.pg_namespace n on n.oid=p.relnamespace and n.nspname=c.table_schema
   where c.table_schema='public' and c.column_name='salon_id' and p.relrowsecurity
     and c.table_name <> 'salon_members'
 loop
   execute format('create policy password_requirement_gate on public.%I as restrictive for all to authenticated using (not public.password_change_required()) with check (not public.password_change_required())',t.table_name);
 end loop;
end $$;
create policy password_requirement_gate on public.salons as restrictive for all to authenticated
using(not public.password_change_required()) with check(not public.password_change_required());

create policy employee_active_services on public.services as restrictive for select to authenticated
using(not private.has_role(salon_id,array['employee']) or active);
create policy employee_active_categories on public.service_categories as restrictive for select to authenticated
using(not private.has_role(salon_id,array['employee']) or active);

create function public.employee_search_customers(p_salon uuid,p_search text default '',p_offset integer default 0)
returns table(id uuid,salon_id uuid,full_name text,phone text,active boolean)
language plpgsql stable security definer set search_path='' as $$
begin
 if not private.employee_active(p_salon) then raise exception 'Active employee required'; end if;
 if not private.feature_enabled(p_salon,'customers') then return; end if;
 if p_offset is null or p_offset<0 or p_search is null or length(p_search)>100 then raise exception 'Invalid search'; end if;
 return query select c.id,c.salon_id,c.full_name,c.phone,c.active from public.customers c
 where c.salon_id=p_salon and c.active
   and (strpos(lower(c.full_name),lower(trim(p_search)))>0 or strpos(c.phone,trim(p_search))>0)
 order by c.full_name,c.id limit 50 offset p_offset;
end $$;
create function public.employee_invoice_customers(p_salon uuid)
returns table(id uuid,salon_id uuid,full_name text,phone text,active boolean)
language plpgsql stable security definer set search_path='' as $$
begin
 if not private.employee_active(p_salon) then raise exception 'Active employee required'; end if;
 return query select c.id,c.salon_id,c.full_name,c.phone,c.active from public.customers c
 where c.salon_id=p_salon and exists(select 1 from public.service_entries e
   where e.customer_id=c.id and e.salon_id=p_salon and private.own_employee(e.salon_id,e.employee_id));
end $$;
revoke all on function public.employee_search_customers(uuid,text,integer),public.employee_invoice_customers(uuid) from public,anon;
grant execute on function public.employee_search_customers(uuid,text,integer),public.employee_invoice_customers(uuid) to authenticated;
commit;
