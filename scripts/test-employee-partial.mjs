// Local authorization and functional regressions for the 39 PARTIAL assessments; never contacts hosted services.
import { fixture } from './rbac-audit/barber-database.mjs';
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
const { db,q,scalar,as,users,a,b,e,c,s,entries,appts,grant } = await fixture();
const results=[];
async function test(id,assessments,fn) {
  await db.exec('reset role; begin'); await as(users.barberA);
  try { await fn(); results.push({id,assessments,status:'PASS'}); }
  catch(error) { results.push({id,assessments,status:'FAIL',detail:error.message}); }
  finally { await db.exec('rollback'); }
  console.log(results.at(-1));
}
async function rejects(fn) {
  await db.exec('savepoint expected_denial');
  let failed=false;
  try { await fn(); } catch { failed=true; }
  await db.exec('rollback to savepoint expected_denial; release savepoint expected_denial');
  assert.ok(failed,'Expected rejection');
}
async function snapshot() {
  await db.exec('reset role');
  const data={};
  for(const t of ['service_entries','service_entry_items','payments','customers','appointments','services','expenses','salon_permissions','salon_members','audit_logs'])
    data[t]=(await q(`select * from ${t} order by to_jsonb(${t})::text`)).rows;
  await as(users.barberA);
  return JSON.stringify(data);
}
async function denied(fn) {
  const before=await snapshot();
  await db.exec('savepoint denied_persist');
  let rejected=false;
  try { await fn(); } catch { rejected=true; await db.exec('rollback to savepoint denied_persist'); }
  await db.exec('release savepoint denied_persist');
  if(!rejected) throw new Error('Expected server rejection (not a no-op)');
  assert.equal(await snapshot(),before,'Denied request changed persisted data');
}
async function noRows(sql,args=[],message='Expected zero affected rows') {
  const before=await snapshot();
  const rows=(await q(sql,args)).rows;
  assert.equal(rows.length,0,message);
  assert.equal(await snapshot(),before,'Denied request changed persisted data');
}
const create=(employee=e.barberA, opts={})=>scalar('select create_service_entry($1,$2,$3,$4,$5,$6,$7)',[
  opts.salon??a, employee, opts.customer===undefined?null:opts.customer,
  JSON.stringify([{service_id:opts.service??s.barberA,quantity:opts.quantity??1}]),
  opts.discount??0, opts.notes??'', opts.request??crypto.randomUUID()
]);
const pay=(entry,amount,opts={})=>scalar('select record_payment($1,$2,$3,$4,$5)',[
  opts.salon??a, entry, JSON.stringify([{method:opts.method??'cash',amount}]), opts.confirmation??'Received', opts.request??crypto.randomUUID()
]);
const ALL_GRANTS=['record_services','manage_customers','manage_appointments','manage_services','manage_expenses'];

await test('catalog',['ACT23'],async()=>{
  assert.equal(await scalar('select count(*) from services where not active'),0);
  await as(users.ownerA);
  await q('update services set active=false where id=$1',[s.barberA]);
  await as(users.barberA);
  assert.equal(await scalar('select count(*) from services where id=$1',[s.barberA]),0);
  assert.equal(await scalar('select service_name from service_entry_items where service_entry_id=$1',[entries.barberA]),'Synthetic barberA');
  assert.equal(Number(await scalar('select unit_price from service_entry_items where service_entry_id=$1',[entries.barberA])),200);
  await rejects(create);
  await as(users.ownerA);
  assert.ok(await scalar('select count(*) from services where not active'));
  // Owner can still archive/restore; old invoice snapshot stays readable.
  assert.equal((await q('update services set active=true where id=$1 returning id',[s.barberA])).rows.length,1);
  assert.equal((await q('update services set active=false where id=$1 returning id',[s.barberA])).rows.length,1);
});

