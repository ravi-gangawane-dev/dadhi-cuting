-- Employee self-service: authenticated ownership is enforced before UI access.
begin;
create function private.employee_active(s uuid) returns boolean
language sql stable security definer set search_path='' as $$
 select private.has_role(s,array['employee']) and
   (select count(*)=1 from public.employees where salon_id=s and user_id=auth.uid() and active);
$$;
revoke all on function private.employee_active(uuid) from public,anon;
grant execute on function private.employee_active(uuid) to authenticated;

create or replace function private.has_permission(s uuid,u uuid,k text) returns boolean
language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.salon_permissions p
 join public.salon_members m on m.salon_id=p.salon_id and m.user_id=p.user_id
 where p.salon_id=s and p.user_id=u and p.permission=k and p.granted and m.active and m.role<>'owner'
 and (m.role<>'employee' or (select count(*)=1 from public.employees e where e.salon_id=s and e.user_id=u and e.active)));
$$;
grant select on public.salon_permissions to authenticated;
drop policy salon_permissions_read on public.salon_permissions;
create policy salon_permissions_read on public.salon_permissions for select to authenticated using(
 private.has_role(salon_id,array['owner']) or
 (user_id=auth.uid() and private.has_role(salon_id,array['manager','receptionist','employee','accountant'])));

-- Permissive policies OR together: prevent existing grants widening employee scope.
drop policy perm_read_entries on public.service_entries;
create policy perm_read_entries on public.service_entries for select to authenticated using(not private.has_role(salon_id,array['employee']) and (private.has_permission(salon_id,auth.uid(),'record_services')));
drop policy perm_read_items on public.service_entry_items;
create policy perm_read_items on public.service_entry_items for select to authenticated using(not private.has_role(salon_id,array['employee']) and (private.has_permission(salon_id,auth.uid(),'record_services')));
drop policy perm_read_payments on public.payments;
create policy perm_read_payments on public.payments for select to authenticated using(not private.has_role(salon_id,array['employee']) and (private.has_permission(salon_id,auth.uid(),'record_services')));
drop policy perm_read_customers on public.customers;
create policy perm_read_customers on public.customers for select to authenticated using(not private.has_role(salon_id,array['employee']) and (private.has_permission(salon_id,auth.uid(),'record_services') or private.has_permission(salon_id,auth.uid(),'manage_customers')));
drop policy perm_read_appointments on public.appointments;
create policy perm_read_appointments on public.appointments for select to authenticated using(not private.has_role(salon_id,array['employee']) and (private.has_permission(salon_id,auth.uid(),'manage_appointments')));

create policy own_payments on public.payments for select to authenticated using(
 exists(select 1 from public.service_entries e where e.id=service_entry_id
 and e.salon_id=payments.salon_id and private.own_employee(e.salon_id,e.employee_id)));
-- Restrictive policies also cover any other permissive grant paths.
create policy employee_entry_scope on public.service_entries as restrictive for select to authenticated using(
 not private.has_role(salon_id,array['employee']) or (private.employee_active(salon_id) and private.own_employee(salon_id,employee_id)));
create policy employee_item_scope on public.service_entry_items as restrictive for select to authenticated using(
 not private.has_role(salon_id,array['employee']) or exists(select 1 from public.service_entries e where e.id=service_entry_id and e.salon_id=service_entry_items.salon_id and private.own_employee(e.salon_id,e.employee_id)));
create policy employee_payment_scope on public.payments as restrictive for select to authenticated using(
 not private.has_role(salon_id,array['employee']) or exists(select 1 from public.service_entries e where e.id=service_entry_id and e.salon_id=payments.salon_id and private.own_employee(e.salon_id,e.employee_id)));
create policy employee_appointment_scope on public.appointments as restrictive for all to authenticated using(
 not private.has_role(salon_id,array['employee']) or (private.employee_active(salon_id) and private.own_employee(salon_id,employee_id))) with check(
 not private.has_role(salon_id,array['employee']) or (private.employee_active(salon_id) and private.own_employee(salon_id,employee_id)));
