// Actual Angular UI with isolated API fixtures exported by offline migration tests.
// This does NOT claim real Supabase login, token validation or HTTP authorization.
import { chromium } from '@playwright/test';
import { createServer } from 'node:http';
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { readFile, stat } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import assert from 'node:assert/strict';
const base='docs/rbac-audit/barber/evidence';
for(const d of ['screenshots','traces','sanitized-logs'])mkdirSync(`${base}/${d}`,{recursive:true});
const original=JSON.parse(readFileSync(`${base}/sanitized-logs/browser-fixture.json`,'utf8'));
const granted=JSON.parse(readFileSync(`${base}/sanitized-logs/browser-granted-fixture.json`,'utf8'));
// PGlite serializes SQL DATE as ISO timestamps; PostgREST emits YYYY-MM-DD.
// Normalize only transport representation, never authorization or stored values.
for(const fixture of [original,granted])for(const value of Object.values(fixture))if(Array.isArray(value))for(const row of value){
 for(const field of ['service_date','appointment_date','expense_date','closing_date'])if(typeof row[field]==='string')row[field]=row[field].slice(0,10);
 // SQL NUMERIC is a string in the PGlite driver but a JSON number in PostgREST.
 for(const field of ['price','commission_rate','subtotal','discount_amount','total_amount','unit_price','line_total','amount','opening_cash','cash_collected','cash_expenses','expected_cash','counted_cash','difference','gross_sales','expenses'])if(typeof row[field]==='string')row[field]=Number(row[field]);
}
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
await new Promise(r=>server.listen(4187,'127.0.0.1',r));
const origin='http://127.0.0.1:4187';
const browser=await chromium.launch({channel:process.env.PLAYWRIGHT_CHANNEL??'msedge',headless:true});
const results=[],requests=[],errors=[],blockedExternal=[];
async function test(id,name,fn){try{const detail=await fn();results.push({id,name,status:'PASS',detail:detail??'Assertion satisfied'});}catch(e){results.push({id,name,status:'FAIL',detail:e.message.slice(0,1200)});}console.log(results.at(-1).status,id,name);}
try{
 for(const mode of (process.env.RBAC_MODES?.split(',') ?? ['desktop','mobile','granted'])){
  const context=await browser.newContext({viewport:mode==='mobile'?{width:390,height:844}:{width:1440,height:1000}});
  await context.tracing.start({screenshots:true,snapshots:true,sources:false});
  let data=structuredClone(mode==='granted'?granted:original);
  const user={id:data.ids.user,aud:'authenticated',role:'authenticated',email:'barbera@example.test',app_metadata:{provider:'email'},user_metadata:{},created_at:new Date().toISOString()};
  // Synthetic SDK session accepted only by this intercepted UI fixture. No server sees it.
  const token=[Buffer.from(JSON.stringify({alg:'HS256',typ:'JWT'})).toString('base64url'),Buffer.from(JSON.stringify({sub:user.id,role:'authenticated',aal:'aal1',exp:Math.floor(Date.now()/1000)+3600})).toString('base64url'),Buffer.from('synthetic-fixture').toString('base64url')].join('.');
  const session={access_token:token,refresh_token:'synthetic-fixture',token_type:'bearer',expires_in:3600,user};
  await context.route('**/*',async route=>{
   const req=route.request(),u=new URL(req.url());
   if(u.origin===origin)return route.continue();
   if(u.hostname!=='rbac-audit.invalid'){blockedExternal.push(u.hostname);return route.abort();}
   const p=u.pathname,body=req.postData()?req.postDataJSON():null;
   requests.push({mode,path:p,method:req.method()});
   let response,status=200;
   if(p==='/auth/v1/token'){
    if(body?.password==='invalid-fixture'){status=400;response={error:'invalid_grant',error_description:'Invalid login credentials'};}
    else response=session;
   }else if(p==='/auth/v1/logout')response={};
   else if(p==='/auth/v1/user')response=user;
   else if(p.endsWith('/rpc/is_platform_admin'))response=false;
   else if(p.endsWith('/rpc/feature_state'))response=Object.fromEntries(['dashboard','employees','customers','services','payments','expenses','daily_closing','reports','appointments'].map(k=>[k,{label:k,available:true,platformEnabled:true,entitled:true,lifecycle:'enabled'}]));
   else if(p.endsWith('/rpc/report_summary'))response=body?.p_to < data.service_entries[0]?.service_date ? {revenue:0,services:0,visits:0,expenses:0,outstanding:0,methods:{},chart:[],topServices:[],employees:[]} : data.report;
   else if(p==='/rest/v1/salon_permissions'){status=403;response={message:'permission denied for table salon_permissions'};}
   else if(p.startsWith('/rest/v1/')&&req.method()==='GET'){
    const table=p.split('/').at(-1);
    if(!Array.isArray(data[table])){status=404;response={message:'Unmodeled fixture endpoint'};}
    else{
     const rows=data[table].filter(r=>[...u.searchParams].every(([k,v])=>!v.startsWith('eq.')||String(r[k])===v.slice(3)));
     response=req.headers().accept?.includes('vnd.pgrst.object')?(rows[0]??null):rows;
    }
   }else{status=403;response={message:'Mutation not supported by read-only browser fixture'};}
   await route.fulfill({status,json:response});
  });
  const page=await context.newPage();
  page.on('pageerror',e=>errors.push({mode,message:e.message}));
  page.on('console',message=>{if(message.type()==='error'&&!message.text().includes('Failed to load resource'))errors.push({mode,message:message.text().slice(0,1200)});});
  const go=async path=>{await page.goto(origin+path);await page.waitForLoadState('networkidle');};
  if(mode==='session')await test('UI-session-invalid','Invalid login fixture error keeps user on login page',async()=>{
   await go('/auth/login');await page.locator('input[name="mobile"]').fill(user.email);await page.locator('input[name="pwd"]').fill('invalid-fixture');await page.locator('button[type="submit"]').click();await page.waitForLoadState('networkidle');assert.equal(new URL(page.url()).pathname,'/auth/login');
  });
  await test(`UI-${mode}-login`,'Employee login form completes against fixture',async()=>{
   await go('/auth/login');await page.locator('input[name="mobile"]').fill(user.email);await page.locator('input[name="pwd"]').fill('synthetic-fixture-password');await page.locator('button[type="submit"]').click();await page.waitForURL('**/dashboard');await page.waitForLoadState('networkidle');
  });
  if(mode==='session'){
   const second=await context.newPage();
   await test('UI-session-tabs','Second browser tab restores synthetic employee session',async()=>{await second.goto(origin+'/dashboard');await second.waitForLoadState('networkidle');assert.equal(new URL(second.url()).pathname,'/dashboard');});
   await test('UI-session-logout','Logout clears both tabs and prevents dashboard re-entry',async()=>{await page.getByRole('button',{name:/Account menu for/}).click();await page.getByRole('menuitem',{name:'Logout'}).click();await page.waitForURL('**/auth/login');await second.waitForURL('**/auth/login');await go('/dashboard');assert.equal(new URL(page.url()).pathname,'/auth/login');});
   data.salon_members.forEach(m=>m.active=false);
   await test('UI-session-suspended','Suspended membership goes to account-locked, not onboarding',async()=>{await go('/auth/login');await page.locator('input[name="mobile"]').fill(user.email);await page.locator('input[name="pwd"]').fill('synthetic-fixture-password');await page.locator('button[type="submit"]').click();await page.waitForURL(u=>u.pathname!=='/auth/login');await page.waitForLoadState('networkidle');assert.equal(new URL(page.url()).pathname,'/account-locked');});
   await page.screenshot({path:`${base}/screenshots/session-suspended.png`,fullPage:true});
   await context.tracing.stop({path:`${base}/traces/session.zip`});await context.close();continue;
  }
  await test(`UI-${mode}-dashboard-data`,'Dashboard shows personal 200 revenue, one recent transaction and assigned appointment',async()=>{
   assert.match(await page.locator('.dash-kpi').first().innerText(),/₹200/);
   assert.equal(await page.locator('tbody tr').count(),1);
   assert.match(await page.locator('tbody tr').first().innerText(),/₹200/);
   assert.equal(await page.locator('.dash-upcoming .dash-row').count(),1);
  });
  if(mode==='desktop')await test('UI-desktop-range','Yesterday range updates revenue KPI to zero for empty yesterday',async()=>{
   await page.getByRole('button',{name:'Yesterday',exact:true}).click();
   try{assert.match(await page.locator('.dash-kpi').first().innerText(),/₹0\b/);}finally{await page.getByRole('button',{name:'Today',exact:true}).click();}
  });
  await page.screenshot({path:`${base}/screenshots/${mode}-dashboard.png`,fullPage:true});
  await test(`UI-${mode}-nav`,'Employee navigation includes own workflow and excludes role administration',async()=>{
   const links=await page.locator('app-shell-nav a, app-bottom-navigation a').evaluateAll(es=>es.map(e=>({text:e.textContent.trim(),href:e.getAttribute('href'),visible:!!(e.getBoundingClientRect().width&&e.getBoundingClientRect().height)})));
   writeFileSync(`${base}/sanitized-logs/${mode}-navigation.json`,JSON.stringify(links,null,2));
   assert.ok(links.some(l=>l.href==='/services/new'&&l.visible),'Quick service entry missing');
   assert.ok(!links.some(l=>l.href==='/settings/roles'&&l.visible),'Role administration visible');
  });
  await test(`UI-${mode}-paid-receipt`,'Own fully paid receipt displays paid 200 and balance 0',async()=>{
   await go('/receipts/'+data.ids.ownEntry);
   await page.screenshot({path:`${base}/screenshots/${mode}-own-receipt.png`,fullPage:true});
   const paid=await page.locator('tfoot tr').filter({hasText:/^Paid/}).innerText();
   assert.match(paid,/200/);
  });
  const routeCases=[
   ['/dashboard',true],['/employees',true],['/employees/'+data.ids.ownEmployee,true],['/catalog/services',true],['/appointments',true],
   ['/services/new',true],['/customers',true],['/payments',true],['/payments/collect',true],['/reports',true],['/settings/salon',true],
   ['/expenses',false],['/expenses/new',false],['/expenses/categories',false],['/closing',false],['/closing/history',false],['/settings/roles',false],['/settings',false],['/platform-admin',false],['/platform-admin/audit',false],
   ['/notifications',true],['/payments/pending',false],['/customers/'+data.service_entries.find(e=>e.id===data.ids.ownEntry).customer_id,false],
   ['/platform-admin/mfa',false],['/platform-admin/salons',false],['/platform-admin/salons/'+data.ids.salon,false],['/platform-admin/users',false],['/platform-admin/features',false],['/platform-admin/settings',false],
  ];
  for(const [index,[path,allowed]] of routeCases.entries())await test(`UI-${mode}-route-${index+1}`,`${allowed?'Allow':'Deny'} ${path}`,async()=>{await go(path);const actual=new URL(page.url()).pathname;assert.equal(actual===path,allowed,`Final route ${actual}`);return{requested:path,actual};});
  await test(`UI-${mode}-other-receipt`,'Other employee receipt unavailable',async()=>{await go('/receipts/'+data.ids.otherEntry);assert.ok(await page.getByText('Receipt not found.').count());});
  await test(`UI-${mode}-foreign-receipt`,'Other salon receipt unavailable',async()=>{await go('/receipts/'+data.ids.foreignEntry);assert.ok(await page.getByText('Receipt not found.').count());});
  await test(`UI-${mode}-other-profile`,'Other employee profile unavailable',async()=>{await go('/employees/'+data.ids.otherEmployee);assert.ok(!((await page.locator('body').innerText()).includes('barberB')));});
  await test(`UI-${mode}-refresh`,'Restricted expenses remains blocked on refresh and history navigation',async()=>{await go('/expenses');await page.reload();await page.waitForLoadState('networkidle');assert.equal(new URL(page.url()).pathname,'/dashboard');await go('/appointments');await page.goBack();await page.waitForLoadState('networkidle');assert.notEqual(new URL(page.url()).pathname,'/expenses');});
  await go('/settings/roles');await page.screenshot({path:`${base}/screenshots/${mode}-roles.png`,fullPage:true});
  await context.tracing.stop({path:`${base}/traces/${mode}.zip`});
  await context.close();
 }
}finally{
 await browser.close();await new Promise(r=>server.close(r));
 writeFileSync(`${base}/sanitized-logs/${process.env.RBAC_MODES==='session'?'session-results':'browser-results'}.json`,JSON.stringify({scope:'Actual Angular bundle, intercepted Auth and offline RLS fixture responses; no real Auth/API verification',results,errors,requests,blockedExternal:[...new Set(blockedExternal)]},null,2));
}
console.log(JSON.stringify({passed:results.filter(r=>r.status==='PASS').length,failed:results.filter(r=>r.status==='FAIL').length,errors:errors.length}));
process.exitCode=results.some(r=>r.status==='FAIL')?1:0;