await test('appointment-assignment',['ACT33','ACT34','CFG04'],async()=>{
  assert.equal((await q("update appointments set start_time='11:00',end_time='11:30' where id=$1 returning id",[appts.barberA])).rows.length,0);
  assert.equal((await q("update appointments set status='Done' where id=$1 returning id",[appts.barberA])).rows.length,0);
  await grant('manage_appointments');
  assert.deepEqual((await q('select id from appointments')).rows.map(r=>r.id),[appts.barberA]);
  assert.equal((await q("update appointments set start_time='11:00',end_time='11:30' where id=$1 returning id",[appts.barberA])).rows.length,1);
  assert.equal((await q("update appointments set status='Done' where id=$1 returning id",[appts.barberA])).rows.length,1);
  assert.equal((await q("update appointments set notes='Own note' where id=$1 returning id",[appts.barberA])).rows.length,1);
  await rejects(()=>q('update appointments set employee_id=$1 where id=$2',[e.barberB,appts.barberA]));
  assert.equal((await q("update appointments set notes='not allowed' where id=$1 returning id",[appts.barberB])).rows.length,0);
  assert.equal((await q("update appointments set notes='foreign' where id=$1 returning id",[appts.barberC])).rows.length,0);
  // Booking is scoped to the caller; assigning a colleague is rejected.
  const own=await scalar("insert into appointments(salon_id,customer_id,employee_id,appointment_date,start_time,end_time) values($1,$2,$3,current_date,'12:00','12:30') returning id",[a,c.barberA,e.barberA]);
  assert.ok(own);
  await rejects(()=>q("insert into appointments(salon_id,customer_id,employee_id,appointment_date,start_time,end_time) values($1,$2,$3,current_date,'13:00','13:30')",[a,c.barberA,e.barberB]));
  await grant('manage_appointments',false);
  assert.equal((await q("update appointments set notes='revoked' where id=$1 returning id",[appts.barberA])).rows.length,0);
  assert.equal((await q("update appointments set status='Cancelled' where id=$1 returning id",[appts.barberA])).rows.length,0);
  assert.deepEqual((await q('select id from appointments')).rows.map(r=>r.id).sort(),[appts.barberA,own].sort());
});

await test('appointments-granted-persist',['ACT33','ACT34','CFG04','ISO01','SES09'],async()=>{
  await grant('manage_appointments');
  const before=await snapshot();
  await denied(()=>pay(entries.barberB,10));
  await db.exec('savepoint expected_update');
  let changed=false;
  try {
    changed=(await q("update appointments set notes='colleague' where id=$1 returning id",[appts.barberB])).rows.length>0;
  } catch { changed=true; await db.exec('rollback to savepoint expected_update'); }
  await db.exec('release savepoint expected_update');
  assert.equal(changed,false,'Colleague appointment must not change');
  assert.equal(await snapshot(),before);
  // Foreign salon appointment stays hidden; reassignment is rejected by the database.
  await noRows("update appointments set notes='foreign' where id=$1 returning id",[appts.barberC]);
  await rejects(()=>q("update appointments set employee_id=$1 where id=$2",[e.barberB,appts.barberA]));
  assert.equal(await snapshot(),before);
});

await test('password-protected-state',['SES03'],async()=>{
  await db.exec('reset role');
  await q("update auth.users set raw_app_meta_data=jsonb_build_object('must_change_password',true,'password_reset_nonce','first'),encrypted_password='synthetic-initial' where id=$1",[users.barberA]);
  await as(users.barberA);
  assert.equal(await scalar('select password_change_required()'),true);
  await rejects(create);
  await rejects(()=>q('select * from employee_customers($1)',[a]));
  assert.equal(await scalar('select count(*) from service_entries'),0);
  await rejects(()=>q('update private.password_requirements set required=false where user_id=$1',[users.barberA]));
  await rejects(()=>scalar("select set_member_permission($1,$2,'record_services',true)",[a,users.barberA]));
  await db.exec('reset role');
  await q("update auth.users set raw_user_meta_data='{\"must_change_password\":false}' where id=$1",[users.barberA]);
  await as(users.barberA);
  assert.equal(await scalar('select password_change_required()'),true);
  await db.exec('reset role');
  await q("update auth.users set encrypted_password='synthetic-new' where id=$1",[users.barberA]);
  await as(users.barberA);
  assert.equal(await scalar('select password_change_required()'),false);
  assert.ok(await create());
  await db.exec('reset role');
  await q("update auth.users set raw_app_meta_data=jsonb_build_object('must_change_password',true,'password_reset_nonce','second'),encrypted_password='synthetic-reset' where id=$1",[users.barberA]);
  await as(users.barberA);
  assert.equal(await scalar('select password_change_required()'),true);
  await rejects(create);
});

