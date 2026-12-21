import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {resolve,extname,sep} from 'node:path';
import {createClient} from '@supabase/supabase-js';
import {chromium,firefox,webkit} from '@playwright/test';
const dir='docs/e2e-audit/evidence',results=[],network=[],browsers=[],perf=[];
fs.mkdirSync(dir+'/screenshots',{recursive:true});
const source=fs.readFileSync('src/environments/environment.ts','utf8');
const url=source.match(/supabaseUrl:\s*['"]([^'"]+)/)[1],key=source.match(/supabasePublishableKey:\s*['"]([^'"]+)/)[1];
const email=process.env.AUDIT_LOGIN_EMAIL,password=process.env.AUDIT_LOGIN_PASSWORD;
const options={auth:{persistSession:false,autoRefreshToken:false}};
const client=createClient(url,key,options),anon=createClient(url,key,options);
async function check(id,requirements,name,fn){const start=Date.now();let status='Passed',actual='Assertions passed';try{await fn();}catch(e){status='Failed';actual=e.message.replaceAll(email??'REDACT', '[test account]');}results.push({id,requirements,name,status,actual,started:new Date(start).toISOString(),durationMs:Date.now()-start});fs.writeFileSync(dir+'/live-tests.json',JSON.stringify(results,null,2));console.log(status+' '+id+' '+name);}
const root=resolve('dist/DadhiCuting/browser');
const server=createServer((req,res)=>{let p=resolve(root,'.'+new URL(req.url,'http://localhost').pathname);if(!p.startsWith(root+sep)&&p!==root){res.writeHead(403).end();return;}if(!fs.existsSync(p)||!fs.statSync(p).isFile())p=resolve(root,'index.html');res.setHeader('Content-Type',({'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.png':'image/png'})[extname(p)]??'application/octet-stream');res.end(fs.readFileSync(p));});
await new Promise(r=>server.listen(4174,'127.0.0.1',r));
let browser;
try{
 for(const [name,type,launch] of [['Edge',chromium,{channel:'msedge'}],['Chrome',chromium,{channel:'chrome'}],['Firefox',firefox,{}],['WebKit',webkit,{}]]){
  try{const b=await type.launch({...launch,headless:true});const p=await b.newPage();await p.goto('http://127.0.0.1:4174/auth/login');await p.getByRole('button',{name:'Sign in',exact:true}).waitFor();browsers.push({browser:name,status:'Passed',scope:'Signed-out production-build login screen only',version:b.version()});await b.close();}catch(e){browsers.push({browser:name,status:'Blocked',reason:e.message.split('\n')[0]});}
 }
 fs.writeFileSync(dir+'/browsers.json',JSON.stringify(browsers,null,2));
 await check('LIVE-HEALTH',[],'Hosted authentication endpoint',async()=>{const r=await fetch(url+'/auth/v1/health',{headers:{apikey:key}});assert.equal(r.status,200);});
 await check('LIVE-INVALID',['AUTH-010'],'Incorrect password is rejected',async()=>{const {error}=await anon.auth.signInWithPassword({email,password:password+'-invalid'});assert.ok(error);assert.equal(error.status,400);});
 await check('LIVE-ANON',['AUTH-011','ROLE-009','ROLE-010'],'Anonymous customer reads denied',async()=>{const {data,error}=await anon.from('customers').select('id').limit(1);assert.ok(error||data?.length===0);});
 const auth=await client.auth.signInWithPassword({email,password});if(auth.error)throw auth.error;
 const members=await client.from('salon_members').select('salon_id,role').eq('user_id',auth.data.user.id);if(members.error)throw members.error;const salon=members.data[0].salon_id;
 const business=await client.from('salons').select('timezone,language').eq('id',salon).single();if(business.error)throw business.error;
 const day=new Intl.DateTimeFormat('en-CA',{timeZone:business.data.timezone,year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
 const dataset={};for(const table of ['employees','customers','services','service_entries','payments','expenses']){const r=await client.from(table).select('id',{count:'exact',head:true}).eq('salon_id',salon);if(r.error)throw r.error;dataset[table]=r.count;}
 fs.writeFileSync(dir+'/live-dataset.json',JSON.stringify({target:'Existing dedicated temporary test salon; no audit writes',counts:dataset,timezone:business.data.timezone},null,2));
 for(const [table,columns,requirements] of [['customers','active',['CUST-005','CUST-002','CUST-006','CUST-007']],['services','description,image_url',['SVC-009','SVC-010']],['salons','date_format,receipt_preferences',['SET-005','SET-008']]]) await check('LIVE-CONTRACT-'+table.toUpperCase(),requirements,'Hosted schema supports current '+table+' fields',async()=>{const q=client.from(table).select(columns).limit(1);const r=await (table==='salons'?q.eq('id',salon):q.eq('salon_id',salon));if(r.error)throw r.error;});
 await check('LIVE-RECONCILE',['DASH-001','DASH-005','DASH-007','DASH-008','DASH-013','REP-015'],'Read-only report reconciles dedicated test salon records',async()=>{
  const [r,e,p,x]=await Promise.all([client.rpc('report_summary',{p_salon:salon,p_from:day,p_to:day}),client.from('service_entries').select('total_amount,status').eq('salon_id',salon).eq('service_date',day),client.from('payments').select('amount').eq('salon_id',salon),client.from('expenses').select('amount').eq('salon_id',salon).eq('expense_date',day)]);
  for(const q of [r,e,p,x])if(q.error)throw q.error;
  assert.equal(r.data.revenue,e.data.filter(v=>v.status==='completed').reduce((s,v)=>s+Number(v.total_amount),0));assert.equal(r.data.expenses,x.data.reduce((s,v)=>s+Number(v.amount),0));
  fs.writeFileSync(dir+'/live-reconciliation.json',JSON.stringify({report:r.data,datasetCounts:dataset,note:'Empty test salon; does not validate populated financial histories'},null,2));
 });
 browser=await chromium.launch({channel:'msedge',headless:true});const page=await browser.newPage({viewport:{width:390,height:844}});const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('response',r=>{if(r.url().startsWith(url)){const request=r.request(),t=request.timing();network.push({path:new URL(r.url()).pathname,status:r.status(),method:request.method(),durationMs:t.responseEnd>=0?t.responseEnd:null});}});
 await page.route('https://*.supabase.co/**',async route=>{const request=route.request(),path=new URL(request.url()).pathname;const readRpc=['/rpc/report_summary','/rpc/feature_state','/rpc/is_platform_admin','/rpc/member_activity','/rpc/get_member_activity'];const safe=request.method()==='GET'||request.method()==='HEAD'||request.method()==='OPTIONS'||path.startsWith('/auth/')||path.startsWith('/storage/v1/object/sign/')||readRpc.some(p=>path.endsWith(p));if(!safe){console.log('Blocked audit write to '+path);await route.abort('blockedbyclient');return;}await route.continue();});
 await page.addInitScript(()=>{window.__auditPerf={lcp:null,cls:0};try{new PerformanceObserver(list=>{for(const e of list.getEntries())window.__auditPerf.lcp=e.startTime}).observe({type:'largest-contentful-paint',buffered:true});new PerformanceObserver(list=>{for(const e of list.getEntries())if(!e.hadRecentInput)window.__auditPerf.cls+=e.value}).observe({type:'layout-shift',buffered:true});}catch{}});
 await check('LIVE-GUARD',['AUTH-008','AUTH-009'],'Protected route redirects signed-out browser',async()=>{await page.goto('http://127.0.0.1:4174/dashboard');await page.waitForURL('**/auth/login');});
 await check('LIVE-LOGIN',['AUTH-002','ROLE-001'],'Owner signs in through real UI/API',async()=>{await page.locator('input[name=mobile]').fill(email);await page.locator('input[name=pwd]').fill(password);await page.getByRole('button',{name:'Sign in',exact:true}).click();await page.waitForURL('**/dashboard',{timeout:45000});await page.getByText('Business overview').waitFor();});
 await check('LIVE-SESSION',['AUTH-006'],'Session survives page reload',async()=>{await page.reload();await page.getByText('Business overview').waitFor();});
 for(const route of ['dashboard','settings/salon','employees','customers','catalog/services','services/new','payments','expenses','closing','reports','settings','appointments','notifications']){
  await check('LIVE-PAGE-'+route.replaceAll('/','-').toUpperCase(),[],'Read-only page '+route,async()=>{
    const start=Date.now();await page.goto('http://127.0.0.1:4174/'+route);await page.waitForLoadState('networkidle');assert.equal(new URL(page.url()).pathname,'/'+route);
    const measures=await page.evaluate(()=>({paint:window.__auditPerf,resources:performance.getEntriesByType('resource').length,domNodes:document.querySelectorAll('*').length,heapBytes:performance.memory?.usedJSHeapSize??null}));perf.push({route,loadToIdleMs:Date.now()-start,...measures});
    await page.screenshot({path:dir+'/screenshots/LIVE-'+route.replaceAll('/','-')+'.png',fullPage:true});
  });
 }
 await check('LIVE-LOGOUT',['AUTH-003'],'Logout clears session and protected route access',async()=>{await page.goto('http://127.0.0.1:4174/settings');await page.getByRole('button',{name:/log\s*out/i}).click();await page.waitForURL('**/auth/login');await page.goto('http://127.0.0.1:4174/dashboard');await page.waitForURL('**/auth/login');});
 await check('LIVE-CONSOLE',[],'No runtime exceptions',async()=>assert.deepEqual(errors,[]));
 await check('LIVE-NETWORK',[],'No failed backend requests during signed-in page reads',async()=>assert.deepEqual(network.filter(r=>r.status>=400),[]));
 fs.writeFileSync(dir+'/live-network.json',JSON.stringify(network,null,2));fs.writeFileSync(dir+'/performance.json',JSON.stringify({environment:'Local production bundle; Windows desktop; Edge headless mobile viewport; real WAN Supabase; no throttling; single run per page',dataset,measurements:perf,fieldMetrics:false,inp:'Not measured'},null,2));
}finally{if(browser)await browser.close();await client.auth.signOut();await new Promise(r=>server.close(r));}
