-- Configurable employee options: CFG01, CFG02, CFG03, CFG05, CFG06, CFG07, CFG08, CFG09.
-- Additive defaults: existing role behavior is unchanged unless the owner grants an option.
begin;

-- 1. Extend the audited capability table with the new option keys and the
--    numeric maximum-discount limit. Old five capability keys are unchanged.
alter table public.salon_permissions
  drop constraint salon_permissions_permission_check;
alter table public.salon_permissions
  add column limit_value numeric(12,2);
alter table public.salon_permissions
  add constraint salon_permissions_permission_check check (permission in
    ('record_services','manage_customers','manage_appointments','manage_services','manage_expenses',
     'apply_discounts','collect_pending_payments','view_own_commission','view_own_history',
     'share_receipts','request_corrections','view_other_availability','max_discount'));
alter table public.salon_permissions
  add constraint salon_permissions_limit_check check (
    (permission = 'max_discount' and limit_value is not null and limit_value > 0 and limit_value <= 1000000)
    or (permission <> 'max_discount' and limit_value is null)
  );

-- Numeric limit reader for active non-owner staff. Missing/revoked limit = 0.
create function private.permission_limit(s uuid,u uuid,k text) returns numeric
language sql stable security definer set search_path='' as $$
 select case when public.password_change_required() then 0 else coalesce((
   select p.limit_value from public.salon_permissions p
   join public.salon_members m on m.salon_id=p.salon_id and m.user_id=p.user_id
   where p.salon_id=s and p.user_id=u and p.permission=k and p.granted and m.active and m.role<>'owner'
     and (m.role<>'employee' or (select count(*)=1 from public.employees e where e.salon_id=s and e.user_id=u and e.active))
 ),0) end;
$$;
revoke all on function private.permission_limit(uuid,uuid,text) from public,anon;
grant execute on function private.permission_limit(uuid,uuid,text) to authenticated;

-- Owner-only setter for the numeric maximum discount limit (CFG02).
create or replace function public.set_member_permission(p_salon uuid,p_user uuid,p_permission text,p_granted boolean)
 returns void language plpgsql security definer set search_path='' as $$
 declare m record; begin
  if not private.has_role(p_salon,array['owner']) then raise exception 'Not authorized'; end if;
  if p_permission not in
     ('record_services','manage_customers','manage_appointments','manage_services','manage_expenses',
      'apply_discounts','collect_pending_payments','view_own_commission','view_own_history',
      'share_receipts','request_corrections','view_other_availability')
  then raise exception 'Unknown capability'; end if;
  if p_granted is null then raise exception 'Specify granted true or false'; end if;
  select role,active into m from public.salon_members
    where salon_id=p_salon and user_id=p_user for update;
  if not found or not m.active or m.role='owner' then raise exception 'Active staff member required'; end if;
  if p_granted then
    insert into public.salon_permissions(salon_id,user_id,permission,granted) values(p_salon,p_user,p_permission,true)
    on conflict (salon_id,user_id,permission) do update set granted=true, limit_value=null, updated_at=now();
  else
    delete from public.salon_permissions where salon_id=p_salon and user_id=p_user and permission=p_permission;
  end if;
  insert into public.audit_logs(salon_id,actor_user_id,action,entity_type,entity_id)
    values(p_salon,auth.uid(),
      case when p_granted then 'GRANT_'||p_permission else 'REVOKE_'||p_permission end,
      'salon_permissions',p_user);
 end $$;
revoke all on function public.set_member_permission(uuid,uuid,text,boolean) from public,anon;
grant execute on function public.set_member_permission(uuid,uuid,text,boolean) to authenticated;