await test('own-profile-and-salon',['ACT05','SAL01'],async()=>{
  await q("insert into user_profiles(id,full_name,phone) values($1,'Employee','9999999999') on conflict(id) do nothing",[users.barberA]);
  assert.equal((await q("update user_profiles set full_name='Updated employee' where id=$1 returning id",[users.barberA])).rows.length,1);
  assert.equal(await scalar('select full_name from user_profiles where id=$1',[users.barberA]),'Updated employee');
  assert.equal((await q('select full_name from user_profiles where id=$1',[users.barberB])).rows.length,0);
  assert.equal((await q("update user_profiles set full_name='Denied' where id=$1 returning id",[users.barberB])).rows.length,0);
  await rejects(()=>q("insert into user_profiles(id,full_name) values($1,'Denied')",[users.barberB]));
  // Read-only business information: salon row readable, writes denied, admin tables hidden.
  assert.equal((await q('select id from salons')).rows.length,1);
  assert.equal(await scalar('select name from salons where id=$1',[a]),'Synthetic Salon A');
  assert.equal((await q("update salons set name='Denied' where id=$1 returning id",[a])).rows.length,0);
  assert.equal((await q("update salons set opening_hours='{}' where id=$1 returning id",[a])).rows.length,0);
  assert.equal(Number(await scalar('select count(*) from audit_logs')),0);
});

await test('report-dates',['ACT27','DASH07','DASH08','DASH10'],async()=>{
  const today=await scalar('select report_summary($1,current_date,current_date)',[a]);
  const yesterday=await scalar('select report_summary($1,current_date-1,current_date-1)',[a]);
  assert.equal(today.revenue,200); assert.equal(today.visits,1); assert.equal(today.services,1);
  assert.equal(today.outstanding,0);
  assert.equal(yesterday.revenue,0); assert.equal(yesterday.visits,0); assert.equal(yesterday.services,0);
  assert.equal(today.methods.cash,200); assert.deepEqual(yesterday.methods,{});
  assert.deepEqual(today.chart.map(r=>r.label),[await scalar('select current_date::text')]);
  // Transaction count stays distinct from service units with multiple units per invoice.
  await create(e.barberA,{quantity:3});
  const multi=await scalar('select report_summary($1,current_date,current_date)',[a]);
  assert.equal(multi.revenue,800);
  assert.equal(multi.visits,2);
  assert.equal(multi.services,4);
  assert.equal(multi.employees.length,1);
  assert.equal(multi.employees[0].employee_id,e.barberA);
});

