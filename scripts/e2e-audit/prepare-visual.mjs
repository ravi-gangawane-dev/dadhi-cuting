import fs from 'node:fs';
const dir='docs/e2e-audit/evidence/visual-differences';
fs.mkdirSync(dir+'/reference',{recursive:true});
fs.copyFileSync('docs/figma-implementation/visual-regression/reference/14-salon-profile-editor-design.webp',dir+'/reference/14-salon-profile-editor-design.webp');
let text=fs.readFileSync('scripts/visual-regression.mjs','utf8').replaceAll('docs/figma-implementation/visual-regression',dir).replaceAll("await page.waitForTimeout(300);","await page.waitForLoadState('networkidle');");
fs.writeFileSync('scripts/e2e-audit/visual.generated.mjs',text);
const source='tmp/figma-source';const files=[];function walk(d){for(const f of fs.readdirSync(d,{withFileTypes:true})){const p=d+'/'+f.name;if(f.isDirectory())walk(p);else files.push(p);}}walk(source);
fs.writeFileSync('docs/e2e-audit/evidence/design-inventory.json',JSON.stringify({timestamp:new Date().toISOString(),source,files,provenance:'Existing local export pack documented in docs/figma-implementation/01-design-audit.md; latest approval/revision cannot be authenticated due Figma quota. Includes a separately supplied Salon Profile webp reference.'},null,2));