create function public.set_member_permission_limit(p_salon uuid,p_user uuid,p_permission text,p_limit numeric)
 returns void language plpgsql security definer set search_path='' as $$
 declare m record; begin
  if not private.has_role(p_salon,array['owner']) then raise exception 'Not authorized'; end if;
  if p_permission is distinct from 'max_discount' then raise exception 'Unknown permission limit'; end if;
  select role,active into m from public.salon_members
    where salon_id=p_salon and user_id=p_user for update;
  if not found or not m.active or m.role='owner' then raise exception 'Active staff member required'; end if;
  if p_limit is null or p_limit=0 then
    delete from public.salon_permissions where salon_id=p_salon and user_id=p_user and permission='max_discount';
    insert into public.audit_logs(salon_id,actor_user_id,action,entity_type,entity_id)
      values(p_salon,auth.uid(),'REVOKE_max_discount','salon_permissions',p_user);
    return;
  end if;
  if p_limit<0 or p_limit<>round(p_limit,2) or p_limit>1000000 then raise exception 'Invalid discount limit'; end if;
  insert into public.salon_permissions(salon_id,user_id,permission,granted,limit_value)
    values(p_salon,p_user,'max_discount',true,p_limit)
  on conflict (salon_id,user_id,permission) do update set granted=true, limit_value=p_limit, updated_at=now();
  insert into public.audit_logs(salon_id,actor_user_id,action,entity_type,entity_id)
    values(p_salon,auth.uid(),'SET_max_discount','salon_permissions',p_user);
 end $$;
revoke all on function public.set_member_permission_limit(uuid,uuid,text,numeric) from public,anon;
grant execute on function public.set_member_permission_limit(uuid,uuid,text,numeric) to authenticated;

-- 2. CFG01/CFG02: employee discounts are allowed only with apply_discounts and
--    within the configured maximum limit. All other rules are unchanged.
create or replace function public.create_service_entry(p_salon uuid,p_employee uuid,p_customer uuid,p_items jsonb,p_discount numeric,p_notes text,p_request uuid)
 returns uuid language plpgsql security definer set search_path='' as $$
 declare e uuid; d date; item jsonb; price numeric; subtotal numeric:=0; qty integer; payload jsonb; old_payload jsonb;
 begin
 if private.has_role(p_salon,array['employee']) then
   if not private.employee_active(p_salon) then raise exception 'Active employee required'; end if;
   if not private.own_employee(p_salon,p_employee) then raise exception 'Only your own transactions are allowed'; end if;
   if p_discount is not null and p_discount>0 then
     if not private.has_permission(p_salon,auth.uid(),'apply_discounts') then raise exception 'Employee discounts are not allowed'; end if;
     if p_discount>private.permission_limit(p_salon,auth.uid(),'max_discount') then raise exception 'Discount exceeds the allowed limit'; end if;
   end if;
   select id into p_employee from public.employees where salon_id=p_salon and user_id=auth.uid() and active;
 else
   if not (private.has_role(p_salon,array['owner','manager','receptionist'])
     or private.has_permission(p_salon,auth.uid(),'record_services')) then raise exception 'Not authorized'; end if;
 end if;
 if not private.feature_enabled(p_salon,'services') then raise exception 'The Services feature is not available for this salon'; end if;
 select (now() at time zone timezone)::date into d from public.salons where id=p_salon for update;
 payload=jsonb_build_object('employee',p_employee,'customer',p_customer,'items',p_items,'discount',p_discount,'notes',p_notes);
 select id,request_payload into e,old_payload from public.service_entries where salon_id=p_salon and request_id=p_request;
 if found then
 if private.has_role(p_salon,array['employee']) and not exists(select 1 from public.service_entries x where x.id=e and private.own_employee(x.salon_id,x.employee_id)) then raise exception 'Not authorized'; end if;
 if old_payload<>payload then raise exception 'Idempotency key reused with different request'; end if; return e; end if;
 perform private.lock_open_day(p_salon,d);
 if p_request is null or p_discount is null or p_discount<0 or p_discount<>round(p_discount,2) then raise exception 'Invalid discount/request'; end if;
 if not exists(select 1 from public.employees where salon_id=p_salon and id=p_employee and active) then raise exception 'Choose an active employee'; end if;
 if p_customer is not null and not exists(select 1 from public.customers where salon_id=p_salon and id=p_customer) then raise exception 'Invalid customer'; end if;
 if p_items is null or jsonb_typeof(p_items)<>'array' or jsonb_array_length(p_items) not between 1 and 100 then raise exception 'Select 1 to 100 service items'; end if;
 for item in select * from jsonb_array_elements(p_items) loop
 qty=(item->>'quantity')::integer;
 if qty is null or qty<1 or qty>100 or (item->>'quantity')::numeric<>qty then raise exception 'Invalid quantity'; end if;
 select s.price into price from public.services s where s.id=(item->>'service_id')::uuid and salon_id=p_salon and active for share;
 if not found then raise exception 'Invalid or archived service'; end if;
 subtotal=subtotal+price*qty;
 end loop;
 if p_discount>subtotal then raise exception 'Discount exceeds subtotal'; end if;
 insert into public.service_entries(salon_id,employee_id,customer_id,service_date,subtotal,discount_amount,total_amount,notes,request_id,request_payload)
 values(p_salon,p_employee,p_customer,d,subtotal,p_discount,subtotal-p_discount,coalesce(p_notes,''),p_request,payload) returning id into e;
 insert into public.service_entry_items(salon_id,service_entry_id,service_id,service_name,quantity,unit_price)
 select p_salon,e,s.id,s.name,(i->>'quantity')::integer,s.price from jsonb_array_elements(p_items) i join public.services s on s.id=(i->>'service_id')::uuid and s.salon_id=p_salon;
 perform private.notify(p_salon,'pending','Service recorded','An invoice was created. Collect payment separately.');
 return e;
 end; $$;
