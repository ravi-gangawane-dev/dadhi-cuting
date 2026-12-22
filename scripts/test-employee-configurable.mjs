// Disposable SQL regressions for the eight configurable employee options (CFG01/02/03/05/06/07/08/09).
// No hosted credentials or network calls.
import { fixture } from './rbac-audit/barber-database.mjs';
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';

const { db, q, scalar, as, users, a, b, e, c, s, entries, grant } = await fixture();
const results = [];

const create = (employee = e.barberA, discount = 0, salon = a, customer = c.barberA, service = s.barberA, request = crypto.randomUUID()) =>
  scalar("select create_service_entry($1,$2,$3,$4,$5,'',$6)", [
    salon, employee, customer, JSON.stringify([{ service_id: service, quantity: 1 }]), discount, request,
  ]);
const pay = (entry, amount, salon = a, request = crypto.randomUUID()) =>
  scalar('select record_payment($1,$2,$3,$4,$5)', [
    salon, entry, JSON.stringify([{ method: 'cash', amount }]), 'Received', request,
  ]);
const setLimit = (limit, user = users.barberA, salon = a) =>
  scalar('select set_member_permission_limit($1,$2,$3,$4)', [salon, user, 'max_discount', limit]);

const currentUser = async () =>
  (await q("select current_setting('request.jwt.claim.sub',true) as sub")).rows[0]?.sub ?? '';
const snapshot = async () => {
  const prior = await currentUser();
  await db.exec('reset role');
  const data = {};
  for (const table of [
    'salon_permissions', 'service_entries', 'service_entry_items', 'payments', 'correction_requests',
    'audit_logs', 'notifications', 'employees', 'customers',
  ]) data[table] = (await q(`select * from public.${table} order by to_jsonb(${table})::text`)).rows;
  if (prior) await as(prior);
  return JSON.stringify(data);
};
const denied = async (fn) => {
  const before = await snapshot();
  await db.exec('savepoint denial');
  let rejected = false;
  try { await fn(); } catch { rejected = true; await db.exec('rollback to savepoint denial'); }
  await db.exec('release savepoint denial');
  assert.ok(rejected, 'Expected server rejection');
  assert.equal(await snapshot(), before, 'Denied request changed persisted data');
};
const rejects = async (fn) => {
  await db.exec('savepoint expected_denial');
  let failed = false;
  try { await fn(); } catch { failed = true; }
  await db.exec('rollback to savepoint expected_denial; release savepoint expected_denial');
  assert.ok(failed, 'Expected rejection');
};

async function test(id, name, fn) {
  await db.exec('reset role; begin'); await as(users.barberA);
  try { await fn(); results.push({ id, name, status: 'PASS' }); }
  catch (error) { results.push({ id, name, status: 'FAIL', detail: error.message }); }
  finally { await db.exec('rollback'); }
  console.log(results.at(-1));
}

await test('CFG01-CFG02', 'Discounts need apply_discounts and stay within the owner-set maximum', async () => {
  await denied(() => create(e.barberA, 10));
  await grant('record_services');
  await denied(() => create(e.barberA, 10));
  await grant('apply_discounts');
  await denied(() => create(e.barberA, 10));
  await denied(() => setLimit(50));
  await as(users.ownerA);
  await denied(() => setLimit(-1));
  await denied(() => setLimit(12.345));
  await setLimit(50);
  await as(users.barberA);
  assert.equal(Number(await scalar("select limit_value from salon_permissions where user_id=$1 and permission='max_discount'", [users.barberA])), 50);
  await denied(() => create(e.barberA, 51));
  const id = await create(e.barberA, 30);
  const row = (await q('select subtotal,discount_amount,total_amount from service_entries where id=$1', [id])).rows[0];
  assert.equal(Number(row.subtotal), 200);
  assert.equal(Number(row.discount_amount), 30);
  assert.equal(Number(row.total_amount), 170);
  await as(users.ownerA);
  assert.ok(Number(await scalar("select count(*) from audit_logs where entity_id=$1 and action in ('GRANT_apply_discounts','SET_max_discount')", [users.barberA])) >= 2);
  await setLimit(null);
  await as(users.barberA);
  await denied(() => create(e.barberA, 10));
  await grant('apply_discounts', false);
  await denied(() => create(e.barberA, 10));
});

await test('CFG03', 'Collect pending payments is a separate same-salon grant with a limited projection', async () => {
  await rejects(() => q('select * from employee_pending_invoices($1)', [a]));
  await denied(() => pay(entries.barberB, 50));
  await grant('record_services');
  await denied(() => pay(entries.barberB, 50));
  await grant('collect_pending_payments');
  const rows = (await q('select * from employee_pending_invoices($1)', [a])).rows;
  const row = rows.find((r) => r.service_entry_id === entries.barberB);
  assert.ok(row, 'Colleague pending invoice is listed');
  assert.equal(Number(row.outstanding), 200);
  assert.deepEqual(Object.keys(row).sort(), [
    'customer_name', 'employee_name', 'outstanding', 'paid_amount', 'service_date', 'service_entry_id',
    'service_names', 'total_amount',
  ]);
  await rejects(() => q('select * from employee_pending_invoices($1)', [b]));
  await pay(entries.barberB, 50);
  await db.exec('reset role');
  assert.equal(Number(await scalar('select sum(amount) from payments where service_entry_id=$1', [entries.barberB])), 50);
  await as(users.barberA);
  await denied(() => pay(entries.barberC, 50));
  await denied(() => pay(entries.barberC, 50, b));
  await grant('collect_pending_payments', false);
  await denied(() => pay(entries.barberB, 10));
});

