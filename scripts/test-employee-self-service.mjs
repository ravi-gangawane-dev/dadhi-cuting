// Disposable SQL regression tests. No hosted credentials or network calls.
import { fixture } from './rbac-audit/barber-database.mjs';
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
const f = await fixture();
const { db, q, scalar, as, users, a, b, e, c, s, entries, appts, grant } = f;
const results = [];
const create = (employee=e.barberA, discount=0, salon=a, customer=c.barberA, service=s.barberA, request=crypto.randomUUID(), quantity=1) =>
  scalar("select create_service_entry($1,$2,$3,$4,$5,'',$6)", [salon,employee,customer,JSON.stringify([{service_id:service,quantity,unit_price:1}]),discount,request]);
const pay = (entry, amount, request=crypto.randomUUID()) => scalar('select record_payment($1,$2,$3,$4,$5)',[a,entry,JSON.stringify([{method:'cash',amount}]),'Received',request]);
const snapshot = async () => {
  await db.exec('reset role');
  const data={};
  for(const table of ['service_entries','service_entry_items','payments','customers','audit_logs'])
    data[table]=(await q(`select * from ${table} order by id`)).rows;
  await as(users.barberA); return JSON.stringify(data);
};
const denied = async fn => {
  const before=await snapshot();
  await db.exec('savepoint denial');
  let rejected=false;
  try { await fn(); } catch { rejected=true; await db.exec('rollback to savepoint denial'); }
  await db.exec('release savepoint denial');
  assert.ok(rejected,'Expected server rejection');
  assert.equal(await snapshot(),before,'Denied request changed persisted data');
};
async function test(id,name,fn) {
  await db.exec('reset role; begin'); await as(users.barberA);
  try { await fn(); results.push({id,name,status:'PASS'}); }
  catch(e) { results.push({id,name,status:'FAIL',detail:e.message}); }
  finally { await db.exec('rollback'); }
  console.log(results.at(-1));
}
await test('ACT07','Default employee creates own transaction with server prices',async()=>{
  const id=await create(); const row=(await q('select * from service_entries where id=$1',[id])).rows[0];
  assert.equal(row.employee_id,e.barberA); assert.equal(row.created_by,users.barberA); assert.equal(Number(row.total_amount),200);
});
await test('ACT19','Limited customer creation works without raw customer access',async()=>{
  const id=await scalar("select employee_create_customer($1,'New client','9999999999')",[a]);
  assert.ok((await q('select * from employee_customers($1)',[a])).rows.some(r=>r.id===id));
  assert.equal(await scalar('select count(*) from customers'),0);
});
await test('ACT20','Customer projection has no notes, gender or financial aggregates',async()=>{
  const rows=(await q('select * from employee_customers($1)',[a])).rows;
  assert.equal(rows.length,2); assert.deepEqual(Object.keys(rows[0]).sort(),['active','full_name','id','phone','salon_id']);
  await denied(()=>scalar("select employee_create_customer($1,'Denied','')",[b]));
  await denied(()=>q('select * from employee_customers($1)',[b]));
});
await test('ACT15','Own partial/full payment and replay preserve exact balance',async()=>{
  const id=await create(), request=crypto.randomUUID();
  await pay(id,70,request); await pay(id,70,request);
  assert.equal(Number(await scalar('select sum(amount) from payments where service_entry_id=$1',[id])),70);
  await denied(()=>pay(id,131)); await pay(id,130);
  assert.equal(Number(await scalar('select sum(amount) from payments where service_entry_id=$1',[id])),200);
  await denied(()=>pay(id,1));
});
await test('ACT17','Discount denied by default and with record_services grant',async()=>{
  await denied(()=>create(e.barberA,10)); await grant('record_services'); await denied(()=>create(e.barberA,10));
});
await test('POS02','Colleague assignment denied even with all financial grants',async()=>{
  await denied(()=>create(e.barberB)); await grant('record_services'); await denied(()=>create(e.barberB));
});
await test('POS04','Own request replay stable; altered payload rejected',async()=>{
  const request=crypto.randomUUID(), id=await create(e.barberA,0,a,c.barberA,s.barberA,request);
  assert.equal(await create(e.barberA,0,a,c.barberA,s.barberA,request),id);
  await denied(()=>create(e.barberB,0,a,c.barberA,s.barberA,request));
});
await test('ISOLATION','Granted employee cannot read/pay colleague or foreign invoices',async()=>{
  await grant('record_services');
  assert.deepEqual((await q('select id from service_entries')).rows.map(r=>r.id),[entries.barberA]);
  assert.equal(await scalar('select count(*) from service_entry_items'),1);
  assert.equal(await scalar('select count(*) from payments'),1);
  await denied(()=>pay(entries.barberB,10)); await denied(()=>pay(entries.barberC,10));
  await denied(()=>create(e.barberC,0,b,c.barberC,s.barberC));
  await denied(()=>create(e.barberA,0,a,c.barberC));
  await denied(()=>create(e.barberA,0,a,c.barberA,s.barberC));
  const report=await scalar('select report_summary($1,current_date,current_date)',[a]);
  assert.equal(report.revenue,200); assert.equal(report.employees.length,1);
});
await test('APPOINTMENTS','Appointment grant stays scoped to assigned employee',async()=>{
  await grant('manage_appointments');
  assert.deepEqual((await q('select id from appointments')).rows.map(r=>r.id),[appts.barberA]);
  assert.equal((await q("update appointments set notes='Allowed own note' where id=$1 returning id",[appts.barberA])).rows.length,1);
  assert.equal((await q("update appointments set notes='Denied' where id=$1 returning id",[appts.barberB])).rows.length,0);
  await grant('manage_appointments',false);
  assert.equal((await q("update appointments set notes='Denied revoked' where id=$1 returning id",[appts.barberA])).rows.length,0);
});
await test('CUSTOMER-GRANTS','Existing broad grants cannot expose private customer notes',async()=>{
  await grant('manage_customers'); await grant('record_services');
  assert.equal(await scalar('select count(*) from customers'),0);
  assert.equal((await q('select * from employee_customers($1)',[a])).rows.length,2);
});
await test('ARCHIVED','Archived employee loses own operations and granted access',async()=>{
  await grant('record_services'); await as(users.ownerA); await q('update employees set active=false where id=$1',[e.barberA]); await as(users.barberA);
  await denied(()=>create()); await denied(()=>pay(entries.barberA,1));
  await denied(()=>q('select * from employee_customers($1)',[a]));
  assert.equal(await scalar('select count(*) from service_entries'),0);
});
await test('SUSPENDED','Suspended membership loses default operations',async()=>{
  await as(users.ownerA); await q('select set_member_active($1,$2,false)',[a,users.barberA]); await as(users.barberA);
  await denied(()=>create()); assert.equal(await scalar('select count(*) from service_entries'),0);
});
await test('CAPABILITIES','Own/owner capability readback and revoke retain only role defaults',async()=>{
  await grant('record_services');
  assert.equal(await scalar('select count(*) from salon_permissions'),1);
  await as(users.barberB); assert.equal(await scalar('select count(*) from salon_permissions'),0);
  await as(users.ownerA); assert.equal(await scalar('select count(*) from salon_permissions where user_id=$1',[users.barberA]),1);
  await grant('record_services',false); await create(); await denied(()=>create(e.barberB));
});
await test('EXISTING-GRANTS','Catalog and expense grants still enable/revoke their existing operations',async()=>{
  assert.equal((await q('update services set price=201 where id=$1 returning id',[s.barberA])).rows.length,0);
  await grant('manage_services');
  assert.equal((await q('update services set price=201 where id=$1 returning id',[s.barberA])).rows.length,1);
  await grant('manage_services',false);
  assert.equal((await q('update services set price=202 where id=$1 returning id',[s.barberA])).rows.length,0);
  await grant('manage_expenses');
  assert.equal((await q('update expenses set amount=51 where salon_id=$1 returning id',[a])).rows.length,1);
  await grant('manage_expenses',false);
  assert.equal((await q('update expenses set amount=52 where salon_id=$1 returning id',[a])).rows.length,0);
});
await test('DASH03','Two transactions with five units aggregate as two visits',async()=>{
  // Existing own entry has one unit; add four to get two transactions/five units.
  await create(e.barberA,0,a,c.barberA,s.barberA,crypto.randomUUID(),4);
  const r=await scalar('select report_summary($1,current_date,current_date)',[a]);
  assert.equal(r.visits,2); assert.equal(r.services,5);
});
await test('STAFF','Owner and manager retain assignment, discount and payment authority',async()=>{
  for(const user of [users.ownerA,users.managerA]) {
    await as(user); const id=await create(e.barberB,20); await pay(id,180);
    assert.equal(Number(await scalar('select total_amount from service_entries where id=$1',[id])),180);
  }
});
await test('FEATURES','Disabled services and customers reject writes',async()=>{
  await db.exec('reset role'); await q("update feature_flags set platform_enabled=false where key in ('services','customers')"); await as(users.barberA);
  await denied(()=>create()); await denied(()=>scalar("select employee_create_customer($1,'Denied','')",[a]));
});
await test('PRIVILEGES','Anonymous callers cannot invoke customer RPCs',async()=>{
  await db.exec('set role anon');
  await db.exec('savepoint anonymous');
  await assert.rejects(()=>q('select * from employee_customers($1)',[a]));
  await db.exec('rollback to savepoint anonymous');
  await assert.rejects(()=>q("select employee_create_customer($1,'Denied','')",[a]));
});
await db.close();
const out=process.env.EMPLOYEE_EVIDENCE_DIR ?? 'docs/rbac-audit/barber/evidence/partial-20261222'; mkdirSync(out,{recursive:true});
writeFileSync(`${out}/database-results.json`,JSON.stringify({scope:'Disposable PGlite SQL with synthetic identities; no deployed Auth/API verification',results},null,2));
console.log(`${results.filter(r=>r.status==='PASS').length}/${results.length} passed`);
process.exitCode=results.some(r=>r.status==='FAIL')?1:0;