revoke all on function public.create_service_entry(uuid,uuid,uuid,jsonb,numeric,text,uuid) from public,anon;
grant execute on function public.create_service_entry(uuid,uuid,uuid,jsonb,numeric,text,uuid) to authenticated;

-- 3. CFG03: collect_pending_payments lets an active employee collect outstanding
--    balances on completed salon invoices (same salon only), without widening raw reads.
create or replace function public.record_payment(p_salon uuid,p_entry uuid,p_parts jsonb,p_confirmation text,p_request uuid)
 returns uuid language plpgsql security definer set search_path='' as $$
declare total numeric; received numeric; amount numeric:=0; part jsonb; result uuid; n integer:=0; d date; old_parts jsonb;
 begin
 if private.has_role(p_salon,array['employee']) then
   if not private.employee_active(p_salon) then raise exception 'Active employee required'; end if;
 else
   if not (private.has_role(p_salon,array['owner','manager','receptionist'])
     or private.has_permission(p_salon,auth.uid(),'record_services')) then raise exception 'Not authorized'; end if;
 end if;
 if private.has_role(p_salon,array['employee']) and not exists(
   select 1 from public.service_entries e where e.id=p_entry and e.salon_id=p_salon and e.status='completed'
   and (private.own_employee(e.salon_id,e.employee_id)
     or private.has_permission(p_salon,auth.uid(),'collect_pending_payments'))
 ) then raise exception 'Only your own payments are allowed'; end if;
 if not private.feature_enabled(p_salon,'payments') then raise exception 'The Payments feature is not available for this salon'; end if;
 select (now() at time zone timezone)::date into d from public.salons where id=p_salon for update;
 if p_request is null or p_confirmation is null or length(trim(p_confirmation))=0 then raise exception 'Confirm receipt before recording payment'; end if;
 select service_entry_id into result from public.payments where salon_id=p_salon and request_id=p_request limit 1;
 if found then
 select jsonb_agg(jsonb_build_object('method',p.payment_method,'amount',p.amount) order by p.part) into old_parts from public.payments p where p.salon_id=p_salon and p.request_id=p_request;
 if result<>p_entry or old_parts<>p_parts or exists(select 1 from public.payments where salon_id=p_salon and request_id=p_request and confirmation<>p_confirmation) then raise exception 'Idempotency key reused with different request'; end if;
 return result;
 end if;
 perform private.lock_open_day(p_salon,d);
 select total_amount into total from public.service_entries where salon_id=p_salon and id=p_entry and status='completed' for update;
 if not found then raise exception 'Invalid invoice'; end if;
 if p_parts is null or jsonb_typeof(p_parts)<>'array' or jsonb_array_length(p_parts) not between 1 and 3 then raise exception 'Invalid payment parts'; end if;
 for part in select * from jsonb_array_elements(p_parts) loop
 if (part->>'method') is null or (part->>'method') not in ('cash','upi','card') or (part->>'amount') is null or (part->>'amount')::numeric<=0 or (part->>'amount')::numeric<>round((part->>'amount')::numeric,2) then raise exception 'Invalid payment'; end if;
 amount=amount+(part->>'amount')::numeric;
 end loop;
 select coalesce(sum(p.amount),0) into received from public.payments p where p.salon_id=p_salon and service_entry_id=p_entry;
 if amount>total-received then raise exception 'Payment exceeds outstanding balance'; end if;
 for part in select * from jsonb_array_elements(p_parts) loop
 n=n+1;
 insert into public.payments(salon_id,service_entry_id,amount,payment_method,confirmation,request_id,part)
   values(p_salon,p_entry,(part->>'amount')::numeric,part->>'method',p_confirmation,p_request,n);
 end loop;
 perform private.notify(p_salon,'payment','Payment recorded','Receipt manually confirmed by staff; no provider settlement implied.');
 return p_entry;
 end; $$;
