import { fixture, out } from './barber-database.mjs';
import { writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const {db,q,scalar,as,users,a,b,e,c,s,entries,appts,grant}=await fixture();
const results=[];
async function test(id,name,fn){await db.exec('reset role; begin');await as(users.barberA);try{await fn();results.push({id,name,status:'PASS'});}catch(e){results.push({id,name,status:'FAIL',detail:e.message});}finally{await db.exec('rollback');}console.log(results.at(-1).status,id,name);}
const cases=[
 ['CAP01','manage_customers','customers',c.barberA,"update customers set notes='Synthetic granted edit' where id=$1 returning id"],
 ['CAP02','manage_services','services',s.barberA,'update services set price=201 where id=$1 returning id'],
 ['CAP03','manage_appointments','appointments',appts.barberA,"update appointments set notes='Synthetic granted edit' where id=$1 returning id"],
 ];
for(const [id,key,table,row,sql]of cases)await test(id,key+' enables then revokes write access',async()=>{
 assert.equal((await q(sql,[row])).rows.length,0);await grant(key);assert.equal((await q(sql,[row])).rows.length,1);await grant(key,false);await db.exec('reset role');const before=(await q(`select * from ${table} where id=$1`,[row])).rows;await as(users.barberA);assert.equal((await q(sql,[row])).rows.length,0);await db.exec('reset role');assert.deepEqual((await q(`select * from ${table} where id=$1`,[row])).rows,before);
});
await test('CAP04','manage_expenses enables then revokes expense updates',async()=>{await db.exec('reset role');const row=await scalar('select id from expenses where salon_id=$1',[a]);await as(users.barberA);const sql='update expenses set amount=51 where id=$1 returning id';assert.equal((await q(sql,[row])).rows.length,0);await grant('manage_expenses');assert.equal((await q(sql,[row])).rows.length,1);await grant('manage_expenses',false);assert.equal((await q(sql,[row])).rows.length,0);await db.exec('reset role');assert.equal(Number(await scalar('select amount from expenses where id=$1',[row])),51);});
await test('CAP05','Member role changes are enforced on subsequent database queries',async()=>{await as(users.ownerA);await q("select set_member_role($1,$2,'manager')",[a,users.barberA]);await as(users.barberA);assert.equal(Number(await scalar('select count(*) from service_entries')),2);await as(users.ownerA);await q("select set_member_role($1,$2,'employee')",[a,users.barberA]);await as(users.barberA);assert.equal(Number(await scalar('select count(*) from service_entries')),1);});
await test('CAP06','Anonymous role cannot read business records',async()=>{await db.exec('reset role; set role anon; savepoint denied');let denied=false;try{await q('select * from service_entries');}catch{denied=true;await db.exec('rollback to savepoint denied');}assert.equal(denied,true);});
await test('CAP07','Employee cannot upload or read cross-salon storage metadata',async()=>{await db.exec('reset role');await q("insert into storage.objects(bucket_id,name) values('salon-private',$1)",[b+'/services/synthetic.png']);await as(users.barberA);assert.equal(Number(await scalar('select count(*) from storage.objects')),0);await db.exec('savepoint denied');let denied=false;try{await q("insert into storage.objects(bucket_id,name) values('salon-private',$1)",[a+'/services/denied.png']);}catch{denied=true;await db.exec('rollback to savepoint denied');}assert.ok(denied);await db.exec('reset role');assert.equal(Number(await scalar('select count(*) from storage.objects where name=$1',[a+'/services/denied.png'])),0);});
await test('CAP08','Employee cannot reverse a known valid own payment',async()=>{
 await as(users.ownerA);const payment=await scalar('select id from payments where service_entry_id=$1',[entries.barberA]);assert.ok(payment);
 const before=(await q('select * from payments where id=$1',[payment])).rows;
 await as(users.barberA);await db.exec('savepoint denied');let denied=false;
 try{await q("select void_payment($1,$2,'Synthetic attempt')",[a,payment]);}catch{denied=true;await db.exec('rollback to savepoint denied');}
 assert.ok(denied);await as(users.ownerA);assert.deepEqual((await q('select * from payments where id=$1',[payment])).rows,before);
});
await test('CAP09','Granted employee cannot collect foreign salon invoice',async()=>{
 await grant('record_services');await db.exec('reset role');const before=(await q('select * from payments order by id')).rows;
 for(const salon of [a,b]){await as(users.barberA);await db.exec('savepoint denied');let denied=false;try{await q('select record_payment($1,$2,$3,$4,$5)',[salon,entries.barberC,JSON.stringify([{method:'cash',amount:10}]),'Synthetic attempt',crypto.randomUUID()]);}catch{denied=true;await db.exec('rollback to savepoint denied');}assert.ok(denied);await db.exec('release savepoint denied');}
 await db.exec('reset role');assert.deepEqual((await q('select * from payments order by id')).rows,before);
});
writeFileSync(`${out}/capability-results.json`,JSON.stringify({scope:'Offline migration tests; synthetic SQL identities, no real Auth',results},null,2));
await db.close();
process.exitCode=results.some(r=>r.status==='FAIL')?1:0;
