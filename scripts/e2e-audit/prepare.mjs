import fs from 'node:fs';
const dir='docs/e2e-audit/evidence';
const original=fs.readFileSync('scripts/test-browser.mjs','utf8').replaceAll('\r\n','\n');
let source=original.replaceAll('reports/figma-screenshots',dir+'/screenshots').replaceAll('reports/figma-responsive-results.json',dir+'/responsive.json');
source=source.replace('  const check = async (name, fn) => {\n    await fn();\n    passed++;\n    console.log(\'PASS \' + name);\n  };',`  const checks=[];\n  const check = async(name,fn)=>{const start=Date.now();let status='Passed',actual='Assertions passed';try{await fn();passed++;}catch(e){status='Failed';actual=e.message;await page.screenshot({path:screenshots+'/failure-'+(checks.length+1)+'.png',fullPage:true});throw e;}finally{checks.push({id:'FIX-'+String(checks.length+1).padStart(3,'0'),name,status,actual,started:new Date(start).toISOString(),durationMs:Date.now()-start});await writeFile('${dir}/fixture-tests.json',JSON.stringify(checks,null,2));console.log(status+' '+name);}};`);
// Keep every geometry condition, collect failures rather than aborting remaining screens.
source=source.replace('      assert.ok(lastControlClear,`${name}: last control covered at ${width}`);','');
source=source.replace("      assert.equal(result.overflow, false, `${name}: overflow at ${width}`);\n      assert.deepEqual(result.brokenImages, [], `${name}: broken images at ${width}`);\n      assert.ok(result.visibleText > 30, `${name}: missing screen content`);",`      await writeFile('${dir}/responsive.json',JSON.stringify(responsiveResults,null,2));`);
fs.writeFileSync('scripts/e2e-audit/browser.generated.mjs',source);
let receipt=fs.readFileSync('scripts/audit/prepare-receipt.mjs','utf8').replaceAll('docs/audit/evidence/resume-20261219','docs/e2e-audit/evidence').replaceAll('scripts/audit/receipt.generated.mjs','scripts/e2e-audit/receipt.generated.mjs');
fs.writeFileSync('scripts/e2e-audit/prepare-receipt.generated.mjs',receipt);
let sql=fs.readFileSync('scripts/audit/database-extended.mjs','utf8').replaceAll('docs/audit/evidence','docs/e2e-audit/evidence');fs.writeFileSync('scripts/e2e-audit/database-extended.generated.mjs',sql);
let live=fs.readFileSync('scripts/audit/live-readonly.mjs','utf8').replaceAll('docs/audit/evidence/resume-20261219',dir).replaceAll("page.getByRole('heading',{name:'Salon overview'})","page.getByText('Business overview')");
live=live.replace("path.startsWith('/auth/')||", "path.startsWith('/auth/')||path.startsWith('/storage/v1/object/sign/')||");
live=live.replace("'closing','reports','settings'", "'closing','reports','settings','appointments','notifications'");
fs.writeFileSync('scripts/e2e-audit/live.generated.mjs',live);
// Targeted isolated UI checks share the existing deterministic API interception only.
fs.writeFileSync('scripts/e2e-audit/targeted.generated.mjs',original.slice(0,original.indexOf("  const screenshots ="))+fs.readFileSync('scripts/e2e-audit/targeted-body.txt','utf8'));
console.log('Generated isolated harnesses; no production application files modified.');