await test('report-grant-isolation',['ACT28','ACT29','ACT39','DASH07','DASH08','DASH14','ISO01'],async()=>{
  // record_services alone: own revenue, own staff row, no salon expenses.
  await grant('record_services');
  const own=await scalar('select report_summary($1,current_date,current_date)',[a]);
  assert.equal(own.revenue,200);
  assert.equal(own.employees.length,1);
  assert.equal(own.employees[0].employee_id,e.barberA);
  assert.deepEqual(own.topServices.map(r=>r.name),['Synthetic barberA']);
  assert.equal(own.methods.cash,200);
  assert.equal(own.expenses,0);
  // Additional broad grants must not widen revenue, staff or service aggregates.
  for(const key of ALL_GRANTS) await grant(key);
  const broad=await scalar('select report_summary($1,current_date,current_date)',[a]);
  assert.equal(broad.revenue,200);
  assert.equal(broad.visits,1);
  assert.equal(broad.employees.length,1);
  assert.equal(broad.employees[0].employee_id,e.barberA);
  assert.deepEqual(broad.topServices.map(r=>r.name),['Synthetic barberA']);
  assert.equal(broad.methods.cash,200);
  const foreign=await scalar('select report_summary($1,current_date,current_date)',[b]);
  assert.equal(foreign.revenue,0);
  assert.equal(foreign.visits,0);
  assert.equal(foreign.employees.length,0);
  assert.equal(foreign.outstanding,0);
});

await test('grants-individually',['ACT09','ACT14','ACT18','ACT21','ACT28','ACT29','ACT39','DASH05','DASH12','DASH13','DASH14','ISO01'],async()=>{
  // record_services alone: own rows only, no raw customers, own report.
  await grant('record_services');
  assert.deepEqual((await q('select id from service_entries')).rows.map(r=>r.id),[entries.barberA]);
  assert.equal(await scalar('select count(*) from service_entry_items'),1);
  assert.equal(await scalar('select count(*) from payments'),1);
  assert.equal(await scalar('select count(*) from customers'),0);
  assert.equal((await q('select * from employee_customers($1)',[a])).rows.length,2);
  await rejects(()=>q('select * from employee_customers($1)',[b]));
  assert.equal((await q('select id from service_entries where id=$1',[entries.barberB])).rows.length,0);
  assert.equal((await q('select id from payments where service_entry_id=$1',[entries.barberB])).rows.length,0);
  await grant('record_services',false);
  // manage_customers alone: still no raw customer rows or private notes.
  await grant('manage_customers');
  assert.equal(await scalar('select count(*) from customers'),0);
  assert.equal((await q('select notes from customers limit 1')).rows.length,0);
  assert.equal((await q('select * from employee_customers($1)',[a])).rows.length,2);
  assert.equal(Number(await scalar('select count(*) from employee_customers($1) where full_name like $2',[a,'%Synthetic%'])),2);
  await grant('manage_customers',false);
  // manage_services alone: active catalog edit yes; foreign/category management no.
  assert.equal((await q('update services set price=201 where id=$1 returning id',[s.barberA])).rows.length,0);
  await grant('manage_services');
  assert.equal((await q('update services set price=201 where id=$1 returning id',[s.barberA])).rows.length,1);
  await noRows('update services set price=1 where id=$1 returning id',[s.barberC]);
  await grant('manage_services',false);
  assert.equal((await q('update services set price=202 where id=$1 returning id',[s.barberA])).rows.length,0);
  // manage_expenses alone: own-salon expense writes only; revoked afterward.
  assert.equal(await scalar('select count(*) from expenses'),0);
  await grant('manage_expenses');
  const exp=await scalar("insert into expenses(salon_id,amount,expense_date,description,payment_method) values($1,25,current_date,'Grant expense','cash') returning id",[a]);
  assert.ok(exp);
  await rejects(()=>q("insert into expenses(salon_id,amount,expense_date,description,payment_method) values($1,25,current_date,'Foreign','cash')",[b]));
  assert.equal((await q('update expenses set amount=30 where id=$1 returning id',[exp])).rows.length,1);
  assert.equal(Number(await scalar('select count(*) from expenses where salon_id=$1',[b])),0);
  await grant('manage_expenses',false);
  assert.equal(await scalar('select count(*) from expenses'),0);
  assert.equal((await q('update expenses set amount=31 where id=$1 returning id',[exp])).rows.length,0);
  // manage_appointments handled by dedicated tests; combined grants by grant-isolation.
});

