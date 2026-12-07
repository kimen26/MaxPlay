const {chromium}=require(process.argv[2]);const fs=require('fs'),path=require('path');
const R='C:/ProjetsPerso/Claude_Projects/MaxPlay/site/img/dinos/wiki/';const A='C:/Users/kimen/AppData/Local/Temp/claude/s/164263647679/scratchpad/audit/';
(async()=>{const b=await chromium.launch({channel:'msedge'});const p=await b.newPage({viewport:{width:1200,height:900}});
const idx=JSON.parse(fs.readFileSync(A+'_index.json','utf8'));
for(const [id,r] of Object.entries(idx)){for(const s of r.absents_ou_non_rendus){const f=s.split(' ')[0].replace('wiki/','');
 await p.goto('file:///'+R+f);await p.waitForTimeout(300);
 await p.screenshot({path:A+id+'/img/wiki__'+f.replace('.svg','')+'.png'});console.log(id,f);}}
await b.close();})();