revoke all on function public.record_payment(uuid,uuid,jsonb,text,uuid) from public,anon;
grant execute on function public.record_payment(uuid,uuid,jsonb,text,uuid) to authenticated;

-- Limited projection of same-salon pending invoices for granted collectors.
create function public.employee_pending_invoices(p_salon uuid)
returns table(service_entry_id uuid,customer_name text,employee_name text,service_date date,total_amount numeric,paid_amount numeric,outstanding numeric,service_names text)
language plpgsql stable security definer set search_path='' as $$
begin
 if not private.employee_active(p_salon) then raise exception 'Active employee required'; end if;
 if not private.has_permission(p_salon,auth.uid(),'collect_pending_payments') then raise exception 'Not authorized'; end if;
 if not private.feature_enabled(p_salon,'payments') then return; end if;
 return query
 select e.id, coalesce(c.full_name,''), coalesce(emp.full_name,''), e.service_date, e.total_amount,
   coalesce((select sum(p.amount) from public.payments p where p.salon_id=e.salon_id and p.service_entry_id=e.id),0),
   e.total_amount - coalesce((select sum(p.amount) from public.payments p where p.salon_id=e.salon_id and p.service_entry_id=e.id),0),
   coalesce((select string_agg(i.service_name,' + ' order by i.id) from public.service_entry_items i where i.salon_id=e.salon_id and i.service_entry_id=e.id),'')
 from public.service_entries e
 left join public.customers c on c.salon_id=e.salon_id and c.id=e.customer_id
 left join public.employees emp on emp.salon_id=e.salon_id and emp.id=e.employee_id
 where e.salon_id=p_salon and e.status='completed'
 and e.total_amount > coalesce((select sum(p.amount) from public.payments p where p.salon_id=e.salon_id and p.service_entry_id=e.id),0)
 order by e.service_date desc, e.created_at desc limit 200;
end $$;
revoke all on function public.employee_pending_invoices(uuid) from public,anon;
grant execute on function public.employee_pending_invoices(uuid) to authenticated;

-- 4. CFG06: own history cutoff. Without view_own_history, employees read only
--    today's own transactions (salon local date); owners/managers are unchanged.
drop policy employee_entry_scope on public.service_entries;
create policy employee_entry_scope on public.service_entries as restrictive for select to authenticated using(
 not private.has_role(salon_id,array['employee']) or (private.employee_active(salon_id) and private.own_employee(salon_id,employee_id)
   and (private.has_permission(salon_id,auth.uid(),'view_own_history')
     or service_date = (now() at time zone (select timezone from public.salons where id=salon_id))::date)));
drop policy employee_item_scope on public.service_entry_items;
create policy employee_item_scope on public.service_entry_items as restrictive for select to authenticated using(
 not private.has_role(salon_id,array['employee']) or exists(select 1 from public.service_entries e
   where e.id=service_entry_id and e.salon_id=service_entry_items.salon_id and private.own_employee(e.salon_id,e.employee_id)
   and (private.has_permission(e.salon_id,auth.uid(),'view_own_history')
     or e.service_date = (now() at time zone (select timezone from public.salons where id=e.salon_id))::date)));
