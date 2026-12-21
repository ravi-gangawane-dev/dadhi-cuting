import fs from 'node:fs';
import path from 'node:path';
const root='docs/audit/';
function csv(file){const text=fs.readFileSync(root+file,'utf8').replace(/^\uFEFF/,'');let rows=[],row=[],s='',quoted=false;for(let i=0;i<text.length;i++){const c=text[i];if(c==='"'){if(quoted&&text[i+1]==='"'){s+='"';i++;}else quoted=!quoted;}else if(c===','&&!quoted){row.push(s);s='';}else if(c==='\n'&&!quoted){row.push(s.replace(/\r$/,''));rows.push(row);row=[];s='';}else s+=c;}const headers=rows.shift();return rows.map(r=>Object.fromEntries(headers.map((h,i)=>[h,r[i]])));}
const files=['EXECUTIVE_SUMMARY.md','MVP_AUDIT_REPORT.md','REQUIREMENTS_TRACEABILITY.csv','FEATURE_STATUS.csv','TEST_CASES.csv','BUG_REPORT.md','E2E_TEST_REPORT.md','DATABASE_AUDIT.md','SECURITY_AUDIT.md','UI_UX_AUDIT.md','PERFORMANCE_REPORT.md','REMEDIATION_PLAN.md','RELEASE_READINESS.md','AUDIT_PROGRESS.json'].map(f=>'DADHICUTING_'+f);
const failures=[];for(const f of files)if(!fs.existsSync(root+f))failures.push('Missing '+f);
const f=csv('DADHICUTING_FEATURE_STATUS.csv'),t=csv('DADHICUTING_TEST_CASES.csv'),r=csv('DADHICUTING_REQUIREMENTS_TRACEABILITY.csv');
const unique=(a,key)=>new Set(a.map(x=>x[key])).size;
if(f.length!==195||r.length!==195||unique(f,'Requirement ID')!==195||unique(r,'Requirement ID')!==195)failures.push('Feature count or uniqueness');
if(t.length!==519||unique(t,'Test Case ID')!==519)failures.push('Test count or uniqueness');
const testIds=new Set(t.map(x=>x['Test Case ID']));
for(const row of f){for(const id of row['Test Case IDs'].split('; '))if(!testIds.has(id))failures.push('Missing test '+id);for(const e of row.Evidence.split('; '))if(!fs.existsSync(root+e))failures.push('Missing evidence '+e);}
for(const row of r)for(const file of row.Component.split('; '))if(!fs.existsSync(file))failures.push('Missing component '+file);
for(const row of t)for(const e of row.Evidence.split('; '))if(!fs.existsSync(root+e))failures.push('Missing test evidence '+e);
for(const file of files.filter(f=>f.endsWith('.md'))){const body=fs.readFileSync(root+file,'utf8');for(const m of body.matchAll(/\]\(([^)]+)\)/g)){if(!/^https?:/.test(m[1])&&!fs.existsSync(path.resolve(root,m[1])))failures.push('Broken report link '+m[1]);}}
const totals=Object.fromEntries(['WORKING','PARTIALLY WORKING','NOT WORKING','NOT IMPLEMENTED','BLOCKED / UNVERIFIED'].map(s=>[s,f.filter(r=>r['Implementation Status']===s).length]));
const testTotals=Object.fromEntries(['Passed','Failed','Blocked'].map(s=>[s,t.filter(r=>r.Status===s).length]));
const sensitivePatterns=[/sbp_[a-zA-Z0-9]{20,}/,/sb_secret_[a-zA-Z0-9_-]{20,}/,/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,/Dc![a-zA-Z0-9_-]{15,}/,/owner\.[a-z0-9]+@dadhicutting\.test/];
const scanFiles=files.map(f=>root+f);
function walk(dir){for(const f of fs.readdirSync(dir,{withFileTypes:true})){if(f.name==='prior-reports')continue;const p=path.join(dir,f.name);if(f.isDirectory())walk(p);else if(/\.(json|log|csv|md|txt)$/.test(f.name))scanFiles.push(p);}}
walk(root+'evidence/resume-20261219');
for(const file of scanFiles){const data=fs.readFileSync(file,'utf8');if(sensitivePatterns.some(re=>re.test(data)))failures.push('Sensitive-pattern match in '+file+' (content withheld)');}
const result={timestamp:new Date().toISOString(),deliverables:files.length,features:f.length,testRecords:t.length,featureTotals:totals,testTotals,scannedTextFiles:scanFiles.length,failures:[...new Set(failures)],scope:'Current deliverables and resumed text evidence; no claim of exhaustive repository-history or binary secret scanning.'};
fs.writeFileSync(root+'evidence/resume-20261219/report-validation.json',JSON.stringify(result,null,2));
console.log(JSON.stringify(result,null,2));if(failures.length)process.exitCode=1;
