import fs from 'node:fs'; import vm from 'node:vm';
const R='c:/ProjetsPerso/Claude_Projects/MaxPlay/';
const M = await import('file:///'+R+'.claude/skills/dino-images-lunii/scripts/dino-morpho.mjs');
const ctx={window:{},console};vm.createContext(ctx);
for(const f of ['site/js/gen/dinos-data.js','site/js/gen/dinos-images-grok.js','site/js/dinos-images-local.js','site/js/gen/dinos-combats.js'])
  vm.runInContext(fs.readFileSync(R+f,'utf8').replace(/^const /gm,'var '),ctx);
const combats=JSON.parse(fs.readFileSync(R+'studio/dino/content/sources/combats/combats.json','utf8'));
const out={};
for(const d of ctx.DINOS){
  const base=d.png.replace(/\.webp$/,'');
  const c=combats[d.id]||{};
  let block=''; try{block=M.ficheBlock(d)||''}catch(e){}
  out[d.id]={id:d.id,base,name:d.name,full:d.full,famille:d.famille,cat:d.cat,regime:d.regime,epoque:d.epoque,region:d.region,
    taille_m:d.taille_m,hauteur_m:d.hauteur_m,poids_t:d.poids_t,superpower:d.superpower,proies:d.proies,chasseurs:d.chasseurs,amis:d.amis,fait:d.fait,desc:d.desc,
    morpho_manuelle:M.MORPHO[d.id]||'', signature:(()=>{try{return M.ficheSignature(d)}catch(e){return ''}})(),
    physique:(()=>{try{return M.descPhysique(d)}catch(e){return ''}})(),
    fiche_grokipedia:block.slice(0,3500),
    livree:c.livree||'', habitat:c.habitat||'',
    combats:(c.scenes||[]).map(s=>({type:s.type,adversaire:s.adversaire,adversaire_latin:s.adversaire_latin,adversaire_morpho:s.adversaire_morpho,adversaire_mesures:s.adversaire_mesures,rapport_taille:s.rapport_taille,action:s.action})),
    combats_en_ligne:(ctx.window.DINO_COMBATS[d.id]||[]).map(x=>x.file),
    grok:(ctx.DINO_GROK[d.id]||[]).map(x=>({file:x.url.replace('img/dinos/',''),label:x.label})),
    wiki:(ctx.DINO_WIKIMEDIA[d.id]||[]).map(x=>({file:x.url.replace('img/dinos/',''),label:x.label})),
  };
}
fs.writeFileSync(process.argv[2],JSON.stringify(out,null,1));
console.log(Object.keys(out).length, 'sans morpho:', Object.values(out).filter(o=>!o.morpho_manuelle&&!o.signature).map(o=>o.id).join(','));
