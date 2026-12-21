// Browser integration with a deterministic API fixture, never production records.
import { chromium } from '@playwright/test';
import { createServer } from 'node:http';
import { readFile, stat, mkdir, writeFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import assert from 'node:assert/strict';
const root = resolve('dist/DadhiCuting/browser');
const server = createServer(async (req, res) => {
  try {
    let path = resolve(root, '.' + new URL(req.url, 'http://localhost').pathname);
    if (!path.startsWith(root + sep) && path !== root) {
      res.writeHead(403).end();
      return;
    }
    try {
      if (!(await stat(path)).isFile()) path = resolve(root, 'index.html');
    } catch {
      path = resolve(root, 'index.html');
    }
    res.setHeader(
      'Content-Type',
      {
        '.js': 'text/javascript',
        '.css': 'text/css',
        '.html': 'text/html',
        '.png': 'image/png',
        '.svg': 'image/svg+xml',
      }[extname(path)] ?? 'application/octet-stream',
    );
    res.end(await readFile(path));
  } catch {
    res.writeHead(500).end();
  }
});
await new Promise((r) => server.listen(4173, '127.0.0.1', r));
const browser = await chromium.launch({
  channel: process.env.PLAYWRIGHT_CHANNEL ?? 'msedge',
  headless: true,
});
let passed = 0;
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const uid = '10000000-0000-0000-0000-000000000001',
    salon = '20000000-0000-0000-0000-000000000001';
  const day = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
  const now = new Date().toISOString();
  const db = {
    salons: [
      {
        id: salon,
        name: 'Test Salon',
        phone: '+91 9876543210',
        address: 'Pune',
        opening_hours: { opening: '09:00', closing: '21:00' },
        timezone: 'Asia/Kolkata',
        language: 'en',
        date_format: 'DD/MM/YYYY',
        receipt_preferences: {},
        name_marathi: '',
        tagline: '',
        tagline_marathi: '',
      },
    ],
    salon_members: [
      {
        id: crypto.randomUUID(),
        salon_id: salon,
        user_id: uid,
        role: 'owner',
        active: true,
        created_at: now,
      },
    ],
    user_profiles: [{ id: uid, full_name: 'Test Owner' }],
    employees: [],
    customers: [],
    services: [],
    service_categories: [{ id: crypto.randomUUID(), salon_id: salon, name: 'Hair', active: true }],
    service_entries: [],
    service_entry_items: [],
    payments: [],
    expenses: [],
    expense_categories: [{ id: crypto.randomUUID(), salon_id: salon, name: 'Shop supplies' }],
    daily_closings: [],
    appointments: [],
    notifications: [],
  };
  const user = {
    id: uid,
    aud: 'authenticated',
    role: 'authenticated',
    email: 'owner@example.test',
    app_metadata: { provider: 'email' },
    user_metadata: {},
    created_at: now,
  };
  const token = [
    { alg: 'HS256', typ: 'JWT' },
    { sub: uid, role: 'authenticated', exp: Math.floor(Date.now() / 1000) + 3600 },
    'fixture',
  ]
    .map((p, i) => (i < 2 ? Buffer.from(JSON.stringify(p)).toString('base64url') : p))
    .join('.');
  const session = {
    access_token: token,
    refresh_token: 'fixture',
    token_type: 'bearer',
    expires_in: 3600,
    expires_at: Math.floor(Date.now() / 1000) + 3600,
    user,
  };
  let loginCount = 0;
  await page.route('https://*.supabase.co/**', async (route) => {
    const req = route.request(),
      url = new URL(req.url()),
      path = url.pathname,
      body = req.postDataJSON();
    let response;
    if (path.endsWith('/auth/v1/token')) {
      loginCount++;
      response = session;
    } else if (path.endsWith('/auth/v1/logout')) response = {};
    else if (path.endsWith('/auth/v1/user')) response = user;
    else if (path.includes('/rpc/is_platform_admin')) {
      // Platform guard verdict: the fixture account is not an administrator.
      response = false;
    } else if (path.includes('/rpc/feature_state')) {
      // Server-evaluated entitlements, mirroring the registry lifecycle rules:
      // implemented + platform-available flags for this salon.
      const flags = {
        dashboard: true,
        customers: true,
        employees: true,
        services: true,
        payments: true,
        expenses: true,
        daily_closing: true,
        reports: true,
        appointments: true,
        inventory: false,
        whatsapp_notifications: false,
        memberships: false,
        loyalty: false,
        multi_branch: false,
      };
      response = Object.fromEntries(
        Object.entries(flags).map(([key, available]) => [
          key,
          {
            label: key,
            description: '',
            lifecycle: available ? 'enabled' : 'planned',
            platformEnabled: available,
            available,
            entitled: true,
          },
        ]),
      );
    } else if (path.includes('/rpc/report_summary')) {
      const entries = db.service_entries.filter(
        (e) => e.service_date >= body.p_from && e.service_date <= body.p_to,
      );
      const methods = {};
      for (const p of db.payments)
        methods[p.payment_method] = (methods[p.payment_method] ?? 0) + p.amount;
      response = {
        revenue: entries.reduce((s, e) => s + e.total_amount, 0),
        services: db.service_entry_items.length,
        visits: entries.length,
        expenses: db.expenses.reduce((s, e) => s + e.amount, 0),
        outstanding:
          db.service_entries.reduce((s, e) => s + e.total_amount, 0) -
          db.payments.reduce((s, p) => s + p.amount, 0),
        methods,
        chart: entries.map((e) => ({ label: e.service_date, value: e.total_amount })),
        topServices: db.services.map((s) => ({
          name: s.name,
          count: db.service_entry_items.filter((i) => i.service_id === s.id).length,
          revenue: db.service_entry_items
            .filter((i) => i.service_id === s.id)
            .reduce((n, i) => n + i.unit_price * i.quantity, 0),
        })),
        employees: db.employees.map((e) => ({
          employee_id: e.id,
          visits: entries.filter((x) => x.employee_id === e.id).length,
          revenue: entries
            .filter((x) => x.employee_id === e.id)
            .reduce((n, x) => n + x.total_amount, 0),
        })),
      };
    } else if (path.includes('/rpc/create_service_entry')) {
      const id = crypto.randomUUID(),
        subtotal = body.p_items.reduce(
          (s, i) => s + db.services.find((x) => x.id === i.service_id).price * i.quantity,
          0,
        );
      db.service_entries.push({
        id,
        salon_id: salon,
        employee_id: body.p_employee,
        customer_id: body.p_customer,
        service_date: day,
        status: 'completed',
        subtotal,
        discount_amount: body.p_discount,
        total_amount: subtotal - body.p_discount,
        notes: '',
        created_at: now,
      });
      for (const item of body.p_items) {
        const s = db.services.find((s) => s.id === item.service_id);
        db.service_entry_items.push({
          id: crypto.randomUUID(),
          salon_id: salon,
          service_entry_id: id,
          service_id: s.id,
          service_name: s.name,
          unit_price: s.price,
          quantity: item.quantity,
        });
      }
      response = id;
    } else if (path.includes('/rpc/record_payment')) {
      for (const p of body.p_parts)
        db.payments.push({
          id: crypto.randomUUID(),
          salon_id: salon,
          service_entry_id: body.p_entry,
          amount: p.amount,
          payment_method: p.method,
          confirmation: body.p_confirmation,
          status: 'paid',
          paid_at: now,
          created_at: now,
        });
      response = body.p_entry;
    } else if (path.includes('/rpc/void_payment')) {
      const i = db.payments.findIndex((p) => p.id === body.p_payment);
      if (i >= 0) db.payments.splice(i, 1);
      response = body.p_payment;
    } else if (path.includes('/rpc/close_business_day')) {
      const cash = db.payments
          .filter((p) => p.payment_method === 'cash')
          .reduce((s, p) => s + p.amount, 0),
        cost = db.expenses
          .filter((e) => e.payment_method === 'cash')
          .reduce((s, e) => s + e.amount, 0);
      const record = {
        id: crypto.randomUUID(),
        salon_id: salon,
        closing_date: day,
        opening_cash: body.p_opening,
        cash_collected: cash,
        cash_expenses: cost,
        expected_cash: body.p_opening + cash - cost,
        counted_cash: body.p_counted,
        difference: body.p_counted - body.p_opening - cash + cost,
        gross_sales: 200,
        expenses: cost,
        services_count: 1,
        closed_by: uid,
        created_at: now,
      };
      db.daily_closings.push(record);
      response = record.id;
    } else {
      const table = path.split('/').at(-1),
        rows = db[table];
      if (!rows) {
        await route.fulfill({ status: 404, json: { message: 'Unknown fixture endpoint ' + path } });
        return;
      }
      if (req.method() === 'POST') {
        const row = {
          id: crypto.randomUUID(),
          created_at: now,
          updated_at: now,
          active: true,
          ...body,
        };
        rows.push(row);
        response = row;
      } else {
        let matching = rows.filter((r) =>
          [...url.searchParams].every(
            ([k, v]) => !v.startsWith('eq.') || String(r[k]) === v.slice(3),
          ),
        );
        if (req.method() === 'PATCH') matching.forEach((r) => Object.assign(r, body));
        if (req.method() === 'DELETE') matching.forEach(r => rows.splice(rows.indexOf(r),1));
        response = (req.headers()['accept'] ?? '').includes('vnd.pgrst.object')
          ? matching[0]
          : matching;
      }
    }
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      headers: {
        'access-control-expose-headers': 'content-range',
        'content-range': `0-${Math.max((Array.isArray(response) ? response.length : 1) - 1, 0)}/${Array.isArray(response) ? response.length : 1}`,
      },
      body: JSON.stringify(response ?? null),
    });
  });
  const out='docs/e2e-audit/evidence';
  await mkdir(out+'/screenshots',{recursive:true});await mkdir(out+'/traces',{recursive:true});
  page.setDefaultTimeout(6000);
  const results=[];
  async function test(id,requirements,name,fn){const start=Date.now();let status='Passed',actual='Assertions passed';try{await fn();}catch(e){status='Failed';actual=e.message;await page.screenshot({path:out+'/screenshots/'+id+'.png',fullPage:true});}results.push({id,requirements,name,status,actual,started:new Date(start).toISOString(),durationMs:Date.now()-start});await writeFile(out+'/targeted-tests.json',JSON.stringify(results,null,2));console.log(status+' '+id);}
  async function go(path){await page.goto('http://127.0.0.1:4173'+path);await page.waitForLoadState('networkidle');}
  await page.context().tracing.start({screenshots:true,snapshots:true});
  await go('/auth/login');await page.locator('input[name=mobile]').fill('owner@example.test');await page.locator('input[name=pwd]').fill('test-password');await page.getByRole('button',{name:'Sign in',exact:true}).click();await page.waitForURL('**/dashboard');
  const employee=crypto.randomUUID(),customer=crypto.randomUUID(),service=crypto.randomUUID(),service2=crypto.randomUUID(),entry=crypto.randomUUID(),entry2=crypto.randomUUID();
  db.employees.push({id:employee,salon_id:salon,full_name:'QA Stylist',phone:'9876543210',designation:'stylist',active:true,created_at:now});
  db.customers.push({id:customer,salon_id:salon,full_name:'QA Repeat Customer',phone:'9876543211',notes:'Synthetic audit customer',active:true,created_at:now});
  db.services.push({id:service,salon_id:salon,category_id:db.service_categories[0].id,name:'QA Haircut',price:200.50,duration_minutes:30,active:true},{id:service2,salon_id:salon,category_id:db.service_categories[0].id,name:'QA Care',price:199.75,duration_minutes:30,active:true});
  for(const [id,total] of [[entry,200.5],[entry2,400.25]])db.service_entries.push({id,salon_id:salon,employee_id:employee,customer_id:customer,service_date:day,status:'completed',subtotal:total,discount_amount:0,total_amount:total,notes:'QA',created_at:now});
  for(const [id,sid,price] of [[entry,service,200.5],[entry2,service,200.5],[entry2,service2,199.75]])db.service_entry_items.push({id:crypto.randomUUID(),salon_id:salon,service_entry_id:id,service_id:sid,service_name:sid===service?'QA Haircut':'QA Care',unit_price:price,quantity:1,line_total:price});
  for(const [method,amount] of [['cash',50.25],['upi',100.1],['card',100]])db.payments.push({id:crypto.randomUUID(),salon_id:salon,service_entry_id:method==='cash'?entry:entry2,payment_method:method,amount,confirmation:'QA manual receipt',paid_at:now,created_at:now});
  db.expenses.push({id:crypto.randomUUID(),salon_id:salon,category_id:db.expense_categories[0].id,amount:20.2,payment_method:'cash',expense_date:day,description:'QA supplies',created_at:now});
  const tomorrow=new Date(day+'T12:00:00Z');tomorrow.setUTCDate(tomorrow.getUTCDate()+1);const next=tomorrow.toISOString().slice(0,10);
  for(const [d,start,end] of [[day,'09:00','10:30'],[next,'15:00','16:00']])db.appointments.push({id:crypto.randomUUID(),salon_id:salon,customer_id:customer,employee_id:employee,appointment_date:d,start_time:start,end_time:end,status:'Booked',notes:'QA Haircut',created_at:now});
  await go('/dashboard');await page.getByText('Business overview').waitFor();
  const number=s=>Number(s.replace(/[^0-9.-]/g,''));
  const card=label=>page.locator('article').filter({has:page.getByText(label,{exact:true})});
  const metric=async(label,expected)=>assert.equal(number(await card(label).locator('strong.dash-value').innerText()),expected,label+' must match the fixture input without rounding or count substitution');
  const dashboardCases=[['01',['DASH-001'],"Today's revenue",600.75],['02',['DASH-004'],"Today's customers",1],['03',['DASH-014'],"Today's transactions",2],['04',['DASH-006'],'Total employees',1],['05',['DASH-005'],'Total services',2],['06',['DASH-015'],'Total customers',1],['07',['DASH-007'],"Today's expenses",20.2],['08',['DASH-008'],'Pending payments',350.4],['09',['DASH-016'],'Net income',580.55]];
  for(const [id,req,label,expected] of dashboardCases)await test('DASH19-'+id,req,label,()=>metric(label,expected));
  for(const [id,req,method,expected] of [['10','DASH-017','Cash',50.25],['11','DASH-018','UPI',100.1],['12','DASH-019','Card',100]])await test('DASH19-'+id,[req],method+' collection matches receipts',async()=>assert.equal(number(await page.locator('.dash-collection').filter({hasText:method+' collection'}).locator('strong').innerText()),expected));
  await test('DASH19-13',['DASH-009'],'Recent transactions show both authorized invoices',async()=>{assert.equal(await page.locator('.dash-table tbody tr').count(),2);});
  await test('DASH19-14',['DASH-020'],'Upcoming appointments exclude elapsed slots',async()=>{const text=await page.locator('.dash-upcoming').innerText();assert.ok(!text.includes('09:00'),'Elapsed appointment is still upcoming');});
  await test('DASH19-15',['DASH-010','DASH-002'],'Revenue chart retains exact total',async()=>assert.equal(number(await page.locator('.dash-rev-total strong').innerText()),600.75));
  await test('DASH19-16',['DASH-021'],'Service popularity agrees with item counts',async()=>{assert.equal(number(await page.locator('.dash-donut strong').innerText()),3);assert.equal(await page.locator('.dash-legend li').count(),2);});
  await test('DASH19-17',['DASH-022'],'Employee performance retains attributed amount',async()=>assert.equal(number(await page.locator('.dash-emp-val strong').innerText()),600.75));
  await test('DASH19-18',['DASH-023'],'Quick actions preserve role visibility',async()=>{db.salon_members[0].role='employee';await go('/dashboard');assert.equal(await page.locator('main .dash-actions a[href="/expenses/new"]').count(),0,'Employee must not be offered owner/manager expense action');});
  db.salon_members[0].role='owner';await go('/dashboard');
  await test('DASH19-19',['DASH-011','DASH-003'],'Selected range controls dashboard aggregates',async()=>{await page.getByRole('button',{name:'Yesterday',exact:true}).click();assert.equal(number(await card("Today's revenue").locator('strong.dash-value').innerText()),0,'Yesterday filter changes recent rows but leaves today aggregates/weekly chart unchanged');});
  await go('/appointments');
  await test('APT-DURATION',['APT-004'],'Reschedule preserves original end time until changed',async()=>{await page.getByRole('button',{name:'Edit',exact:true}).first().click();assert.equal(await page.locator('input[name=rsEnd]').inputValue(),'10:30','90-minute appointment is initialized with a 30-minute end time');});
  await page.keyboard.press('Escape');
  await test('APT-CONVERT',['APT-010'],'Appointment can convert to a linked invoice',async()=>{assert.ok(await page.getByRole('button',{name:/convert|create.*bill|create.*invoice/i}).count(),'No conversion action exists on appointment cards');});
  await test('NAV-HISTORY',['NAV-002'],'Browser back and forward preserve routes',async()=>{await go('/dashboard');await page.locator('main .dash-actions a[href="/customers"]').click();await page.waitForURL('**/customers');await page.goBack();await page.waitForURL('**/dashboard');await page.goForward();await page.waitForURL('**/customers');});
  await test('NAV-PENDING',['NAV-003','DUE-009'],'Pending Payments shortcut actually filters the list',async()=>{await go('/payments?filter=pending');assert.ok((await page.locator('.dc-chip.active').allTextContents()).some(x=>/pending/i.test(x)),'URL marks Pending Payments active but list filter remains all');});
  await test('OLD-QUANTITY',['POS-007','BILL-005'],'POS provides quantity controls',async()=>{await go('/services/new');await page.getByText('QA Haircut',{exact:true}).click();assert.ok(await page.locator('input[name*=quantity],input[aria-label*=Quantity]').count(),'No service quantity input');});
  await test('OLD-LANGUAGE',['SET-003','SET-009'],'Language survives reload',async()=>{await go('/settings');await page.getByRole('button',{name:'Language: English',exact:true}).click();await page.getByRole('button',{name:'Language: मराठी',exact:true}).waitFor();await page.reload();await page.waitForLoadState('networkidle');assert.equal(await page.getByRole('button',{name:'Language: मराठी',exact:true}).count(),1);});
  await test('OLD-INVOICE-SEARCH',['BILL-009'],'Invoice identifier search finds its receipts',async()=>{await go('/payments');const q=page.locator('input').first();await q.fill(entry);assert.ok((await page.locator('main').innerText()).includes('QA Repeat Customer'),'Identifier search does not return matching invoice');});
  await test('OLD-ROLE',['ROLE-006','ROLE-007','ROLE-008'],'Employee capability permits POS navigation',async()=>{db.salon_members[0].role='employee';db.member_permissions=[{salon_id:salon,user_id:uid,permission:'record_services',granted_by:uid}];await go('/services/new');assert.equal(new URL(page.url()).pathname,'/services/new');});
  db.salon_members[0].role='owner';await go('/dashboard');
  const observations=[];
  for(const path of ['/auth/login','/dashboard','/settings/salon','/customers','/appointments','/payments','/settings']){await go(path);const observation=await page.evaluate(()=>{const visible=e=>e.checkVisibility();const inputs=[...document.querySelectorAll('input,select,textarea')].filter(visible).map(e=>({name:e.name,label:e.getAttribute('aria-label')||[...e.labels??[]].map(l=>l.innerText).join(' ')}));return {text:document.body.innerText,inputs,unnamedButtons:[...document.querySelectorAll('button')].filter(e=>visible(e)&&!e.innerText.trim()&&!e.getAttribute('aria-label')).length,headingCount:document.querySelectorAll('h1').length,language:document.documentElement.lang,colors:[...document.querySelectorAll('p,label,button,a,strong')].filter(visible).slice(0,100).map(e=>{const c=getComputedStyle(e);let p=e,bg=c.backgroundColor;while(bg==='rgba(0, 0, 0, 0)'&&p.parentElement){p=p.parentElement;bg=getComputedStyle(p).backgroundColor;}return{text:e.innerText.slice(0,70),color:c.color,background:bg,size:c.fontSize,weight:c.fontWeight};})};});observations.push({path,...observation});}
  await writeFile(out+'/accessibility-observations.json',JSON.stringify(observations,null,2));
  await writeFile(out+'/targeted-data.json',JSON.stringify({synthetic:true,environment:'Intercepted browser fixture only, not database integration',expected:{invoices:2,distinctCustomers:1,serviceItems:3,revenue:600.75,receipts:250.35,expenses:20.2,outstanding:350.4,operatingSurplus:580.55},cleanup:'Browser context and fixture process destroyed; no hosted records created'},null,2));
  await page.context().tracing.stop({path:out+'/traces/targeted.zip'});
  await writeFile(out+'/targeted-console.json',JSON.stringify(errors,null,2));
} finally {await browser.close();await new Promise(r=>server.close(r));}