create policy employee_customer_scope on public.customers as restrictive for all to authenticated
 using(not private.has_role(salon_id,array['employee'])) with check(not private.has_role(salon_id,array['employee']));

-- Limited customer projection: no notes, gender or other staff's spending data.
create function public.employee_customers(p_salon uuid,p_offset integer default 0)
returns table(id uuid,salon_id uuid,full_name text,phone text,active boolean)
language plpgsql stable security definer set search_path='' as $$
begin
 if not private.employee_active(p_salon) then raise exception 'Active employee required'; end if;
 if not private.feature_enabled(p_salon,'customers') then return; end if;
 if p_offset is null or p_offset<0 then raise exception 'Invalid offset'; end if;
 return query select c.id,c.salon_id,c.full_name,c.phone,c.active from public.customers c
 where c.salon_id=p_salon and (c.active or exists(select 1 from public.service_entries e where e.customer_id=c.id and private.own_employee(e.salon_id,e.employee_id)))
 order by c.id limit 500 offset p_offset;
end $$;
create function public.employee_create_customer(p_salon uuid,p_name text,p_phone text)
returns uuid language plpgsql security definer set search_path='' as $$
declare result uuid;
begin
 if not private.employee_active(p_salon) then raise exception 'Active employee required'; end if;
 if not private.feature_enabled(p_salon,'customers') then raise exception 'Customers feature unavailable'; end if;
 if p_name is null or length(trim(p_name)) not between 1 and 120 or p_phone is null or length(p_phone)>30 then raise exception 'Invalid customer'; end if;
 insert into public.customers(salon_id,full_name,phone) values(p_salon,trim(p_name),trim(p_phone)) returning id into result;
 return result;
end $$;
revoke all on function public.employee_customers(uuid,integer),public.employee_create_customer(uuid,text,text) from public,anon;
grant execute on function public.employee_customers(uuid,integer),public.employee_create_customer(uuid,text,text) to authenticated;

create or replace function public.create_service_entry(p_salon uuid,p_employee uuid,p_customer uuid,p_items jsonb,p_discount numeric,p_notes text,p_request uuid)
 returns uuid language plpgsql security definer set search_path='' as $$
 declare e uuid; d date; item jsonb; price numeric; subtotal numeric:=0; qty integer; payload jsonb; old_payload jsonb;
 begin
 if private.has_role(p_salon,array['employee']) then
   if not private.employee_active(p_salon) then raise exception 'Active employee required'; end if;
 else
   if not (private.has_role(p_salon,array['owner','manager','receptionist'])
     or private.has_permission(p_salon,auth.uid(),'record_services')) then raise exception 'Not authorized'; end if;
 end if;
 if private.has_role(p_salon,array['employee']) then
   if not private.own_employee(p_salon,p_employee) then raise exception 'Only your own transactions are allowed'; end if;
   if p_discount is distinct from 0 then raise exception 'Employee discounts are not allowed'; end if;
   select id into p_employee from public.employees where salon_id=p_salon and user_id=auth.uid() and active;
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
   select 1 from public.service_entries e where e.id=p_entry and e.salon_id=p_salon
   and private.own_employee(e.salon_id,e.employee_id)
 ) then raise exception 'Only your own payments are allowed'; end if;
 if not private.feature_enabled(p_salon,'payments') then raise exception 'The Payments feature is not available for this salon'; end if;
 select (now() at time zone timezone)::date into d from public.salons where id=p_salon for update;
 if p_request is null or p_confirmation is null or length(trim(p_confirmation))=0 then raise exception 'Confirm receipt before recording payment'; end if;
 select service_entry_id into result from public.payments where salon_id=p_salon and request_id=p_request limit 1;
 if found then
 select jsonb_agg(jsonb_build_object('method',p.payment_method,'amount',p.amount) order by p.part) into old_parts from public.payments p where p.salon_id=p_salon and request_id=p_request;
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

commit;
