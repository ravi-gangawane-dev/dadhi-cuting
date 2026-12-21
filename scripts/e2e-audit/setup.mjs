import fs from 'node:fs';
import crypto from 'node:crypto';
import {execFileSync} from 'node:child_process';
const root='docs/e2e-audit', stamp=new Date().toISOString().replace(/[:.]/g,'-');
if(fs.existsSync(root+'/feature-status.json')){fs.mkdirSync(root+'/history/'+stamp,{recursive:true});for(const f of fs.readdirSync(root,{withFileTypes:true}))if(f.isFile())fs.copyFileSync(root+'/'+f.name,root+'/history/'+stamp+'/'+f.name);if(fs.existsSync(root+'/evidence'))fs.cpSync(root+'/evidence',root+'/history/'+stamp+'/evidence',{recursive:true});}
for(const d of ['logs','screenshots','traces','visual-differences','previous'])fs.mkdirSync(root+'/evidence/'+d,{recursive:true});
const files=execFileSync('rg',['--files','src','public','supabase','scripts','-g','!scripts/audit/**','-g','!scripts/e2e-audit/**'],{encoding:'utf8'}).trim().split(/\r?\n/).concat(['package.json','package-lock.json','angular.json','tsconfig.json']).map(p=>p.replaceAll('\\','/'));
const manifest={timestamp:new Date().toISOString(),commit:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),status:execFileSync('git',['status','--short'],{encoding:'utf8'}),files:files.map(path=>({path,sha256:crypto.createHash('sha256').update(fs.readFileSync(path)).digest('hex')}))};
fs.writeFileSync(root+'/evidence/snapshot.json',JSON.stringify(manifest,null,2));
for(const name of ['DADHICUTING_FEATURE_STATUS.csv','DADHICUTING_TEST_CASES.csv','DADHICUTING_AUDIT_PROGRESS.json','DADHICUTING_BUG_REPORT.md','DADHICUTING_EXECUTIVE_SUMMARY.md'])fs.copyFileSync('docs/audit/'+name,root+'/evidence/previous/'+name);
fs.copyFileSync('docs/ui-implementation/FINAL_UI_IMPLEMENTATION_REPORT.md',root+'/evidence/previous/conflicting-ui-report.md');
fs.writeFileSync(root+'/evidence/figma-access.json',JSON.stringify({timestamp:manifest.timestamp,file:'raIN0eKTo8QCBjaCF8OEFc',pages:['0:1 Responsive screens','66:146 Page 2'],result:'Page list retrieved. Subsequent page reads rejected: Figma MCP Starter plan tool call limit. No current frame screenshots or design tokens available.',localReferences:'figma/DadhiCutting_Professional_Figma_Kit — older mobile import mockups; latest approval unverified'},null,2));
const prior=JSON.parse(fs.readFileSync('docs/audit/evidence/resume-20261219/snapshot.json','utf8'));
const changed=manifest.files.filter(f=>prior.files.find(p=>p.path===f.path)?.sha256!==f.sha256).map(f=>f.path);
fs.writeFileSync(root+'/evidence/changed-since-previous.json',JSON.stringify(changed,null,2));
let logger=fs.readFileSync('scripts/audit/run-command.mjs','utf8').replace("docs/audit/evidence","docs/e2e-audit/evidence/logs");fs.writeFileSync('scripts/e2e-audit/run-command.mjs',logger);
console.log(JSON.stringify({manifestFiles:files.length,changedSourceFiles:changed.length}));