await test('CFG05', 'Own commission summary needs view_own_commission and stays personal', async () => {
  await rejects(() => scalar('select employee_commission_summary($1,current_date,current_date)', [a]));
  await grant('view_own_commission');
  const c1 = await scalar('select employee_commission_summary($1,current_date,current_date)', [a]);
  assert.equal(Number(c1.rate), 10);
  assert.equal(Number(c1.sales), 200);
  assert.equal(Number(c1.commission), 20);
  await rejects(() => scalar('select employee_commission_summary($1,current_date,current_date)', [b]));
  await rejects(() => scalar('select employee_commission_summary($1,current_date-1,current_date-2)', [a]));
  await grant('view_own_commission', false);
  await rejects(() => scalar('select employee_commission_summary($1,current_date,current_date)', [a]));
});

await test('CFG06', 'Own history cutoff hides earlier own transactions until view_own_history is granted', async () => {
  await db.exec('reset role');
  const past = await scalar(
    "insert into service_entries(salon_id,employee_id,customer_id,service_date,subtotal,total_amount,request_id,request_payload,created_by) values($1,$2,$3,current_date-5,111,111,gen_random_uuid(),'{}',$4) returning id",
    [a, e.barberA, c.barberA, users.ownerA],
  );
  await q("insert into service_entry_items(salon_id,service_entry_id,service_id,service_name,quantity,unit_price) values($1,$2,$3,'Past service',1,111)", [a, past, s.barberA]);
  await as(users.barberA);
  assert.equal(Number(await scalar('select count(*) from service_entries')), 1);
  assert.equal(Number(await scalar('select count(*) from service_entries where id=$1', [past])), 0);
  assert.equal(Number(await scalar('select count(*) from service_entry_items where service_entry_id=$1', [past])), 0);
  const hidden = await scalar('select report_summary($1,current_date-10,current_date)', [a]);
  assert.equal(Number(hidden.revenue), 200);
  await grant('view_own_history');
  assert.equal(Number(await scalar('select count(*) from service_entries')), 2);
  assert.equal(Number(await scalar('select count(*) from service_entry_items where service_entry_id=$1', [past])), 1);
  const shown = await scalar('select report_summary($1,current_date-10,current_date)', [a]);
  assert.equal(Number(shown.revenue), 311);
  await grant('view_own_history', false);
  assert.equal(Number(await scalar('select count(*) from service_entries')), 1);
});

await test('CFG07', 'Share receipts is an owner-managed grant with audit and revocation', async () => {
  await grant('share_receipts');
  assert.equal(Number(await scalar("select count(*) from salon_permissions where user_id=$1 and permission='share_receipts' and granted", [users.barberA])), 1);
  await as(users.ownerA);
  assert.equal(Number(await scalar("select count(*) from audit_logs where entity_id=$1 and action='GRANT_share_receipts'", [users.barberA])), 1);
  await as(users.barberA);
  await grant('share_receipts', false);
  assert.equal(Number(await scalar("select count(*) from salon_permissions where user_id=$1 and permission='share_receipts'", [users.barberA])), 0);
  await as(users.ownerA);
  assert.equal(Number(await scalar("select count(*) from audit_logs where entity_id=$1 and action='REVOKE_share_receipts'", [users.barberA])), 1);
});