await test('grant-isolation',['ACT09','ACT14','ACT18','ACT21','ACT28','ACT29','ACT39','DASH05','DASH12','DASH14','ISO01','SES09'],async()=>{
  for(const key of ALL_GRANTS) await grant(key);
  assert.deepEqual((await q('select id from service_entries')).rows.map(r=>r.id),[entries.barberA]);
  assert.equal(await scalar('select count(*) from payments'),1);
  assert.equal(await scalar('select count(*) from customers'),0);
  assert.deepEqual(Object.keys((await q('select * from employee_customers($1)',[a])).rows[0]).sort(),['active','full_name','id','phone','salon_id']);
  assert.equal((await scalar('select report_summary($1,current_date,current_date)',[a])).revenue,200);
  assert.equal((await scalar('select report_summary($1,current_date,current_date)',[b])).revenue,0);
  await denied(()=>pay(entries.barberB,10));
  await denied(()=>pay(entries.barberC,10));
  await denied(()=>create(e.barberB));
  await denied(()=>create(e.barberC,{salon:b}));
  await rejects(()=>q('select set_member_role($1,$2,$3)',[a,users.barberA,'owner']));
  await rejects(()=>q('select set_member_permission($1,$2,$3,true)',[a,users.barberA,'record_services']));
  await rejects(()=>q('select set_member_active($1,$2,false)',[a,users.barberB]));
});

await test('customer-lookup-bounds',['ACT20','ACT21'],async()=>{
  for(const key of ALL_GRANTS) await grant(key);
  const rows=(await q('select * from employee_customers($1)',[a])).rows;
  assert.equal(rows.length,2);
  assert.deepEqual(Object.keys(rows[0]).sort(),['active','full_name','id','phone','salon_id']);
  assert.ok(rows.every(r=>r.full_name && 'phone' in r && !('notes' in r) && !('gender' in r)));
  await rejects(()=>q('select * from employee_customers($1,-1)',[a]));
  await rejects(()=>q('select * from employee_customers($1)',[b]));
  const search=(await q("select * from employee_search_customers($1,'',0)",[a])).rows;
  assert.deepEqual(Object.keys(search[0]).sort(),['active','full_name','id','phone','salon_id']);
  assert.ok(search.length<=50);
  assert.equal((await q("select * from employee_search_customers($1,'barberA',0)",[a])).rows.length,1);
  assert.equal((await q("select * from employee_search_customers($1,'private',0)",[a])).rows.length,0);
  await rejects(()=>q("select * from employee_search_customers($1,'x',-1)",[a]));
  await rejects(()=>q("select * from employee_search_customers($1,$2,0)",[a,'x'.repeat(101)]));
  const invoice=(await q('select * from employee_invoice_customers($1)',[a])).rows;
  assert.deepEqual(invoice.map(r=>r.id),[c.barberA]);
  // Archived customer hidden from lookup but historical invoice customer remains.
  await as(users.ownerA);
  await q('update customers set active=false where id=$1',[c.barberB]);
  await as(users.barberA);
  assert.equal((await q('select * from employee_search_customers($1, $2, 0)',[a,'barberB'])).rows.length,0);
  await noRows("update customers set notes='Tampered' where id=$1 returning id",[c.barberA]);
  await as(users.ownerA);
  assert.equal(await scalar('select notes from customers where id=$1',[c.barberA]),'Synthetic private note');
  await as(users.barberA);
});