drop policy employee_payment_scope on public.payments;
create policy employee_payment_scope on public.payments as restrictive for select to authenticated using(
 not private.has_role(salon_id,array['employee']) or exists(select 1 from public.service_entries e
   where e.id=service_entry_id and e.salon_id=payments.salon_id and private.own_employee(e.salon_id,e.employee_id)
   and (private.has_permission(e.salon_id,auth.uid(),'view_own_history')
     or e.service_date = (now() at time zone (select timezone from public.salons where id=e.salon_id))::date)));

create or replace function public.employee_invoice_customers(p_salon uuid)
returns table(id uuid,salon_id uuid,full_name text,phone text,active boolean)
language plpgsql stable security definer set search_path='' as $$
begin
 if not private.employee_active(p_salon) then raise exception 'Active employee required'; end if;
 return query select c.id,c.salon_id,c.full_name,c.phone,c.active from public.customers c
 where c.salon_id=p_salon and exists(select 1 from public.service_entries e
   where e.customer_id=c.id and e.salon_id=p_salon and private.own_employee(e.salon_id,e.employee_id)
   and (private.has_permission(p_salon,auth.uid(),'view_own_history')
     or e.service_date = (now() at time zone (select s.timezone from public.salons s where s.id=p_salon))::date));
end $$;
revoke all on function public.employee_invoice_customers(uuid) from public,anon;
grant execute on function public.employee_invoice_customers(uuid) to authenticated;

-- 5. CFG05: commission summary only with view_own_commission.
create function public.employee_commission_summary(p_salon uuid,p_from date,p_to date) returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare rate numeric:=0; sales numeric:=0;
begin
 if not private.employee_active(p_salon) then raise exception 'Active employee required'; end if;
 if not private.has_permission(p_salon,auth.uid(),'view_own_commission') then raise exception 'Not authorized'; end if;
 if p_from is null or p_to is null or p_from>p_to then raise exception 'Invalid date range'; end if;
 select e.commission_rate into rate from public.employees e where e.salon_id=p_salon and e.user_id=auth.uid() and e.active;
 select coalesce(sum(e.total_amount),0) into sales from public.service_entries e
 where e.salon_id=p_salon and private.own_employee(e.salon_id,e.employee_id) and e.status='completed'
 and e.service_date between p_from and p_to
 and (private.has_permission(p_salon,auth.uid(),'view_own_history')
   or e.service_date = (now() at time zone (select timezone from public.salons where id=p_salon))::date);
 return jsonb_build_object('rate',coalesce(rate,0),'sales',sales,'commission',round(sales*coalesce(rate,0)/100,2));
end $$;
revoke all on function public.employee_commission_summary(uuid,date,date) from public,anon;
grant execute on function public.employee_commission_summary(uuid,date,date) to authenticated;

-- 6. CFG08: employee correction-request workflow.
create table public.correction_requests (
 id uuid primary key default gen_random_uuid(),
 salon_id uuid not null references public.salons(id) on delete cascade,
 service_entry_id uuid not null,
 requested_by uuid not null default auth.uid() references auth.users(id),
 reason text not null check(length(trim(reason)) between 3 and 500),
 status text not null default 'pending' check(status in ('pending','approved','rejected')),
 reviewed_by uuid references auth.users(id),
 reviewed_at timestamptz,
 review_note text not null default '',
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 unique(salon_id,id),
 foreign key(salon_id,service_entry_id) references public.service_entries(salon_id,id)
);
create index on public.correction_requests(salon_id);
create index on public.correction_requests(requested_by);
alter table public.correction_requests enable row level security;
revoke all on public.correction_requests from public,anon,authenticated;
grant select on public.correction_requests to authenticated;
create policy correction_requests_read on public.correction_requests for select to authenticated using(
 requested_by=auth.uid() or private.has_role(salon_id,array['owner','manager']));
create policy password_requirement_gate on public.correction_requests as restrictive for all to authenticated
using(not public.password_change_required()) with check(not public.password_change_required());
create trigger touch before update on public.correction_requests for each row execute function private.touch();

