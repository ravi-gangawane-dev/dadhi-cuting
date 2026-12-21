import fs from 'node:fs';
let source=fs.readFileSync('scripts/test-browser.mjs','utf8').replaceAll('\r\n','\n');
source=source.slice(0,source.indexOf("  await check('remaining payment completes invoice'"));
source=source.replace("'reports/figma-screenshots'","'docs/audit/evidence/resume-20261219/receipt'");
source=source.replace('  async function captureScreen(name, path) {','  async function captureScreen(name, path) { return;');
source+=`
 const results=[];
 async function receiptCheck(id,requirements,name,fn){const start=Date.now();let status='Passed',actual='Assertions passed';try{await fn();}catch(e){status='Failed';actual=e.message;}results.push({id,requirements,name,status,actual,started:new Date(start).toISOString(),durationMs:Date.now()-start});await writeFile('docs/audit/evidence/resume-20261219/receipt-tests.json',JSON.stringify(results,null,2));console.log(status+' '+id+' '+actual);}
 await page.context().tracing.start({screenshots:true,snapshots:true});
 await page.goto('http://127.0.0.1:4173/receipts/'+db.service_entries[0].id);await page.waitForLoadState('networkidle');
 await page.screenshot({path:screenshots+'/RECEIPT-PARTIAL.png',fullPage:true});
 await receiptCheck('RECEIPT-PAID',['BILL-003','BILL-011','PAY-007'],'Receipt paid total excludes unpaid balance',async()=>{const row=page.locator('tfoot tr').filter({hasText:/^Paid/});assert.equal((await row.locator('td').last().innerText()).replace(/[^0-9.]/g,''),'50','Only INR 50 was received against INR 200 invoice');});
 await receiptCheck('RECEIPT-BALANCE',['BILL-007','DUE-004'],'Receipt shows remaining balance',async()=>{const row=page.locator('tfoot tr').filter({hasText:/^Balance/});assert.equal((await row.locator('td').last().innerText()).replace(/[^0-9.]/g,''),'150','Outstanding INR 150 must remain visible');});
 await receiptCheck('RECEIPT-SHARE',['BILL-012'],'Shared receipt is usable by a signed-out customer',async()=>{const other=await browser.newContext();try{const recipient=await other.newPage();await recipient.goto(page.url());await recipient.waitForLoadState('networkidle');assert.ok(new URL(recipient.url()).pathname.startsWith('/receipts/'),'Shared URL redirects recipient to login');}finally{await other.close();}});
 await page.context().tracing.stop({path:'docs/audit/evidence/resume-20261219/receipt/RECEIPT-trace.zip'});
 console.log('Synthetic fixture state: invoice 200; actual receipt 50; outstanding 150. No hosted write.');
} finally {await browser.close();await new Promise(r=>server.close(r));}
`;
fs.writeFileSync('scripts/audit/receipt.generated.mjs',source);
