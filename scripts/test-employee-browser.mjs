// Actual Angular browser flow backed by disposable PGlite SQL over intercepted requests.
// Synthetic Auth only: this is not deployed PostgREST or Supabase Auth verification.
import { chromium, expect } from '@playwright/test';
import { createServer } from 'node:http';
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { readFile, stat } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import assert from 'node:assert/strict';
import { fixture } from './rbac-audit/barber-database.mjs';
const base=process.env.EMPLOYEE_EVIDENCE_DIR ?? 'docs/rbac-audit/barber/evidence/partial-20261222';
mkdirSync(base,{recursive:true});
const env=readFileSync('src/environments/environment.ts','utf8');
const envUrl=env.match(/supabaseUrl\s*:\s*['"]([^'"]+)/)?.[1];
const envKey=env.match(/supabasePublishableKey\s*:\s*['"]([^'"]+)/)?.[1];
assert.ok(envUrl && envKey,'Environment fixture substitution requires URL and public key');
const root=resolve('dist/DadhiCuting/browser');
const server=createServer(async(req,res)=>{
 try{
  let path=resolve(root,'.'+new URL(req.url,'http://localhost').pathname);
  if(!path.startsWith(root+sep)&&path!==root){res.writeHead(403).end();return;}
  try{if(!(await stat(path)).isFile())path=resolve(root,'index.html');}catch{path=resolve(root,'index.html');}
  let content=await readFile(path);
  if(extname(path)==='.js')content=Buffer.from(content.toString().replaceAll(envUrl,'https://rbac-audit.invalid').replaceAll(envKey,'synthetic-public-key'));
  res.setHeader('Content-Type',({'.js':'text/javascript','.html':'text/html','.css':'text/css','.svg':'image/svg+xml','.png':'image/png'})[extname(path)]??'application/octet-stream');
  res.end(content);
 }catch{res.writeHead(500).end();}
});
await new Promise(r=>server.listen(4191,'127.0.0.1',r));
const origin='http://127.0.0.1:4191';
const browser=await chromium.launch({channel:process.env.PLAYWRIGHT_CHANNEL??'msedge',headless:true});
const results=[], errors=[], external=[], authEvents=[];
const normalize = rows => rows.map(row => {
  const r={...row};
  for(const [k,v] of Object.entries(r)) if(v instanceof Date) r[k]=v.toISOString();
  for(const field of ['service_date','appointment_date','expense_date','closing_date']) if(typeof r[field]==='string') r[field]=r[field].slice(0,10);
  for(const field of ['price','commission_rate','subtotal','discount_amount','total_amount','unit_price','line_total','amount','opening_cash','cash_collected','cash_expenses','expected_cash','counted_cash','difference','gross_sales','expenses']) if(typeof r[field]==='string') r[field]=Number(r[field]);
  return r;
});
async function test(id,fn) {
  try { await fn(); results.push({id,status:'PASS'}); }
  catch(e) { results.push({id,status:'FAIL',detail:e.message.slice(0,1800)}); }
  console.log(results.at(-1));
}
try {
 for(const mode of (process.env.EMPLOYEE_BROWSER_MODES?.split(',') ?? ['desktop','mobile','granted'])) {
  const f=await fixture();
  const {db,q,scalar,as,users,a,e,s,entries,grant}=f;
  if(mode==='granted') await grant('record_services');
  const context=await browser.newContext({viewport: mode==='mobile'?{width:390,height:844}:{width:1440,height:1000}});
  context.setDefaultTimeout(10000);
  if(process.env.EMPLOYEE_TRACE!=='0') await context.tracing.start({screenshots:true,snapshots:true,sources:false});
  const user={id:users.barberA,aud:'authenticated',role:'authenticated',email:'barbera@example.test',app_metadata:{provider:'email'},user_metadata:{},created_at:new Date().toISOString()};
  const token=[Buffer.from(JSON.stringify({alg:'HS256',typ:'JWT'})).toString('base64url'),Buffer.from(JSON.stringify({sub:user.id,role:'authenticated',aal:'aal1',exp:Math.floor(Date.now()/1000)+3600})).toString('base64url'),Buffer.from('synthetic-fixture').toString('base64url')].join('.');
  const session={access_token:token,refresh_token:'synthetic-fixture',token_type:'bearer',expires_in:3600,user};
  const tables=new Set(['salons','salon_members','user_profiles','employees','customers','services','service_categories','service_entries','service_entry_items','payments','expenses','expense_categories','daily_closings','appointments','notifications','salon_permissions','correction_requests']);
  await context.route('**/*',async route=>{
    const req=route.request(),u=new URL(req.url());
    if(u.origin===origin) return route.continue();
    if(u.hostname!=='rbac-audit.invalid') { external.push(u.hostname); return route.abort(); }
    const p=u.pathname, body=req.postData()?req.postDataJSON():null;
    let response,status=200;
    try {
      if(p==='/auth/v1/token') {
        const grant=u.searchParams.get('grant_type') ?? (body?.refresh_token?'refresh_token':'password');
        authEvents.push({mode,grant,refresh:body?.refresh_token??null});
        if(body?.password==='synthetic-wrong-password') { status=400; response={error:'invalid_grant',error_description:'Invalid login credentials'}; }
        else if(body?.refresh_token==='synthetic-refresh-revoked') { status=400; response={error:'invalid_grant',error_description:'Invalid Refresh Token: Refresh Token Not Found'}; }
        else response=session;
      }
      else if(['/auth/v1/otp','/auth/v1/recover'].includes(p) && req.method()==='POST') response={};
      else if(p==='/auth/v1/verify' && req.method()==='POST') response=session;
      else if(p==='/auth/v1/logout') response={};
      else if(p==='/auth/v1/user') {
        if(req.method()==='PUT' && body?.password) {
          await db.exec('reset role');
          await q('update auth.users set encrypted_password=$1 where id=$2',['synthetic-changed-'+crypto.randomUUID(),user.id]);
          await as(user.id);
        }
        response=user;
      }
      else if(p.endsWith('/rpc/is_platform_admin')) response=false;
      else if(p.endsWith('/rpc/password_change_required')) response=await scalar('select password_change_required()');
      else if(p.endsWith('/rpc/feature_state')) response=await scalar('select feature_state($1)',[a]);
      else if(p.endsWith('/rpc/report_summary')) response=await scalar('select report_summary($1,$2,$3)',[body.p_salon,body.p_from,body.p_to]);
      else if(p.endsWith('/rpc/employee_customers')) response=(await q('select * from employee_customers($1,$2)',[body.p_salon,body.p_offset])).rows;
      else if(p.endsWith('/rpc/employee_search_customers')) response=(await q('select * from employee_search_customers($1,$2,$3)',[body.p_salon,body.p_search??'',body.p_offset??0])).rows;
      else if(p.endsWith('/rpc/employee_invoice_customers')) response=(await q('select * from employee_invoice_customers($1)',[body.p_salon])).rows;
      else if(p.endsWith('/rpc/employee_create_customer')) response=await scalar('select employee_create_customer($1,$2,$3)',[body.p_salon,body.p_name,body.p_phone]);
      else if(p.endsWith('/rpc/employee_pending_invoices')) response=(await q('select * from employee_pending_invoices($1)',[body.p_salon])).rows.map(r=>({...r,total_amount:Number(r.total_amount),paid_amount:Number(r.paid_amount),outstanding:Number(r.outstanding)}));
      else if(p.endsWith('/rpc/employee_commission_summary')) { const c=await scalar('select employee_commission_summary($1,$2,$3)',[body.p_salon,body.p_from,body.p_to]); response={rate:Number(c.rate),sales:Number(c.sales),commission:Number(c.commission)}; }
      else if(p.endsWith('/rpc/employee_team_availability')) response=(await q('select * from employee_team_availability($1,$2)',[body.p_salon,body.p_date])).rows;
      else if(p.endsWith('/rpc/request_transaction_correction')) response=await scalar('select request_transaction_correction($1,$2,$3)',[body.p_salon,body.p_entry,body.p_reason]);
      else if(p.endsWith('/rpc/review_transaction_correction')) { await scalar('select review_transaction_correction($1,$2,$3)',[body.p_request,body.p_approve,body.p_note??'']); response=null; }
      else if(p.endsWith('/rpc/set_member_permission_limit')) { await scalar('select set_member_permission_limit($1,$2,$3,$4)',[body.p_salon,body.p_user,body.p_permission,body.p_limit]); response=null; }
      else if(p.endsWith('/rpc/set_member_permission')) { await scalar('select set_member_permission($1,$2,$3,$4)',[body.p_salon,body.p_user,body.p_permission,body.p_granted]); response=null; }
      else if(p.endsWith('/rpc/create_service_entry')) response=await scalar('select create_service_entry($1,$2,$3,$4,$5,$6,$7)',[body.p_salon,body.p_employee,body.p_customer,JSON.stringify(body.p_items),body.p_discount,body.p_notes,body.p_request]);
      else if(p.endsWith('/rpc/record_payment')) response=await scalar('select record_payment($1,$2,$3,$4,$5)',[body.p_salon,body.p_entry,JSON.stringify(body.p_parts),body.p_confirmation,body.p_request]);
      else if(p.startsWith('/rest/v1/') && ['PATCH','POST'].includes(req.method()) && ['user_profiles','appointments'].includes(p.split('/').at(-1))) {
        const table=p.split('/').at(-1);
        const allowed=table==='user_profiles'?['full_name','phone']:['appointment_date','start_time','end_time','employee_id','notes','status'];
        await db.exec('reset role');
        if(req.method()==='PATCH') {
          const id=(u.searchParams.get('id')??'').replace('eq.','');
          const sets=Object.entries(body??{}).filter(([k])=>allowed.includes(k));
          if(!id || !sets.length) throw new Error('Unsupported update');
          await q(`update ${table} set ${sets.map(([k],i)=>`${k}=$${i+1}`).join(',')} where id=$${sets.length+1}`,[...sets.map(([,v])=>v),id]);
        } else {
          if(table!=='user_profiles') throw new Error('Unsupported insert');
          const cols=Object.entries(body??{}).filter(([k])=>['id','full_name','phone'].includes(k));
          const updates=cols.filter(([k])=>k!=='id').map(([k])=>`${k}=excluded.${k}`).join(',');
          await q(`insert into user_profiles(${cols.map(([k])=>k).join(',')}) values(${cols.map((_,i)=>`$${i+1}`).join(',')})${updates?` on conflict(id) do update set ${updates}`:''}`,cols.map(([,v])=>v));
        }
        await as(user.id);
        status=200; response=[];
      }
      else if(p.startsWith('/rest/v1/') && req.method()==='GET' && tables.has(p.split('/').at(-1))) {
        const table=p.split('/').at(-1);
        let rows=normalize((await q(`select * from public.${table}`)).rows);
        rows=rows.filter(r=>[...u.searchParams].every(([k,v])=>!v.startsWith('eq.')||String(r[k])===v.slice(3)));
        const offset=Number(u.searchParams.get('offset')??0),limit=Number(u.searchParams.get('limit')??rows.length);
        rows=rows.slice(offset,offset+limit);
        response=req.headers().accept?.includes('vnd.pgrst.object')?(rows[0]??null):rows;
      } else { status=403; response={message:'Unmodeled fixture endpoint'}; }
    } catch(e) { status=403; response={message:e.message}; }
    await route.fulfill({status,json:response});
  });
  const page=await context.newPage(); page.on('pageerror',e=>errors.push({mode,message:e.message}));
  page.on('console',msg=>{if(msg.type()==='error' && !msg.text().includes('Failed to load resource')) { errors.push({mode,message:msg.text().slice(0,1500)}); console.log('Browser error',msg.text().slice(0,1500)); }});
  const go=async path=>{await page.goto(origin+path);await page.waitForLoadState('networkidle');};
  await test(`${mode}-login`,async()=>{
    await go('/auth/login'); await page.locator('input[name="mobile"]').fill(user.email);
    await page.locator('input[name="pwd"]').fill('synthetic-fixture-password');
    await page.locator('button[type="submit"]').click(); await page.waitForURL('**/dashboard'); await page.waitForLoadState('networkidle');
  });
  await test(`${mode}-NAV01`,async()=>{
    if(mode==='mobile') await page.getByRole('button',{name:'Menu',exact:true}).click();
    try {
      if(mode==='mobile') await page.screenshot({path:`${base}/mobile-menu.png`,fullPage:true});
      const nav=mode==='mobile'?page.getByRole('dialog',{name:'More options'}):page.locator('.dc-sidebar');
      const labels=['My Dashboard','Quick Service Entry','My Transactions','My Appointments','My Performance','My Profile'];
      if(mode==='mobile') labels.push('Logout');
      for(const label of labels)
        await expect(nav.getByText(label,{exact:true}).first()).toBeVisible();
      if(mode!=='mobile') await expect(nav.getByRole('button',{name:'Logout',exact:true})).toHaveCount(0);
      await expect(nav.getByText('Role Management',{exact:true})).toHaveCount(0);
    } finally {
      if(mode==='mobile') await page.getByRole('button',{name:'Close menu',exact:true}).click();
    }
  });
  await test(`${mode}-DASH13-links`,async()=>{
    await go('/dashboard');
    const body=page.locator('.dash-body');
    await expect(body.locator('a[href="/reports"]')).toHaveCount(0);
    await expect(body.locator('a[href="/my/performance"]').first()).toBeVisible();
    const actions=await page.locator('.dash-actions .dash-action').allInnerTexts();
    assert.ok(actions.some(t=>t.includes('Quick Service Entry')));
    assert.ok(actions.some(t=>t.includes('My Performance')));
    assert.ok(!actions.some(t=>t.includes('Add Customer')));
    assert.ok(!actions.some(t=>t.includes('Add Expense')));
    assert.ok(!actions.some(t=>t.includes('View Reports')));
  });
  await test(`${mode}-DASH09-POS02`,async()=>{
    await page.locator('.dash-actions').getByText('Quick Service Entry',{exact:true}).click();
    await page.waitForURL('**/services/new'); await page.waitForLoadState('networkidle');
    await expect(page.locator('.as-employee-chip')).toHaveCount(1);
    await expect(page.locator('.as-employee-chip')).toBeDisabled();
    await expect(page.locator('input[name="discount"]')).toHaveCount(0);
    await page.reload(); await page.waitForLoadState('networkidle');
    assert.equal(new URL(page.url()).pathname,'/services/new');
  });
  await test(`${mode}-ACT20`,async()=>{
    await go('/services/new'); await page.locator('.as-customer-select').click();
    await page.getByRole('dialog',{name:'Select Customer',exact:true}).getByRole('button').filter({hasText:'Synthetic barberA'}).click();
    await expect(page.locator('.as-customer-select')).toContainText('Synthetic barberA');
  });
  let saved;
  await test(`${mode}-ACT19-ACT07`,async()=>{
    await go('/services/new');
    await page.locator('.as-customer-select').click();
    await page.locator('input[name="customerName"]').fill('Browser customer');
    await page.locator('input[name="customerPhone"]').fill('9999999999');
    await page.getByRole('button',{name:'Create customer',exact:true}).click();
    await expect(page.locator('.as-customer-select')).toContainText('Browser customer');
    await page.locator('.as-service-tile').first().click();
    await page.locator('.as-continue-btn').click(); await page.waitForURL('**/payments/collect?**'); await page.waitForLoadState('networkidle');
    saved=new URL(page.url()).searchParams.get('invoiceId'); assert.ok(saved);
    const row=(await q('select * from service_entries where id=$1',[saved])).rows[0];
    assert.equal(row.employee_id,e.barberA); assert.equal(row.created_by,users.barberA); assert.equal(Number(row.total_amount),200);
  });
  await test(`${mode}-ACT15-POS06`,async()=>{
    assert.ok(saved,'POS must save an invoice');
    await page.locator('input[name="amount"]').fill('70');
    await page.locator('input[type="checkbox"]').check();
    await page.getByRole('button',{name:/confirm.*payment|record.*payment/i}).click();
    await page.waitForURL('**/receipts/**'); await page.waitForLoadState('networkidle');
    assert.equal(Number(await scalar('select sum(amount) from payments where service_entry_id=$1',[saved])),70);
    await expect(page.locator('tr').filter({has: page.getByText('Balance',{exact:true})})).toContainText('\u20b9130');
    await expect(page.locator('tr').filter({has: page.getByText('Paid',{exact:true})})).toContainText('\u20b970');
    await go('/payments/collect?invoiceId='+saved+'&amount=99999');
    await expect(page.locator('input[name="amount"]')).toHaveValue('130');
    await page.locator('input[type="checkbox"]').check();
    await page.getByRole('button',{name:/confirm.*payment/i}).click();
    await page.waitForURL('**/receipts/**'); await page.waitForLoadState('networkidle');
    await expect(page.locator('tr').filter({has: page.getByText('Balance',{exact:true})})).toContainText('\u20b90');
    assert.equal(Number(await scalar('select sum(amount) from payments where service_entry_id=$1',[saved])),200);
    await expect(page.locator('body')).toContainText('Browser customer');
    await page.evaluate(()=>{ window.print=()=>{ document.body.dataset['printed']='yes'; }; });
    await page.getByRole('button',{name:/print/i}).first().click();
    assert.equal(await page.locator('body').getAttribute('data-printed'),'yes');
    await page.screenshot({path:`${base}/${mode}-receipt.png`,fullPage:true});
  });
  await test(`${mode}-POS07`,async()=>{
    assert.ok(saved,'POS must save an invoice');
    await page.getByRole('link',{name:'Back to Payments'}).click();
    await page.waitForURL('**/payments'); await page.waitForLoadState('networkidle');
    await expect(page.locator('.pay-list')).toContainText('Browser customer');
    await expect(page.locator('.pay-list')).toContainText(/paid/i);
    const revenue=Number(await scalar("select report_summary($1,current_date,current_date)->>'revenue'",[a]));
    await page.getByRole('button',{name:'Back',exact:true}).click();
    await page.waitForURL('**/dashboard'); await page.waitForLoadState('networkidle');
    await expect(page.locator('.dash-kpi').filter({hasText:'Revenue'})).toContainText('\u20b9'+Math.round(revenue).toLocaleString('en-IN'));
    await expect(page.locator('.dash-tx')).toContainText('Browser customer');
    await expect(page.locator('.dash-tx')).toContainText('\u20b9200');
  });
  await test(`${mode}-POS01-walkin`,async()=>{
    await go('/services/new');
    await expect(page.locator('.as-customer-select')).toContainText('Walk-in customer');
    await page.locator('.as-service-tile').first().click();
    await page.locator('.as-continue-btn').click(); await page.waitForURL('**/payments/collect?**'); await page.waitForLoadState('networkidle');
    const id=new URL(page.url()).searchParams.get('invoiceId'); assert.ok(id);
    const row=(await q('select customer_id,employee_id,total_amount from service_entries where id=$1',[id])).rows[0];
    assert.equal(row.customer_id,null); assert.equal(row.employee_id,e.barberA); assert.equal(Number(row.total_amount),200);
    await page.locator('input[name="amount"]').fill('50');
    await page.locator('input[type="checkbox"]').check();
    await page.getByRole('button',{name:/confirm.*payment|record.*payment/i}).click();
    await page.waitForURL('**/receipts/**'); await page.waitForLoadState('networkidle');
    await expect(page.locator('tr').filter({has: page.getByText('Balance',{exact:true})})).toContainText('\u20b9150');
    await expect(page.locator('tr').filter({has: page.getByText('Paid',{exact:true})})).toContainText('\u20b950');
    await page.reload(); await page.waitForLoadState('networkidle');
    await expect(page.locator('tr').filter({has: page.getByText('Balance',{exact:true})})).toContainText('\u20b9150');
    await go('/payments/collect?invoiceId='+id);
    await page.locator('input[type="checkbox"]').check();
    await page.getByRole('button',{name:/confirm.*payment|record.*payment/i}).click();
    await page.waitForURL('**/receipts/**'); await page.waitForLoadState('networkidle');
    await expect(page.locator('tr').filter({has: page.getByText('Balance',{exact:true})})).toContainText('\u20b90');
    assert.equal(Number(await scalar('select sum(amount) from payments where service_entry_id=$1',[id])),200);
  });
  await test(`${mode}-ACT05-profile`,async()=>{
    await go('/my/profile');
    await page.locator('input[name="name"]').fill('Updated employee');
    await page.locator('input[name="phone"]').fill('9876543210');
    await page.getByRole('button',{name:'Save profile',exact:true}).click();
    await expect(page.getByRole('status')).toContainText('Profile saved.');
    await go('/my/profile');
    await expect(page.locator('input[name="name"]')).toHaveValue('Updated employee');
    await expect(page.locator('input[name="phone"]')).toHaveValue('9876543210');
    assert.equal(await scalar('select full_name from user_profiles where id=$1',[user.id]),'Updated employee');
  });
  await test(`${mode}-ACT27-performance`,async()=>{
    await go('/my/performance');
    const expected=Number(await scalar("select report_summary($1,current_date,current_date)->>'revenue'",[a]));
    await expect(page.locator('.performance-card')).toContainText('\u20b9'+expected);
    const tx=Number(await scalar("select report_summary($1,current_date,current_date)->>'visits'",[a]));
    await expect(page.locator('.performance-card')).toContainText(String(tx));
  });
  await test(`${mode}-personal-routes`,async()=>{
    for(const path of ['/payments','/appointments','/my/performance','/my/profile']) {
      await go(path); assert.equal(new URL(page.url()).pathname,path);
    }
    for(const path of ['/settings','/settings/roles','/reports','/customers']) {
      await go(path); assert.equal(new URL(page.url()).pathname,'/dashboard');
    }
    await go('/receipts/'+entries.barberB); await expect(page.locator('body')).not.toContainText('Synthetic barberB');
  });
  await test(`${mode}-DASH03`,async()=>{
    await scalar("select create_service_entry($1,$2,null,$3,0,'',$4)",[a,e.barberA,JSON.stringify([{service_id:s.barberA,quantity:3}]),crypto.randomUUID()]);
    await go('/dashboard');
    const count=Number(await scalar("select count(*) from service_entries where status='completed'"));
    await expect(page.locator('.dash-kpi').filter({hasText:"Transactions"})).toContainText(String(count));
    assert.ok(Number(await scalar('select sum(quantity) from service_entry_items'))>count);
  });
  await test(`${mode}-DASH10-range`,async()=>{
    await page.getByRole('button',{name:'Yesterday',exact:true}).click();
    await expect(page.locator('.dash-kpi').filter({hasText:'Revenue'})).toContainText('₹0');
    await page.getByRole('button',{name:'7 Days',exact:true}).click();
    await expect(page.locator('.dash-kpi').filter({hasText:'Revenue'})).not.toContainText('₹0');
    await expect(page.locator('.dash-card').filter({has:page.getByRole('heading',{name:'Revenue overview'})})).toContainText('7 Days');
  });
  await test(`${mode}-SAL01`,async()=>{
    await go('/my/profile');
    await expect(page.getByRole('region',{name:'Salon information'})).toContainText('Synthetic Salon A');
    await expect(page.getByRole('region',{name:'Salon information'}).locator('input')).toHaveCount(0);
  });
  await test(`${mode}-CFG10-CFG04-ui`,async()=>{
    await go('/appointments');
    await expect(page.getByRole('button',{name:'+ New Appointment'})).toBeDisabled();
    await expect(page.locator('.ap-actions')).toHaveCount(0);
    await grant('manage_appointments');
    await page.evaluate(()=>window.dispatchEvent(new Event('focus')));
    await expect(page.getByRole('button',{name:'+ New Appointment'})).toBeEnabled();
    await expect(page.locator('.ap-actions').first()).toBeVisible();
    await page.locator('.ap-actions').first().getByRole('button',{name:'Edit',exact:true}).click();
    await page.locator('input[name="rsStart"]').fill('11:00');
    await page.locator('input[name="rsEnd"]').fill('11:30');
    await page.getByRole('button',{name:'Save changes',exact:true}).click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    const row=(await q('select start_time,end_time from appointments where id=$1',[f.appts.barberA])).rows[0];
    assert.equal(String(row.start_time).slice(0,5),'11:00'); assert.equal(String(row.end_time).slice(0,5),'11:30');
    await grant('manage_appointments',false);
    await page.evaluate(()=>window.dispatchEvent(new Event('focus')));
    await expect(page.getByRole('button',{name:'+ New Appointment'})).toBeDisabled();
    await expect(page.locator('.ap-actions')).toHaveCount(0);
    assert.equal((await q("update appointments set notes='after UI revoke' where id=$1 returning id",[f.appts.barberA])).rows.length,0);
  });
  await test(`${mode}-SES06-revoke`,async()=>{
    await go('/appointments');
    await grant('manage_appointments');
    await page.evaluate(()=>window.dispatchEvent(new Event('focus')));
    await page.waitForLoadState('networkidle');
    await grant('manage_appointments',false);
    await page.evaluate(()=>window.dispatchEvent(new Event('focus')));
    await page.waitForLoadState('networkidle');
    assert.equal((await q("update appointments set notes='denied after revoke' where id=$1 returning id",[f.appts.barberA])).rows.length,0);
  });
  await test(`${mode}-SES08-role-change`,async()=>{
    await go('/dashboard');
    await db.exec('reset role');
    await q("update salon_members set role='manager' where salon_id=$1 and user_id=$2",[a,user.id]);
    await as(user.id);
    await page.evaluate(()=>window.dispatchEvent(new Event('focus')));
    await expect(page.locator('body')).toContainText('Business overview');
    await go('/reports'); assert.equal(new URL(page.url()).pathname,'/reports');
    if(mode!=='mobile') await expect(page.locator('.dc-sidebar').getByText('Payment Management',{exact:true})).toBeVisible();
    await db.exec('reset role');
    await q("update salon_members set role='employee' where salon_id=$1 and user_id=$2",[a,user.id]);
    await as(user.id);
    await page.evaluate(()=>window.dispatchEvent(new Event('focus')));
    await expect(page).toHaveURL(/\/dashboard$/);
    await go('/reports'); assert.equal(new URL(page.url()).pathname,'/dashboard');
    if(mode!=='mobile') await expect(page.locator('.dc-sidebar').getByText('My Dashboard',{exact:true})).toBeVisible();
  });
  await test(`${mode}-CFG01-CFG02-discount`,async()=>{
    await grant('apply_discounts');
    await as(users.ownerA);
    await q('select set_member_permission_limit($1,$2,$3,$4)',[a,user.id,'max_discount',50]);
    await as(user.id);
    await page.evaluate(()=>window.dispatchEvent(new Event('focus')));
    await page.waitForLoadState('networkidle');
    await go('/services/new');
    const input=page.locator('input[name="discount"]');
    await expect(input).toBeVisible();
    await expect(page.locator('.as-discount-limit')).toContainText('50');
    await input.fill('30');
    await page.locator('.as-service-tile').first().click();
    await page.locator('.as-continue-btn').click();
    await page.waitForURL('**/payments/collect?**'); await page.waitForLoadState('networkidle');
    const id=new URL(page.url()).searchParams.get('invoiceId'); assert.ok(id);
    const row=(await q('select discount_amount,total_amount from service_entries where id=$1',[id])).rows[0];
    assert.equal(Number(row.discount_amount),30); assert.equal(Number(row.total_amount),170);
    await grant('apply_discounts',false);
    await page.evaluate(()=>window.dispatchEvent(new Event('focus')));
    await page.waitForLoadState('networkidle');
    await go('/services/new');
    await expect(page.locator('input[name="discount"]')).toHaveCount(0);
  });
  await test(`${mode}-CFG03-pending`,async()=>{
    await db.exec('reset role');
    const colleagueInvoice=await scalar("insert into service_entries(salon_id,employee_id,service_date,subtotal,total_amount,request_id,request_payload,created_by) values($1,$2,current_date,150,150,gen_random_uuid(),'{}',$3) returning id",[a,e.barberB,users.ownerA]);
    await q("insert into service_entry_items(salon_id,service_entry_id,service_id,service_name,quantity,unit_price) values($1,$2,$3,'Colleague service',1,150)",[a,colleagueInvoice,s.barberB]);
    await as(user.id);
    await grant('collect_pending_payments');
    await page.evaluate(()=>window.dispatchEvent(new Event('focus')));
    await page.waitForLoadState('networkidle');
    await go('/payments/pending');
    const pendingList=page.locator('.pd-list').first();
    const colleagueRow=pendingList.locator('.pd-row').filter({hasText:'\u20b9150'});
    await expect(colleagueRow).toContainText('barberB');
    await colleagueRow.getByRole('button',{name:'Collect',exact:true}).click();
    await page.waitForURL('**/payments/collect?**'); await page.waitForLoadState('networkidle');
    assert.equal(new URL(page.url()).searchParams.get('invoiceId'),colleagueInvoice);
    await expect(page.locator('input[name="amount"]')).toHaveValue('150');
    await page.locator('input[type="checkbox"]').check();
    await page.getByRole('button',{name:/confirm.*payment/i}).click();
    await page.waitForURL('**/payments/pending'); await page.waitForLoadState('networkidle');
    await db.exec('reset role');
    assert.equal(Number(await scalar('select sum(amount) from payments where service_entry_id=$1',[colleagueInvoice])),150);
    await as(user.id);
    await expect(pendingList.locator('.pd-row').filter({hasText:'\u20b9150'})).toHaveCount(0);
    await grant('collect_pending_payments',false);
  });
  await test(`${mode}-CFG05-commission`,async()=>{
    await go('/my/performance');
    await expect(page.locator('.perf-commission')).toHaveCount(0);
    await grant('view_own_commission');
    await page.evaluate(()=>window.dispatchEvent(new Event('focus')));
    await page.waitForLoadState('networkidle');
    await go('/my/performance');
    await expect(page.locator('.perf-commission')).toBeVisible();
    await expect(page.locator('.perf-commission')).toContainText('10%');
    await grant('view_own_commission',false);
  });
  await test(`${mode}-CFG06-history`,async()=>{
    await db.exec('reset role');
    const pastId=await scalar("insert into service_entries(salon_id,employee_id,service_date,subtotal,total_amount,request_id,request_payload,created_by) values($1,$2,current_date-3,111,111,gen_random_uuid(),'{}',$3) returning id",[a,e.barberA,user.id]);
    await q("insert into service_entry_items(salon_id,service_entry_id,service_id,service_name,quantity,unit_price) values($1,$2,$3,'Past browser service',1,111)",[a,pastId,s.barberA]);
    await as(user.id);
    await go('/payments');
    await expect(page.locator('.pay-list')).not.toContainText('\u20b9111');
    await grant('view_own_history');
    await page.evaluate(()=>window.dispatchEvent(new Event('focus')));
    await page.waitForLoadState('networkidle');
    await go('/payments');
    await expect(page.locator('.pay-list')).toContainText('\u20b9111');
    await grant('view_own_history',false);
  });
  await test(`${mode}-CFG07-share`,async()=>{
    await go('/receipts/'+saved);
    await expect(page.getByRole('button',{name:'Share Receipt',exact:true})).toHaveCount(0);
    await grant('share_receipts');
    await page.evaluate(()=>window.dispatchEvent(new Event('focus')));
    await page.waitForLoadState('networkidle');
    await go('/receipts/'+saved);
    await expect(page.getByRole('button',{name:'Share Receipt',exact:true})).toBeVisible();
    await grant('share_receipts',false);
  });
  await test(`${mode}-CFG08-correction`,async()=>{
    await go('/receipts/'+saved);
    await expect(page.getByRole('button',{name:'Request correction',exact:true})).toHaveCount(0);
    await grant('request_corrections');
    await page.evaluate(()=>window.dispatchEvent(new Event('focus')));
    await page.waitForLoadState('networkidle');
    await go('/receipts/'+saved);
    await page.getByRole('button',{name:'Request correction',exact:true}).click();
    await page.locator('#correctionRequestReason').fill('Wrong service amount');
    await page.getByRole('button',{name:'Send request',exact:true}).click();
    await expect(page.locator('body')).toContainText('Correction request sent to the owner.');
    await expect(page.locator('body')).toContainText('Correction request: pending');
    await db.exec('reset role');
    const count=Number(await scalar("select count(*) from correction_requests where service_entry_id=$1 and requested_by=$2 and status='pending' and reason='Wrong service amount'",[saved,user.id]));
    await as(user.id);
    assert.equal(count,1);
    await grant('request_corrections',false);
  });
  await test(`${mode}-CFG09-availability`,async()=>{
    await go('/appointments');
    await expect(page.getByRole('region',{name:'Team availability'})).toHaveCount(0);
    await grant('view_other_availability');
    await page.evaluate(()=>window.dispatchEvent(new Event('focus')));
    await page.waitForLoadState('networkidle');
    await go('/appointments');
    const team=page.getByRole('region',{name:'Team availability'});
    await expect(team).toContainText('barberB');
    await expect(team).toContainText('10:00');
    await expect(team).not.toContainText('Synthetic barberB');
    await grant('view_other_availability',false);
  });
  await test(`${mode}-SES03-password`,async()=>{
    await db.exec('reset role');
    await q("update auth.users set raw_app_meta_data=jsonb_build_object('must_change_password',true,'password_reset_nonce',$1::text),encrypted_password='synthetic-temporary' where id=$2",[crypto.randomUUID(),user.id]);
    await as(user.id);
    await page.evaluate(()=>window.dispatchEvent(new Event('focus')));
    await page.waitForURL('**/change-password');
    await expect(page.locator('.dc-sidebar')).toHaveCount(0);
    await page.locator('input[name="password"]').fill('synthetic-new-password');
    await page.getByRole('button',{name:'Update password',exact:true}).click();
    await page.waitForURL('**/dashboard');
    assert.equal(await scalar('select password_change_required()'),false);
  });
  await test(`${mode}-logout`,async()=>{
    if(mode==='mobile') {
      await page.getByRole('button',{name:'Menu',exact:true}).click();
      await page.getByRole('dialog',{name:'More options'}).getByRole('button',{name:'Logout',exact:true}).click();
    } else {
      await page.getByRole('button',{name:/Account menu for/}).click();
      await page.getByRole('menuitem',{name:'Logout',exact:true}).click();
    }
    await page.waitForURL('**/auth/login'); await go('/payments'); assert.equal(new URL(page.url()).pathname,'/auth/login');
  });
  await test(`${mode}-SES07-tabs`,async()=>{
    const signInTab=async target=>{
      await target.goto(origin+'/auth/login'); await target.waitForLoadState('networkidle');
      await target.locator('input[name="mobile"]').fill(user.email);
      await target.locator('input[name="pwd"]').fill('synthetic-fixture-password');
      await target.locator('button[type="submit"]').click();
      await target.waitForURL('**/dashboard'); await target.waitForLoadState('networkidle');
    };
    const signOutTab=async target=>{
      if(mode==='mobile') {
        await target.getByRole('button',{name:'Menu',exact:true}).click();
        await target.getByRole('dialog',{name:'More options'}).getByRole('button',{name:'Logout',exact:true}).click();
      } else {
        await target.getByRole('button',{name:/Account menu for/}).click();
        await target.getByRole('menuitem',{name:'Logout',exact:true}).click();
      }
    };
    await signInTab(page);
    const second=await context.newPage();
    second.on('pageerror',e=>errors.push({mode,message:'tab2: '+e.message}));
    second.on('console',msg=>{if(msg.type()==='error' && !msg.text().includes('Failed to load resource')) errors.push({mode,message:'tab2: '+msg.text().slice(0,1500)});});
    try {
      // Tab 2 restores the shared session and loads its own dashboard data.
      await second.goto(origin+'/dashboard'); await second.waitForLoadState('networkidle');
      assert.equal(new URL(second.url()).pathname,'/dashboard');
      await expect(second.locator('.dash-kpi').first()).toBeVisible();
      // Logout in tab 2 moves tab 1 to login without a reload.
      await signOutTab(second);
      await second.waitForURL('**/auth/login');
      await page.waitForURL('**/auth/login');
      await expect(page.locator('input[name="pwd"]')).toBeVisible();
      await expect(page.locator('.dc-sidebar')).toHaveCount(0);
      // Reload after cross-tab logout keeps both tabs signed out.
      await page.reload(); await page.waitForLoadState('networkidle');
      assert.equal(new URL(page.url()).pathname,'/auth/login');
      await second.reload(); await second.waitForLoadState('networkidle');
      assert.equal(new URL(second.url()).pathname,'/auth/login');
      // Sign in again, then logout in tab 1 and check propagation to tab 2.
      await signInTab(page);
      await second.goto(origin+'/dashboard'); await second.waitForLoadState('networkidle');
      assert.equal(new URL(second.url()).pathname,'/dashboard');
      await signOutTab(page);
      await page.waitForURL('**/auth/login');
      await second.waitForURL('**/auth/login');
      await expect(second.locator('input[name="pwd"]')).toBeVisible();
      // The old tab cannot return by reload or by direct URL.
      await second.reload(); await second.waitForLoadState('networkidle');
      assert.equal(new URL(second.url()).pathname,'/auth/login');
      for(const path of ['/dashboard','/payments']) {
        await second.goto(origin+path); await second.waitForLoadState('networkidle');
        assert.equal(new URL(second.url()).pathname,'/auth/login');
      }
    } finally { await second.close(); }
  });
  await test(`${mode}-SES01-invalid-login`,async()=>{
    await go('/auth/login');
    await page.locator('input[name="mobile"]').fill(user.email);
    await page.locator('input[name="pwd"]').fill('synthetic-wrong-password');
    await page.locator('button[type="submit"]').click();
    await expect(page.locator('body')).toContainText(/Invalid login credentials/i);
    assert.equal(new URL(page.url()).pathname,'/auth/login');
    const keys=await page.evaluate(()=>Object.keys(localStorage).filter(k=>k.endsWith('-auth-token')));
    assert.equal(keys.length,0,'Invalid login stored a session');
  });
  await test(`${mode}-SES02-recovery`,async()=>{
    await go('/auth/login');
    await page.getByRole('button',{name:'Forgot password?'}).click();
    const dialog=page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await dialog.locator('#resetMobile').fill('9876543210');
    await dialog.getByRole('button',{name:'Send OTP',exact:true}).click();
    await expect(dialog).toContainText('Enter the 6-digit code sent to 9876543210.');
    await dialog.getByRole('button',{name:'Change number or resend',exact:true}).click();
    await dialog.getByRole('button',{name:'Send the code to my email instead'}).click();
    await dialog.locator('#resetEmail').fill(user.email);
    await dialog.getByRole('button',{name:'Send code by email',exact:true}).click();
    await expect(dialog).toContainText('Enter the 6-digit code sent to '+user.email+'.');
    await dialog.locator('#resetOtp').fill('123456');
    await dialog.getByRole('button',{name:'Verify code',exact:true}).click();
    await expect(dialog).toContainText('Choose a new password of at least 8 characters.');
    await dialog.locator('#resetPassword').fill('synthetic-recovered-password');
    await dialog.getByRole('button',{name:'Update password',exact:true}).click();
    await expect(page.locator('body')).toContainText('Password updated. Sign in with your new password.');
    await db.exec('reset role');
    const hash=await scalar('select encrypted_password from auth.users where id=$1',[user.id]);
    await as(user.id);
    assert.ok(String(hash).startsWith('synthetic-changed-'));
    assert.equal(new URL(page.url()).pathname,'/auth/login');
    const keys=await page.evaluate(()=>Object.keys(localStorage).filter(k=>k.endsWith('-auth-token')));
    assert.equal(keys.length,0,'Recovery flow did not end signed out');
  });
  await test(`${mode}-ACT01-ACT03-login-password`,async()=>{
    await go('/auth/login');
    await page.locator('input[name="mobile"]').fill(user.email);
    await page.locator('input[name="pwd"]').fill('synthetic-fixture-password');
    await page.locator('button[type="submit"]').click();
    await page.waitForURL('**/dashboard'); await page.waitForLoadState('networkidle');
    await page.reload(); await page.waitForLoadState('networkidle');
    assert.equal(new URL(page.url()).pathname,'/dashboard');
    await go('/my/profile');
    await page.locator('input[name="password"]').fill('short');
    await page.getByRole('button',{name:'Update password',exact:true}).click();
    await expect(page.getByRole('alert')).toContainText('Use at least 8 characters.');
    await page.locator('input[name="password"]').fill('synthetic-profile-password');
    await page.getByRole('button',{name:'Update password',exact:true}).click();
    await expect(page.getByRole('status')).toContainText('Password updated.');
    await db.exec('reset role');
    const hash=await scalar('select encrypted_password from auth.users where id=$1',[user.id]);
    await as(user.id);
    assert.ok(String(hash).startsWith('synthetic-changed-'));
  });
  await test(`${mode}-SES04-refresh`,async()=>{
    const key=await page.evaluate(()=>Object.keys(localStorage).find(k=>k.endsWith('-auth-token')));
    assert.ok(key,'Stored session key exists');
    const expire=refresh=>page.evaluate(([k,r])=>{
      const stored=JSON.parse(localStorage.getItem(k));
      stored.expires_at=Math.floor(Date.now()/1000)-3600; stored.expires_in=-3600; stored.refresh_token=r;
      localStorage.setItem(k,JSON.stringify(stored));
    },[key,refresh]);
    const before=authEvents.length;
    await expire('synthetic-refresh-valid');
    await go('/dashboard');
    await expect(page.locator('.dash-kpi').first()).toBeVisible();
    assert.equal(new URL(page.url()).pathname,'/dashboard');
    assert.ok(authEvents.slice(before).some(e=>e.grant==='refresh_token' && e.refresh==='synthetic-refresh-valid'),'Expired session did not refresh');
    const refreshed=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)), key);
    assert.ok(refreshed.expires_at>Math.floor(Date.now()/1000),'Refreshed session expiry is not in the future');
    await expire('synthetic-refresh-revoked');
    await go('/dashboard');
    await page.waitForURL('**/auth/login');
    await expect(page.locator('input[name="pwd"]')).toBeVisible();
    await go('/dashboard'); assert.equal(new URL(page.url()).pathname,'/auth/login');
  });
  await test(`${mode}-SES05-archived`,async()=>{
    await go('/auth/login');
    await page.locator('input[name="mobile"]').fill(user.email);
    await page.locator('input[name="pwd"]').fill('synthetic-fixture-password');
    await page.locator('button[type="submit"]').click(); await page.waitForURL('**/dashboard'); await page.waitForLoadState('networkidle');
    await db.exec('reset role'); await as(users.ownerA);
    await q('update employees set active=false where id=$1',[e.barberA]);
    await as(user.id);
    await page.evaluate(()=>window.dispatchEvent(new Event('focus')));
    await expect(page).toHaveURL(/\/account-locked$/);
    await expect(page.locator('.dc-sidebar')).toHaveCount(0);
    await expect(page.getByText('Access suspended',{exact:true})).toBeVisible();
    await page.getByRole('button',{name:'Sign out',exact:true}).click();
    await page.waitForURL('**/auth/login');
  });
  if(process.env.EMPLOYEE_TRACE!=='0') await context.tracing.stop({path:`${base}/${mode}-trace.zip`}); await context.close(); await db.close();
 }
} finally { await browser.close(); await new Promise(r=>server.close(r)); }
writeFileSync(`${base}/browser-results.json`,JSON.stringify({scope:'Actual Angular with intercepted requests executed against disposable SQL; synthetic Auth',results,errors,external},null,2));
console.log(`${results.filter(r=>r.status==='PASS').length}/${results.length} passed; ${errors.length} page errors`);
process.exitCode=results.some(r=>r.status==='FAIL')||errors.length?1:0;