await test('archived-suspended-all-grants',['SES05','SES09','ISO01'],async()=>{
  for(const key of ALL_GRANTS) await grant(key);
  await as(users.ownerA);
  await q('update employees set active=false where id=$1',[e.barberA]);
  await as(users.barberA);
  assert.equal(await scalar('select count(*) from service_entries'),0);
  assert.equal(await scalar('select count(*) from payments'),0);
  assert.equal(await scalar('select count(*) from appointments'),0);
  await rejects(create); await rejects(()=>pay(entries.barberA,10));
  await rejects(()=>q('select * from employee_customers($1)',[a]));
  await rejects(()=>q("select employee_create_customer($1,'Denied','')",[a]));
  await noRows("update services set price=1 where id=$1 returning id",[s.barberA]);
  await rejects(()=>q("insert into expenses(salon_id,amount,expense_date,description,payment_method) values($1,1,current_date,'Denied','cash')",[a]));
  await noRows("update appointments set notes='Denied' where id=$1 returning id",[appts.barberA]);
  const archived=await scalar('select report_summary($1,current_date,current_date)',[a]);
  assert.equal(archived.revenue,0); assert.equal(archived.employees.length,0);
  // Restore employee, then suspend the membership instead.
  await as(users.ownerA);
  await q('update employees set active=true where id=$1',[e.barberA]);
  await q('select set_member_active($1,$2,false)',[a,users.barberA]);
  await as(users.barberA);
  assert.equal(await scalar('select count(*) from service_entries'),0);
  assert.equal(await scalar('select count(*) from salon_permissions'),0);
  await rejects(create);
  await rejects(()=>q('select * from employee_customers($1)',[a]));
  await noRows("update services set price=1 where id=$1 returning id",[s.barberA]);
  await noRows("update appointments set notes='Denied' where id=$1 returning id",[appts.barberA]);
});

await test('staff-role-preservation',['ACT07','ACT15','ACT23'],async()=>{
  // Add a receptionist and an accountant to the same salon for regression checks.
  await db.exec('reset role');
  const rid='10000000-0000-0000-0000-000000000091', aid='10000000-0000-0000-0000-000000000092';
  await q("insert into auth.users(id,email) values($1,'receptionist@example.test'),($2,'accountant@example.test')",[rid,aid]);
  await q("insert into salon_members(salon_id,user_id,role) values($1,$2,'receptionist'),($1,$3,'accountant')",[a,rid,aid]);
  await as(rid);
  const entry=await create(e.barberB,{discount:20,customer:c.barberB});
  const paid=await pay(entry,180);
  assert.ok(paid);
  assert.equal(Number(await scalar('select total_amount from service_entries where id=$1',[entry])),180);
  assert.ok(Number(await scalar('select count(*) from service_entries'))>=2);
  assert.ok(Number(await scalar('select count(*) from payments'))>=2);
  assert.ok(Number(await scalar('select count(*) from customers'))>=2);
  await noRows("update salons set name='Denied' where id=$1 returning id",[a]);
  await rejects(()=>q('select set_member_role($1,$2,$3)',[a,users.barberA,'manager']));
  await rejects(()=>q("insert into employees(salon_id,full_name) values($1,'Denied')",[a]));
  await as(aid);
  assert.ok(Number(await scalar('select count(*) from service_entries'))>=2);
  assert.ok(Number(await scalar('select count(*) from payments'))>=2);
  assert.ok(Number(await scalar('select count(*) from expenses'))>=1);
  assert.ok(Number(await scalar('select count(*) from employees'))>=2);
  assert.ok(Number(await scalar('select count(*) from customers'))>=2);
  const all=await scalar('select report_summary($1,current_date,current_date)',[a]);
  assert.equal(all.revenue,580); // salon A: barberA 200 + barberB 200 + receptionist entry 180
  assert.ok(all.employees.length>=2);
  await rejects(create);
  await rejects(()=>pay(entry,10));
  await noRows('update expenses set amount=99 where salon_id=$1 returning id',[a]);
  await rejects(()=>q("insert into expenses(salon_id,amount,expense_date,description,payment_method) values($1,1,current_date,'Denied','cash')",[a]));
  await rejects(()=>q('select set_member_role($1,$2,$3)',[a,users.barberA,'manager']));
  await noRows("update salons set name='Denied' where id=$1 returning id",[a]);
});

