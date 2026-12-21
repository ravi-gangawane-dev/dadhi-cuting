import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
const root='docs/e2e-audit/';const read=p=>JSON.parse(fs.readFileSync(root+p,'utf8'));
const f=read('feature-status.json'),t=read('test-results.json'),d=read('evidence/defects.json'),snapshot=read('evidence/snapshot.json');
const failures=[];const ids=new Set(f.features.map(x=>x.id));const tids=new Set(t.tests.map(x=>x.id));
if(ids.size!==f.total||f.total!==253)failures.push('Feature uniqueness/count');if(tids.size!==t.total)failures.push('Test uniqueness/count');
if(Object.values(f.counts).reduce((a,b)=>a+b,0)!==f.total)failures.push('Feature sum');if(Object.values(t.counts).reduce((a,b)=>a+b,0)!==t.total)failures.push('Test sum');
for(const x of f.features){for(const id of x.testIds)if(!tids.has(id))failures.push('Missing test '+id);for(const e of x.evidence)if(!fs.existsSync(root+e))failures.push('Missing evidence '+e);for(const source of x.sources){const p=source.replace(/:\d+$/,'');if(!fs.existsSync(p))failures.push('Missing source '+p);}}
for(const x of t.tests){for(const id of x.featureIds)if(!ids.has(id))failures.push('Unknown feature '+id);for(const e of x.evidence)if(!fs.existsSync(root+e))failures.push('Missing test evidence '+e);}
const reports=fs.readdirSync(root).filter(p=>/^\d\d-.*\.md$/.test(p));if(reports.length!==25)failures.push('Report count');
for(const p of reports){const body=fs.readFileSync(root+p,'utf8');for(const m of body.matchAll(/\]\(([^)]+)\)/g))if(!/^https?:/.test(m[1])&&!fs.existsSync(path.resolve(root,m[1])))failures.push('Broken link '+m[1]);}
const changed=snapshot.files.filter(x=>!fs.existsSync(x.path)||crypto.createHash('sha256').update(fs.readFileSync(x.path)).digest('hex')!==x.sha256).map(x=>x.path);if(changed.length)failures.push('Audited source changed: '+changed.join(', '));
// Old aborted fixture attempts must not masquerade as product screenshots.
fs.mkdirSync(root+'evidence/harness-attempts',{recursive:true});for(const x of read('evidence/targeted-tests.json').filter(x=>x.status==='Passed')){const p=root+'evidence/screenshots/'+x.id+'.png';if(fs.existsSync(p))fs.renameSync(p,root+'evidence/harness-attempts/'+x.id+'-invalid-fixture.png');}
const patterns=[/sbp_[a-zA-Z0-9]{20,}/,/sb_secret_[a-zA-Z0-9_-]{20,}/,/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,/Dc![a-zA-Z0-9_-]{15,}/,/owner\.[a-z0-9]+@dadhicutting\.test/];
let scanned=0;function scan(dir){for(const x of fs.readdirSync(dir,{withFileTypes:true})){const p=dir+'/'+x.name;if(x.isDirectory())scan(p);else if(/\.(json|csv|md|log|txt)$/.test(p)){scanned++;if(patterns.some(re=>re.test(fs.readFileSync(p,'utf8'))))failures.push('Sensitive pattern in '+p+' (content withheld)');}}}scan(root.replace(/\/$/,''));
const result={timestamp:new Date().toISOString(),reports:reports.length,features:f.total,testRecords:t.total,defects:d.length,sourceFilesUnchanged:snapshot.files.length,sourceChanged:changed,scannedTextFiles:scanned,failures:[...new Set(failures)],limits:'Pattern scan is not exhaustive secret scanning; fixture traces contain synthetic sessions only.'};
fs.writeFileSync(root+'evidence/final-validation.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2));if(failures.length)process.exitCode=1;
