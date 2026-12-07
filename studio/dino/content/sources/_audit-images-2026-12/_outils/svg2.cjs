const {chromium}=require(process.argv[2]);const fs=require('fs');
const R='C:/ProjetsPerso/Claude_Projects/MaxPlay/site/img/dinos/wiki/';const O='C:/Users/kimen/AppData/Local/Temp/claude/s/164263647679/scratchpad/svgfit/';
fs.mkdirSync(O,{recursive:true});
(async()=>{const b=await chromium.launch({channel:'msedge'});const p=await b.newPage({viewport:{width:1000,height:700}});
for(const f of fs.readdirSync(R).filter(f=>f.endsWith('.svg'))){
 fs.writeFileSync(O+"_v.html",`<html><body style="margin:0;background:#fff;display:flex;align-items:center;justify-content:center;width:1000px;height:700px"><img src="file:///${R}${f}" style="max-width:1000px;max-height:700px;width:1000px;height:700px;object-fit:contain"></body></html>`); await p.goto("file:///"+O+"_v.html");
 await p.waitForTimeout(400); await p.screenshot({path:O+f.replace('.svg','.png')}); }
await b.close();console.log('ok');})();