await test('dashboard-refresh-isolation',['DASH05','DASH07','DASH08','DASH10','DASH11','DASH12'],async()=>{
  for(const key of ALL_GRANTS) await grant(key);
  const before=await scalar('select report_summary($1,current_date,current_date)',[a]);
  assert.equal(before.revenue,200);
  // Another employee's new paid entry never changes the caller's summary or recent rows.
  await as(users.ownerA);
  const other=await create(e.barberB,{customer:c.barberB,service:s.barberB});
  assert.ok(other);
  await as(users.barberA);
  const afterColleague=await scalar('select report_summary($1,current_date,current_date)',[a]);
  assert.equal(afterColleague.revenue,200);
  assert.equal(afterColleague.visits,1);
  assert.equal(await scalar('select count(*) from service_entries'),1);
  // Own new entry and payment refresh the summary, chart, methods and outstanding.
  const own=await create(e.barberA,{quantity:2});
  assert.ok(own);
  const afterOwn=await scalar('select report_summary($1,current_date,current_date)',[a]);
  assert.equal(afterOwn.revenue,600);
  assert.equal(afterOwn.visits,2);
  assert.equal(afterOwn.services,3);
  assert.equal(afterOwn.outstanding,400);
  assert.equal(afterOwn.methods.cash,200);
  await pay(own,150);
  const afterPay=await scalar('select report_summary($1,current_date,current_date)',[a]);
  assert.equal(afterPay.revenue,600);
  assert.equal(afterPay.outstanding,250);
  assert.equal(afterPay.methods.cash,350);
  // Commission visibility: own employee row only; configuration remains excluded.
  const emp=(await q('select id,commission_rate from employees')).rows;
  assert.equal(emp.length,1);
  assert.equal(emp[0].id,e.barberA);
  assert.equal(Number(emp[0].commission_rate),10);
});

await test('privilege-escalation-denied',['ACT36','ACT37','SES09'],async()=>{
  for(const key of ALL_GRANTS) await grant(key);
  await rejects(()=>q('select set_member_role($1,$2,$3)',[a,users.barberA,'owner']));
  await rejects(()=>q('select set_member_role($1,$2,$3)',[a,users.barberA,'manager']));
  await rejects(()=>q('select set_member_permission($1,$2,$3,true)',[a,users.barberA,'manage_expenses']));
  await rejects(()=>q('select set_member_permission($1,$2,$3,false)',[a,users.barberB,'record_services']));
  await rejects(()=>q('select set_member_active($1,$2,false)',[a,users.barberB]));
  await rejects(()=>q("select create_my_salon('Denied')"));
  await rejects(()=>q("insert into salon_permissions(salon_id,user_id,permission,granted) values($1,$2,'manage_expenses',true)",[a,users.barberA]));
  await rejects(()=>q('update salon_permissions set granted=false where user_id=$1',[users.barberA]));
  await rejects(()=>q('delete from salon_permissions where user_id=$1',[users.barberA]));
  await noRows("update salons set name='Denied' where id=$1 returning id",[a]);
  await noRows("update employees set commission_rate=99 where id=$1 returning id",[e.barberA]);
  await rejects(()=>q("insert into employees(salon_id,full_name) values($1,'Denied')",[a]));
  await rejects(()=>q('delete from employees where id=$1',[e.barberA]));
  await noRows("update user_profiles set full_name='Denied' where id=$1 returning id",[users.barberB]);
  assert.equal(Number(await scalar('select count(*) from customers')),0);
  assert.equal((await q('select id from audit_logs')).rows.length,0);
});
await db.close();
const out='docs/rbac-audit/barber/evidence/partial-20261222';
mkdirSync(out,{recursive:true});
writeFileSync(`${out}/partial-database-results.json`,JSON.stringify({scope:'Disposable PGlite SQL with synthetic identities; password transitions simulated through trusted database writes, not real Supabase Auth; no hosted HTTP/RLS verification',results},null,2));
console.log(`${results.filter(r=>r.status==='PASS').length}/${results.length} passed`);
process.exitCode=results.some(r=>r.status==='FAIL')?1:0;
