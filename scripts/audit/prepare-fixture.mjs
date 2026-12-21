import fs from 'node:fs';
const dir='docs/audit/evidence/resume-20261219';
fs.mkdirSync(dir,{recursive:true});
let text=fs.readFileSync('scripts/test-browser.mjs','utf8').replaceAll('\r\n','\n');
text=text.replace("'reports/figma-screenshots'",`'${dir}/screenshots'`).replace("'reports/figma-responsive-results.json'",`'${dir}/responsive.json'`);
text=text.replace('[320, 568],','').replace('[1440, 900],','[1366, 768],\n    [1920, 1080],').replace('width === 1440','width === 1366');
text=text.replace('  const check = async (name, fn) => {\n    await fn();\n    passed++;\n    console.log(\'PASS \' + name);\n  };',`  const fixtureTests = [];
  const check = async (name, fn) => {
    const start=Date.now();let status='Passed',actual='Assertions passed';
    try { await fn(); passed++; console.log('PASS '+name); }
    catch(e){status='Failed';actual=e.message;throw e;}
    finally {fixtureTests.push({id:'FIX-'+String(fixtureTests.length+1).padStart(3,'0'),name,status,actual,started:new Date(start).toISOString(),durationMs:Date.now()-start});await writeFile('${dir}/fixture-tests.json',JSON.stringify(fixtureTests,null,2));}
  };`);
text=text.replace('  const responsiveResults = [];','  const responsiveResults = [];\n  const screenObservations = [];');
text=text.replace("    console.log('VISUAL ' + name + ' checked at seven viewports');",`    const observation=await page.evaluate(()=>{
      const visible=el=>el.checkVisibility();
      const inputs=[...document.querySelectorAll('input,select,textarea')].filter(visible).map(el=>({tag:el.tagName,type:el.type,name:el.name,readOnly:el.readOnly,label:el.getAttribute('aria-label')||[...el.labels??[]].map(l=>l.innerText).join(' '),placeholder:el.getAttribute('placeholder')}));
      const controls=[...document.querySelectorAll('button,a,input,select')].filter(visible);
      return {text:document.body.innerText,inputs,unnamedButtons:controls.filter(el=>el.tagName==='BUTTON'&&!el.innerText.trim()&&!el.getAttribute('aria-label')&&!el.getAttribute('aria-labelledby')).length,smallTargets:controls.filter(el=>{const r=el.getBoundingClientRect();return r.width<24||r.height<24}).length,unlabelledInputs:inputs.filter(i=>!i.label).length,lang:document.documentElement.lang,headings:[...document.querySelectorAll('h1,h2,h3')].map(e=>({level:e.tagName,text:e.innerText}))};
    });
    screenObservations.push({screen:name,path,...observation});
    await writeFile('${dir}/screen-observations.json',JSON.stringify(screenObservations,null,2));
    console.log('VISUAL ' + name + ' checked at seven requested viewports');`);