await test('CFG08', 'Correction request workflow is permission-gated, scoped and reviewed by owner/manager', async () => {
  await denied(() => scalar('select request_transaction_correction($1,$2,$3)', [a, entries.barberA, 'Wrong amount entered']));
  await grant('request_corrections');
  await denied(() => scalar('select request_transaction_correction($1,$2,$3)', [a, entries.barberA, 'x']));
  await denied(() => scalar('select request_transaction_correction($1,$2,$3)', [a, entries.barberB, 'Colleague invoice']));
  await denied(() => scalar('select request_transaction_correction($1,$2,$3)', [b, entries.barberC, 'Foreign salon']));
  const rid = await scalar('select request_transaction_correction($1,$2,$3)', [a, entries.barberA, 'Wrong amount entered']);
  assert.ok(rid);
  await denied(() => scalar('select request_transaction_correction($1,$2,$3)', [a, entries.barberA, 'Duplicate pending']));
  assert.equal(Number(await scalar('select count(*) from correction_requests')), 1);
  await as(users.barberB);
  assert.equal(Number(await scalar('select count(*) from correction_requests')), 0);
  await as(users.barberA);
  await denied(() => q('select review_transaction_correction($1,true,$2)', [rid, 'Self approve']));
  await denied(() => q("insert into correction_requests(salon_id,service_entry_id,reason) values($1,$2,'Direct')", [a, entries.barberA]));
  await denied(() => q("update correction_requests set status='approved' where id=$1", [rid]));
  await denied(() => q('delete from correction_requests where id=$1', [rid]));
  await as(users.ownerA);
  await q('select review_transaction_correction($1,true,$2)', [rid, 'Corrected']);
  assert.equal(await scalar('select status from correction_requests where id=$1', [rid]), 'approved');
  await denied(() => q('select review_transaction_correction($1,true,$2)', [rid, 'Again']));
  await as(users.barberA);
  await db.exec('reset role');
  assert.equal(Number(await scalar("select count(*) from audit_logs where action in ('REQUEST_CORRECTION','APPROVE_CORRECTION')")), 2);
  await as(users.barberA);
  const rid2 = await scalar('select request_transaction_correction($1,$2,$3)', [a, entries.barberA, 'Second request']);
  // Employee can read own requests through RLS.
  assert.equal(Number(await scalar('select count(*) from correction_requests')), 2);
  await db.exec('reset role');
  assert.equal(Number(await scalar("select count(*) from notifications where recipient_user_id=$1 and type='correction'", [users.barberA])), 1);
  assert.ok(Number(await scalar("select count(*) from notifications where type='correction' and recipient_user_id<>$1", [users.barberA])) >= 2);
  await as(users.managerA);
  await q('select review_transaction_correction($1,false,$2)', [rid2, 'Not needed']);
  assert.equal(await scalar('select status from correction_requests where id=$1', [rid2]), 'rejected');
  await db.exec('reset role');
  assert.equal(Number(await scalar("select count(*) from notifications where recipient_user_id=$1 and type='correction'", [users.barberA])), 2);
  await as(users.barberA);
  await grant('request_corrections', false);
  await denied(() => scalar('select request_transaction_correction($1,$2,$3)', [a, entries.barberA, 'After revoke']));
});

await test('CFG09', 'Team availability needs view_other_availability and returns only busy slots without customers', async () => {
  await denied(() => q('select * from employee_team_availability($1,current_date)', [a]));
  await grant('view_other_availability');
  const rows = (await q('select * from employee_team_availability($1,current_date)', [a])).rows;
  assert.equal(rows.length, 1);
  assert.equal(rows[0].employee_name, 'barberB');
  assert.equal(rows[0].status, 'Booked');
  assert.equal(String(rows[0].start_time).slice(0, 5), '10:00');
  assert.deepEqual(Object.keys(rows[0]).sort(), ['employee_id', 'employee_name', 'end_time', 'start_time', 'status']);
  assert.equal(JSON.stringify(rows).includes('Synthetic barberB'), false);
  await rejects(() => q('select * from employee_team_availability($1,current_date)', [b]));
  await rejects(() => q('select * from employee_team_availability($1,current_date+60)', [a]));
  await grant('view_other_availability', false);
  await denied(() => q('select * from employee_team_availability($1,current_date)', [a]));
});

await test('CFG-AUDIT', 'Every new boolean option persists, revokes and writes audit rows; old grants stay compatible', async () => {
  const keys = ['apply_discounts', 'collect_pending_payments', 'view_own_commission', 'view_own_history', 'share_receipts', 'request_corrections', 'view_other_availability'];
  for (const key of keys) {
    await grant(key);
    await db.exec('reset role');
    assert.equal(await scalar('select granted from salon_permissions where salon_id=$1 and user_id=$2 and permission=$3', [a, users.barberA, key]), true);
    await as(users.barberA);
    await grant(key, false);
    await db.exec('reset role');
    assert.equal(Number(await scalar('select count(*) from salon_permissions where user_id=$1 and permission=$2', [users.barberA, key])), 0);
    assert.equal(Number(await scalar('select count(*) from audit_logs where entity_id=$1 and action in ($2,$3)', [users.barberA, 'GRANT_' + key, 'REVOKE_' + key])), 2);
    await as(users.barberA);
  }
  await grant('record_services');
  assert.equal(Number(await scalar('select count(*) from salon_permissions')), 1);
  await denied(() => scalar('select set_member_permission($1,$2,$3,true)', [a, users.barberA, 'max_discount']));
  await as(users.ownerA);
  await denied(() => setLimit(50, users.ownerA));
  await denied(() => setLimit(50, users.barberC, b));
});

await db.close();
const out = process.env.EMPLOYEE_EVIDENCE_DIR ?? 'docs/rbac-audit/barber/evidence/configurable-20261222';
mkdirSync(out, { recursive: true });
writeFileSync(`${out}/database-results.json`, JSON.stringify({
  scope: 'Disposable PGlite SQL with synthetic identities; no deployed Auth/API verification',
  results,
}, null, 2));
console.log(`${results.filter((r) => r.status === 'PASS').length}/${results.length} passed`);
process.exitCode = results.some((r) => r.status === 'FAIL') ? 1 : 0;