create function public.request_transaction_correction(p_salon uuid,p_entry uuid,p_reason text) returns uuid
language plpgsql security definer set search_path='' as $$
declare result uuid; e record;
begin
 if not private.employee_active(p_salon) then raise exception 'Active employee required'; end if;
 if not private.has_permission(p_salon,auth.uid(),'request_corrections') then raise exception 'Not authorized'; end if;
 if p_reason is null or length(trim(p_reason))<3 or length(trim(p_reason))>500 then raise exception 'Enter a reason of 3 to 500 characters'; end if;
 select id,employee_id,status into e from public.service_entries where salon_id=p_salon and id=p_entry;
 if not found or not private.own_employee(p_salon,e.employee_id) then raise exception 'Only your own transactions can be corrected'; end if;
 if e.status<>'completed' then raise exception 'Only completed transactions can be corrected'; end if;
 if exists(select 1 from public.correction_requests where salon_id=p_salon and service_entry_id=p_entry and status='pending') then raise exception 'A correction request is already pending for this transaction'; end if;
 insert into public.correction_requests(salon_id,service_entry_id,requested_by,reason)
 values(p_salon,p_entry,auth.uid(),trim(p_reason)) returning id into result;
 insert into public.audit_logs(salon_id,actor_user_id,action,entity_type,entity_id)
 values(p_salon,auth.uid(),'REQUEST_CORRECTION','correction_requests',result);
 perform private.notify(p_salon,'correction','Correction requested',left(trim(p_reason),200));
 return result;
end $$;
revoke all on function public.request_transaction_correction(uuid,uuid,text) from public,anon;
grant execute on function public.request_transaction_correction(uuid,uuid,text) to authenticated;

create function public.review_transaction_correction(p_request uuid,p_approve boolean,p_note text default '') returns void
language plpgsql security definer set search_path='' as $$
declare r record; status_value text;
begin
 if p_approve is null then raise exception 'Specify approve or reject'; end if;
 select * into r from public.correction_requests where id=p_request for update;
 if not found then raise exception 'Request not found'; end if;
 if not private.has_role(r.salon_id,array['owner','manager']) then raise exception 'Not authorized'; end if;
 if r.status<>'pending' then raise exception 'Request already reviewed'; end if;
 status_value := case when p_approve then 'approved' else 'rejected' end;
 update public.correction_requests set status=status_value, reviewed_by=auth.uid(), reviewed_at=now(),
   review_note=left(trim(coalesce(p_note,'')),500) where id=p_request;
 insert into public.audit_logs(salon_id,actor_user_id,action,entity_type,entity_id)
 values(r.salon_id,auth.uid(),case when p_approve then 'APPROVE_CORRECTION' else 'REJECT_CORRECTION' end,'correction_requests',p_request);
 insert into public.notifications(salon_id,recipient_user_id,type,title,message)
 values(r.salon_id,r.requested_by,'correction',
   case when p_approve then 'Correction request approved' else 'Correction request rejected' end,
   left(nullif(trim(coalesce(p_note,'')),''),200));
end $$;
revoke all on function public.review_transaction_correction(uuid,boolean,text) from public,anon;
grant execute on function public.review_transaction_correction(uuid,boolean,text) to authenticated;

-- 7. CFG09: limited team availability projection (no customer identity or notes).
create function public.employee_team_availability(p_salon uuid,p_date date)
returns table(employee_id uuid,employee_name text,start_time time,end_time time,status text)
language plpgsql stable security definer set search_path='' as $$
declare today date;
begin
 if not private.employee_active(p_salon) then raise exception 'Active employee required'; end if;
 if not private.has_permission(p_salon,auth.uid(),'view_other_availability') then raise exception 'Not authorized'; end if;
 select (now() at time zone timezone)::date into today from public.salons where id=p_salon;
 if p_date is null or p_date<today-1 or p_date>today+30 then raise exception 'Invalid date'; end if;
 if not private.feature_enabled(p_salon,'appointments') then return; end if;
 return query select e.id,e.full_name,a.start_time,a.end_time,coalesce(a.status,'Free')
 from public.employees e
 left join public.appointments a on a.salon_id=e.salon_id and a.employee_id=e.id
   and a.appointment_date=p_date and a.status<>'Cancelled'
 where e.salon_id=p_salon and e.active and e.user_id is distinct from auth.uid()
 order by e.full_name,a.start_time;
end $$;
revoke all on function public.employee_team_availability(uuid,date) from public,anon;
grant execute on function public.employee_team_availability(uuid,date) to authenticated;

commit;