const extra=`
  const auditResults=[];
  async function auditCheck(id,requirements,name,fn){
    const start=Date.now();let status='Passed',actual='Assertions passed';
    try{await fn();}catch(e){status='Failed';actual=e.message;await page.screenshot({path:screenshots+'/'+id+'.png',fullPage:true});}
    auditResults.push({id,requirements,name,status,actual,started:new Date(start).toISOString(),durationMs:Date.now()-start});
    await writeFile('${dir}/additional-browser-tests.json',JSON.stringify(auditResults,null,2));console.log(status.toUpperCase()+' '+id+' '+name);
  }
  await auditCheck('UI-LANGUAGE',['SET-003','SET-009'],'Language preference survives reload and translates dashboard',async()=>{
    await page.goto('http://127.0.0.1:4173/settings');await page.waitForLoadState('networkidle');
    await page.getByRole('button',{name:'Language: English',exact:true}).click();
    await page.getByRole('button',{name:'Language: मराठी',exact:true}).waitFor();
    await page.reload();await page.waitForLoadState('networkidle');
    assert.equal(await page.getByRole('button',{name:'Language: मराठी',exact:true}).count(),1,'Language resets to salon default on reload');
  });
  await auditCheck('UI-LANGUAGE-LINK',['SET-007'],'Language shortcut opens language controls',async()=>{
    await page.goto('http://127.0.0.1:4173/settings');await page.waitForLoadState('networkidle');
    await page.getByRole('button',{name:'Language',exact:true}).click();await page.waitForLoadState('networkidle');await page.waitForTimeout(200);
    assert.equal(new URL(page.url()).pathname,'/settings','Language shortcut routes to Salon Profile');
  });
  await auditCheck('UI-QUANTITY',['POS-007','BILL-005'],'POS supports service quantities',async()=>{
    await page.goto('http://127.0.0.1:4173/services/new');await page.waitForLoadState('networkidle');
    await page.getByText('Test Haircut',{exact:true}).click();
    assert.ok(await page.locator('input[name*=quantity],input[aria-label*=Quantity],button[aria-label*=quantity]').count(),'No quantity control; each selected service has quantity 1');
  });
  await auditCheck('UI-POS-CUSTOMER',['POS-003'],'POS offers creation of a new customer',async()=>{
    await page.goto('http://127.0.0.1:4173/services/new');await page.waitForLoadState('networkidle');
    await page.locator('.dc-content button').filter({hasText:'Walk-in customer'}).first().click();
    assert.ok(await page.getByRole('dialog').getByRole('button',{name:/add|new|create/i}).count(),'Customer selector only offers existing customers and walk-in');
  });
  await auditCheck('UI-EMP-PAGING',['EMP-010'],'Employee list has pagination',async()=>{
    await page.goto('http://127.0.0.1:4173/employees');await page.waitForLoadState('networkidle');
    assert.ok(await page.getByRole('button',{name:/next|previous/i}).count(),'No employee pagination controls');
  });
  await auditCheck('UI-EXP-SEARCH',['EXP-011'],'Expenses support text search',async()=>{
    await page.goto('http://127.0.0.1:4173/expenses');await page.waitForLoadState('networkidle');
    assert.ok(await page.locator('input[type=search],input[placeholder*=Search],input[aria-label*=Search]').count(),'Expense page has date/category filters but no text search');
  });
  await auditCheck('UI-ROLE-CAPABILITY',['ROLE-006','ROLE-007','ROLE-008'],'Granted employee can open POS',async()=>{
    db.salon_members[0].role='employee';
    db.salon_permissions=[{salon_id:salon,user_id:uid,permission:'record_services',granted:true}];
    try {await page.goto('http://127.0.0.1:4173/services/new');await page.waitForLoadState('networkidle');assert.equal(new URL(page.url()).pathname,'/services/new','Employee capability ignored by role guard');}
    finally{db.salon_members[0].role='owner';}
  });
  await auditCheck('UI-INVOICE-SEARCH',['BILL-009'],'Search accepts invoice identifier',async()=>{
    await page.goto('http://127.0.0.1:4173/payments');await page.waitForLoadState('networkidle');
    const input=page.locator('input').first();await input.fill(db.service_entries[0].id);
    assert.ok(await page.getByText('Walk-in customer',{exact:true}).count(),'Invoice UUID excluded from payment search fields');
  });
  await auditCheck('UI-REPORT-EXPORT',['REP-014'],'Report CSV download contains summary and payment sections',async()=>{
    await page.goto('http://127.0.0.1:4173/reports');await page.waitForLoadState('networkidle');
    const download=page.waitForEvent('download');await page.getByRole('button',{name:'Export CSV',exact:true}).click();
    const d=await download;await d.saveAs('${dir}/report-fixture.csv');
    const csv=await readFile('${dir}/report-fixture.csv','utf8');assert.ok(csv.includes('Summary')&&csv.includes('Payment'));
  });
  await page.goto('http://127.0.0.1:4173/catalog/services');await page.waitForLoadState('networkidle');
`;
text=text.replace("  await page.goto('http://127.0.0.1:4173/catalog/services');\n  await page.getByRole('button', { name: '+ Add New Service', exact: true }).click();",extra+"\n  await page.getByRole('button', { name: '+ Add New Service', exact: true }).click();");
if(process.argv.includes('--targeted')){
 text=text.replace('  async function captureScreen(name, path) {','  async function captureScreen(name, path) { return;');
 text=text.replace("  await writeFile(\n    'docs/audit/evidence/responsive.json',\n    JSON.stringify(responsiveResults, null, 2),\n  );",'');
}
fs.writeFileSync('scripts/audit/browser-fixture.generated.mjs',text);
console.log('Prepared isolated browser fixture: requested viewports, evidence capture, and targeted defect tests.');
