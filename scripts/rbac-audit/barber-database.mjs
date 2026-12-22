// Offline migration audit only. No network, hosted credentials or production data.
import { PGlite } from '@electric-sql/pglite';
import { readFileSync, readdirSync, mkdirSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
export const out = 'docs/rbac-audit/barber/evidence/sanitized-logs';
mkdirSync(out, { recursive: true });
export async function fixture() {
  const db = new PGlite();
  // Reuse the exact synthetic Auth/Storage bootstrap of the existing DB harness.
  const existing = readFileSync('scripts/test-database.mjs', 'utf8');
  const bootstrap = existing.match(/await db\.exec\(`([\s\S]*?)`\);/)[1];
  await db.exec(bootstrap);
  for (const file of readdirSync('supabase/migrations').filter(f => f.endsWith('.sql')).sort())
    await db.exec(readFileSync('supabase/migrations/' + file, 'utf8'));
  const q = (sql, args = []) => db.query(sql, args);
  const scalar = async (sql, args = []) => Object.values((await q(sql, args)).rows[0] ?? {})[0];
  const as = async user => { await db.exec('reset role'); await q("select set_config('request.jwt.claim.sub',$1,false)", [user]); await db.exec('set role authenticated'); };
  const users = Object.fromEntries(['ownerA','managerA','barberA','barberB','ownerB','barberC'].map((name,i) => [name, `10000000-0000-0000-0000-${String(i+1).padStart(12,'0')}`]));
  for (const [name,id] of Object.entries(users)) await q('insert into auth.users(id,email) values($1,$2)', [id, name.toLowerCase() + '@example.test']);
  const a = await scalar('select public.provision_salon($1,$2)', [users.ownerA,'Synthetic Salon A']);
  const b = await scalar('select public.provision_salon($1,$2)', [users.ownerB,'Synthetic Salon B']);
  for (const [name, salon, role] of [['managerA',a,'manager'],['barberA',a,'employee'],['barberB',a,'employee'],['barberC',b,'employee']])
    await q('insert into public.salon_members(salon_id,user_id,role) values($1,$2,$3)', [salon,users[name],role]);
  const e = {}, c = {}, s = {}, entries = {}, appts = {};
  for (const [name,salon,owner] of [['barberA',a,users.ownerA],['barberB',a,users.ownerA],['barberC',b,users.ownerB]]) {
    await as(owner);
    e[name] = await scalar('insert into employees(salon_id,full_name,commission_rate) values($1,$2,10) returning id',[salon,name]);
    await db.exec('reset role');
    await q('update employees set user_id=$1 where id=$2',[users[name],e[name]]);
    await as(owner);
    c[name] = await scalar('insert into customers(salon_id,full_name,notes) values($1,$2,$3) returning id',[salon,'Synthetic '+name,'Synthetic private note']);
    s[name] = await scalar('insert into services(salon_id,name,price,duration_minutes) values($1,$2,200,30) returning id',[salon,'Synthetic '+name]);
    entries[name] = await scalar('select create_service_entry($1,$2,$3,$4,0,\'\',$5)', [salon,e[name],c[name],JSON.stringify([{service_id:s[name],quantity:1}]),crypto.randomUUID()]);
    appts[name] = await scalar("insert into appointments(salon_id,customer_id,employee_id,appointment_date,start_time,end_time) values($1,$2,$3,current_date,'10:00','10:30') returning id",[salon,c[name],e[name]]);
  }
  await as(users.ownerA);
  await scalar('select record_payment($1,$2,$3,$4,$5)',[a,entries.barberA,JSON.stringify([{method:'cash',amount:200}]),'Synthetic receipt',crypto.randomUUID()]);
  await q("insert into expenses(salon_id,amount,expense_date,description,payment_method) values($1,50,current_date,'Synthetic expense','cash')",[a]);
  await q("insert into services(salon_id,name,price,duration_minutes,active) values($1,'Synthetic archived',99,20,false)",[a]);
  const grant = async (permission,enabled=true) => { await as(users.ownerA); await q('select set_member_permission($1,$2,$3,$4)',[a,users.barberA,permission,enabled]); await as(users.barberA); };
  await as(users.barberA);
  return { db,q,scalar,as,users,a,b,e,c,s,entries,appts,grant };
}

if (process.argv[1]?.replaceAll('\\','/').endsWith('/barber-database.mjs')) {
 const f = await fixture();
 const {db,q,scalar,as,users,a,b,e,c,s,entries,appts,grant} = f;
 const results = [];
 // Every case rolls back. Denial tests also compare privileged before/after snapshots.
 const snapshot = async () => {
   await db.exec('reset role');
   const tables = ['salons','salon_members','employees','customers','services','service_entries','service_entry_items','payments','appointments','expenses','salon_permissions','audit_logs'];
   const data = {};
   for (const t of tables) data[t] = (await q(`select * from public.${t} order by to_jsonb(${t})::text`)).rows;
   await as(users.barberA);
   return JSON.stringify(data);
 };
 const test = async (id,name,fn) => {
   await db.exec('reset role; begin'); await as(users.barberA);
   try { const detail = await fn(); results.push({id,name,status:'PASS',detail:detail ?? 'Assertion satisfied'}); }
   catch(err) { results.push({id,name,status:'FAIL',detail:err.message}); }
   finally { await db.exec('rollback'); }
   console.log(results.at(-1).status, id, name);
 };
 const deny = async (sql,args=[]) => {
   const before = await snapshot();
   await db.exec('savepoint denied_operation');
   let rejected=false, count=0;
   try { count=(await q(sql,args)).rows.length; } catch { rejected=true; await db.exec('rollback to savepoint denied_operation'); }
   await db.exec('release savepoint denied_operation');
   assert.ok(rejected || count===0, 'Unauthorized statement returned changed/visible rows');
   assert.equal(await snapshot(),before,'Denied operation changed persisted fixture data');
 };
 const create = (employee=e.barberA, discount=0, salon=a, service=s.barberA, request=crypto.randomUUID()) => scalar('select create_service_entry($1,$2,null,$3,$4,\'\',$5)',[salon,employee,JSON.stringify([{service_id:service,quantity:1,unit_price:1}]),discount,request]);
 await test('DB01','Default employee reads only own employee record',async()=>assert.deepEqual((await q('select id from employees')).rows.map(r=>r.id),[e.barberA]));
 await test('DB02','Default employee reads only own transactions and invoice items',async()=>{ assert.deepEqual((await q('select id from service_entries')).rows.map(r=>r.id),[entries.barberA]); assert.equal(Number(await scalar('select count(*) from service_entry_items')),1); });
 await test('DB03','Default employee reads assigned appointments only',async()=>assert.deepEqual((await q('select id from appointments')).rows.map(r=>r.id),[appts.barberA]));
 await test('DB04','Own performance RPC excludes other employees and expenses',async()=>{const r=await scalar('select report_summary($1,current_date,current_date)',[a]);assert.equal(r.revenue,200);assert.equal(r.expenses,0);assert.equal(r.employees.length,1);assert.equal(r.employees[0].employee_id,e.barberA);return r;});
 await test('DB05','Employee reads own salon business details',async()=>assert.deepEqual((await q('select id from salons')).rows.map(r=>r.id),[a]));
 await test('DB06','Employee reads active catalog and categories',async()=>{assert.equal(Number(await scalar('select count(*) from services where active')),2);assert.ok(Number(await scalar('select count(*) from service_categories where active'))>0);});
 await test('DB07','Employee can create own transaction by default',async()=>{await create();});
 await test('DB08','Employee can create customer by default',async()=>{await q("insert into customers(salon_id,full_name) values($1,'Synthetic new') returning id",[a]);});
 await test('DB09','Employee can select existing customer by default',async()=>assert.ok(Number(await scalar('select count(*) from customers'))>0,'No customers visible'));
 await test('DB10','Employee can read own recorded payments',async()=>assert.equal(Number(await scalar('select count(*) from payments where service_entry_id=$1',[entries.barberA])),1));
 await test('DB11','Employee can record own transaction payment by default',async()=>{await as(users.ownerA);const id=await create();await as(users.barberA);await scalar('select record_payment($1,$2,$3,$4,$5)',[a,id,JSON.stringify([{method:'cash',amount:10}]),'Synthetic receipt',crypto.randomUUID()]);});
 await test('DB12','Paid personal invoice has zero outstanding in performance response',async()=>{const r=await scalar('select report_summary($1,current_date,current_date)',[a]);assert.equal(r.outstanding,0);});
 const denials = [
 ['DB13','Cannot change own role',"select set_member_role($1,$2,'manager')",[a,users.barberA]],
 ['DB14','Cannot grant own capabilities',"select set_member_permission($1,$2,'record_services',true)",[a,users.barberA]],
 ['DB15','Cannot edit master service price','update services set price=1 where id=$1 returning id',[s.barberA]],
 ['DB16','Cannot create service',"insert into services(salon_id,name,price,duration_minutes) values($1,'Denied',1,1) returning id",[a]],
 ['DB17','Cannot delete service','delete from services where id=$1 returning id',[s.barberA]],
 ['DB18','Cannot delete customers','delete from customers where id=$1 returning id',[c.barberA]],
 ['DB19','Cannot edit transaction amount','update service_entries set total_amount=1 where id=$1 returning id',[entries.barberA]],
 ['DB20','Cannot delete transaction','delete from service_entries where id=$1 returning id',[entries.barberA]],
 ['DB21','Cannot cancel transaction',"select void_service_entry($1,$2,'Synthetic attempt')",[a,entries.barberB]],
 ['DB22','Cannot refund or reverse payment',"select void_payment($1,(select id from payments limit 1),'Synthetic attempt')",[a]],
 ['DB23','Cannot manage employee','update employees set commission_rate=99 where id=$1 returning id',[e.barberA]],
 ['DB24','Cannot manage salon settings',"update salons set name='Denied' where id=$1 returning id",[a]],
 ['DB25','Cannot write expense',"insert into expenses(salon_id,amount,expense_date,description,payment_method) values($1,1,current_date,'Denied','cash') returning id",[a]],
 ['DB26','Cannot edit assigned appointment by default',"update appointments set notes='Denied' where id=$1 returning id",[appts.barberA]],
 ['DB27','Cannot move transaction ownership','update service_entries set employee_id=$1 where id=$2 returning id',[e.barberB,entries.barberA]],
 ];
 for (const [id,name,sql,args] of denials) await test(id,name,()=>deny(sql,args));
 await test('DB28','Restricted financial and audit records hidden by default',async()=>{for(const t of ['expenses','daily_closings','audit_logs'])assert.equal(Number(await scalar(`select count(*) from ${t}`)),0,t);});
 await test('DB29','Own permitted personal information can be updated',async()=>{await q("insert into user_profiles(id,full_name) values($1,'Synthetic profile') on conflict(id) do update set full_name=excluded.full_name",[users.barberA]);assert.equal(await scalar('select full_name from user_profiles where id=$1',[users.barberA]),'Synthetic profile');});
 await test('DB30','Granted record_services still excludes other employee transactions',async()=>{await grant('record_services');assert.equal(Number(await scalar('select count(*) from service_entries')),1);});
 await test('DB31','Granted record_services cannot attribute entry to another employee',async()=>{await grant('record_services');await deny('select create_service_entry($1,$2,null,$3,0,\'\',$4)',[a,e.barberB,JSON.stringify([{service_id:s.barberA,quantity:1}]),crypto.randomUUID()]);});
 await test('DB32','Granted record_services cannot apply unauthorized discount',async()=>{await grant('record_services');await deny('select create_service_entry($1,$2,null,$3,199,\'\',$4)',[a,e.barberA,JSON.stringify([{service_id:s.barberA,quantity:1}]),crypto.randomUUID()]);});
 await test('DB33','Granted record_services cannot collect another employee invoice',async()=>{await grant('record_services');await deny('select record_payment($1,$2,$3,$4,$5)',[a,entries.barberB,JSON.stringify([{method:'cash',amount:10}]),'Synthetic attempt',crypto.randomUUID()]);});
 await test('DB34','Granted record_services report remains personal',async()=>{await grant('record_services');const r=await scalar('select report_summary($1,current_date,current_date)',[a]);assert.equal(r.revenue,200);});
 await test('DB35','Granted record_services does not expose unrestricted customer notes',async()=>{await grant('record_services');assert.equal(Number(await scalar("select count(*) from customers where notes<>''")),0);});
 await test('DB36','Granted appointment management remains assigned-only',async()=>{await grant('manage_appointments');assert.equal(Number(await scalar('select count(*) from appointments')),1);});
 await test('DB37','Granted appointment management cannot edit another employee appointment',async()=>{await grant('manage_appointments');await deny("update appointments set notes='Denied' where id=$1 returning id",[appts.barberB]);});
 await test('DB38','Granted own creation is server-priced and retry-idempotent',async()=>{await grant('record_services');const req=crypto.randomUUID();const id=await create(e.barberA,0,a,s.barberA,req);assert.equal(await create(e.barberA,0,a,s.barberA,req),id);assert.equal(Number(await scalar('select total_amount from service_entries where id=$1',[id])),200);assert.equal(await scalar('select created_by from service_entries where id=$1',[id]),users.barberA);});
 await test('DB39','All five capabilities persist, revoke immediately and emit audit records',async()=>{for(const key of ['record_services','manage_customers','manage_appointments','manage_services','manage_expenses']){await grant(key);await db.exec('reset role');assert.equal(await scalar('select granted from salon_permissions where salon_id=$1 and user_id=$2 and permission=$3',[a,users.barberA,key]),true);await grant(key,false);await db.exec('reset role');assert.equal(Number(await scalar('select count(*) from salon_permissions where user_id=$1 and permission=$2',[users.barberA,key])),0);assert.equal(Number(await scalar('select count(*) from audit_logs where entity_id=$1 and action in ($2,$3)',[users.barberA,'GRANT_'+key,'REVOKE_'+key])),2);}await as(users.barberA);await deny('select create_service_entry($1,$2,null,$3,0,\'\',$4)',[a,e.barberA,JSON.stringify([{service_id:s.barberA,quantity:1}]),crypto.randomUUID()]);});
 await test('DB40','Owner can read saved capability settings',async()=>{await grant('record_services');await as(users.ownerA);assert.equal((await q('select * from salon_permissions where salon_id=$1',[a])).rows.length,1);});
 await test('DB41','Employee can read own capability settings',async()=>{await grant('record_services');assert.equal((await q('select * from salon_permissions where user_id=$1',[users.barberA])).rows.length,1);});
 await test('DB42','Cross-salon reads stay isolated even with all capabilities',async()=>{for(const key of ['record_services','manage_customers','manage_appointments','manage_services','manage_expenses'])await grant(key);for(const t of ['employees','customers','service_entries','service_entry_items','payments','appointments','expenses','daily_closings','services'])assert.equal(Number(await scalar(`select count(*) from ${t} where salon_id=$1`,[b])),0,t);const r=await scalar('select report_summary($1,current_date,current_date)',[b]);assert.equal(r.revenue,0);assert.equal(r.employees.length,0);});
 await test('DB43','Cross-salon transaction and mixed-tenant ownership rejected',async()=>{await grant('record_services');await deny('select create_service_entry($1,$2,null,$3,0,\'\',$4)',[b,e.barberC,JSON.stringify([{service_id:s.barberC,quantity:1}]),crypto.randomUUID()]);await deny('select create_service_entry($1,$2,null,$3,0,\'\',$4)',[a,e.barberC,JSON.stringify([{service_id:s.barberA,quantity:1}]),crypto.randomUUID()]);});
 await test('DB44','Suspended membership loses data access and capabilities',async()=>{await grant('record_services');await as(users.ownerA);await q('select set_member_active($1,$2,false)',[a,users.barberA]);await as(users.barberA);assert.equal(Number(await scalar('select count(*) from service_entries')),0);await deny('select create_service_entry($1,$2,null,$3,0,\'\',$4)',[a,e.barberA,JSON.stringify([{service_id:s.barberA,quantity:1}]),crypto.randomUUID()]);});
 await test('DB45','Archived employee cannot create using record_services grant',async()=>{await grant('record_services');await as(users.ownerA);await q('update employees set active=false where id=$1',[e.barberA]);await as(users.barberA);await deny('select create_service_entry($1,$2,null,$3,0,\'\',$4)',[a,e.barberB,JSON.stringify([{service_id:s.barberA,quantity:1}]),crypto.randomUUID()]);});
 await test('DB46','Inactive service excluded from employee catalog response',async()=>assert.equal(Number(await scalar('select count(*) from services where not active')),0));
 await test('DB47','Own commission field visible by default (observational baseline)',async()=>assert.equal(Number(await scalar('select commission_rate from employees where id=$1',[e.barberA])),10));
 await test('DB48','All public application tables have RLS enabled',async()=>{await db.exec('reset role');assert.equal((await q("select relname from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relkind='r' and not relrowsecurity")).rows.length,0);});
 await test('DB49','Cross-salon appointment, profile and customer updates do not persist',async()=>{await grant('manage_appointments');await grant('manage_customers');await deny("update appointments set notes='Denied' where id=$1 returning id",[appts.barberC]);await deny("update customers set notes='Denied' where id=$1 returning id",[c.barberC]);await deny("update user_profiles set full_name='Denied' where id=$1 returning id",[users.ownerB]);});
 await test('DB50','Revocation removes each added read/write domain',async()=>{for(const key of ['record_services','manage_customers','manage_appointments','manage_services','manage_expenses'])await grant(key);for(const key of ['record_services','manage_customers','manage_appointments','manage_services','manage_expenses'])await grant(key,false);assert.equal(Number(await scalar('select count(*) from service_entries')),1);assert.equal(Number(await scalar('select count(*) from customers')),0);assert.equal(Number(await scalar('select count(*) from appointments')),1);await deny('update services set price=1 where id=$1 returning id',[s.barberA]);await deny("insert into expenses(salon_id,amount,expense_date,description,payment_method) values($1,1,current_date,'Denied','cash') returning id",[a]);});
 await test('DB51','Employee cannot provision a salon or suspend another member',async()=>{await deny("select create_my_salon('Denied')");await deny('select set_member_active($1,$2,false)',[a,users.barberB]);});
 writeFileSync(`${out}/database-results.json`, JSON.stringify({scope:'Offline PGlite migration tests; synthetic identity claims, not Supabase authentication', results},null,2));
 // Save real RLS-filtered fixture responses for browser interception, without Auth secrets.
 await as(users.barberA);
 const browserData={};
 for(const t of ['salons','salon_members','user_profiles','employees','customers','services','service_categories','service_entries','service_entry_items','payments','expenses','expense_categories','daily_closings','appointments','notifications'])browserData[t]=(await q(`select * from ${t}`)).rows;
 browserData.report=await scalar('select report_summary($1,current_date,current_date)',[a]);
 browserData.ids={salon:a,otherSalon:b,user:users.barberA,ownEmployee:e.barberA,otherEmployee:e.barberB,ownEntry:entries.barberA,otherEntry:entries.barberB,foreignEntry:entries.barberC};
 writeFileSync(`${out}/browser-fixture.json`,JSON.stringify(browserData,null,2));
 await grant('record_services');
 const grantedData={...browserData};
 for(const t of ['customers','service_entries','service_entry_items','payments'])grantedData[t]=(await q(`select * from ${t}`)).rows;
 grantedData.report=await scalar('select report_summary($1,current_date,current_date)',[a]);
 writeFileSync(`${out}/browser-granted-fixture.json`,JSON.stringify(grantedData,null,2));
 await db.close();
 console.log(JSON.stringify({passed:results.filter(r=>r.status==='PASS').length,failed:results.filter(r=>r.status==='FAIL').length}));
 process.exitCode=results.some(r=>r.status==='FAIL')?1:0;
}
