// ─────────────────────────────────────────────────────────────────────────────
// rendu-html.mjs — page locale autonome audit-audio.html
// Aucune ressource externe. Données inlinées en JSON. Les boutons ▶ jouent les
// MP3 du site par chemin relatif (../../../site/…) : la page s'ouvre depuis le dépôt.
// Mobile d'abord : 360 px, cibles 48 px, pas de hauteur fixe, zoom libre.
// ─────────────────────────────────────────────────────────────────────────────
import fs from 'node:fs';
import { CODES, estOuvert } from './vocabulaire.mjs';

const CSS = `
:root{--fond:#fbfaf7;--texte:#1d1d1f;--doux:#55555c;--carte:#fff;--bord:#d9d6cf;--p1:#a4161a;--p2:#9a4d00;--p3:#6b5d00;--ok:#1b6b34;--lien:#0b4f9c}
*{box-sizing:border-box}body{margin:0;font:16px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;background:var(--fond);color:var(--texte)}
header{padding:16px;border-bottom:1px solid var(--bord)}h1{font-size:1.25rem;margin:0 0 4px}p.sous{margin:0;color:var(--doux);font-size:.9rem}
.compteurs{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}.compteur{padding:6px 10px;border-radius:8px;border:1px solid var(--bord);background:var(--carte);font-weight:600}
.filtres{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;padding:12px 16px;position:sticky;top:0;background:var(--fond);border-bottom:1px solid var(--bord);z-index:2}
label{display:flex;flex-direction:column;font-size:.8rem;color:var(--doux);gap:2px}select,input{min-height:48px;font:inherit;padding:8px;border:1px solid #8a877f;border-radius:8px;background:#fff;color:var(--texte);width:100%}
main{padding:12px 16px;display:flex;flex-direction:column;gap:12px}.vide{color:var(--doux)}
.carte{background:var(--carte);border:1px solid var(--bord);border-radius:12px;padding:12px;overflow-wrap:anywhere}
.tete{display:flex;flex-wrap:wrap;gap:6px;align-items:baseline}.cle{font-family:ui-monospace,Consolas,monospace;font-size:.85rem;color:var(--doux)}
.badge{display:inline-block;padding:2px 8px;border-radius:6px;font-size:.8rem;font-weight:700;border:1px solid currentColor}
.P1{color:var(--p1)}.P2{color:var(--p2)}.P3{color:var(--p3)}.okb{color:var(--ok)}
.langues{display:grid;grid-template-columns:1fr;gap:8px;margin-top:8px}@media(min-width:640px){.langues{grid-template-columns:1fr 1fr}}
.lg{border-left:4px solid var(--bord);padding-left:8px}.lg h3{margin:0;font-size:.85rem}.lg p{margin:2px 0}.etq{color:var(--doux);font-size:.8rem}
button.jouer{min-width:48px;min-height:48px;border-radius:24px;border:1px solid #8a877f;background:#fff;font-size:1rem;cursor:pointer;margin-top:4px;color:var(--texte)}
button:focus-visible,select:focus-visible,input:focus-visible{outline:3px solid var(--lien);outline-offset:2px}
ul.pbs{margin:8px 0 0;padding-left:18px}ul.pbs li{margin-bottom:6px}.corr{display:block;color:var(--ok)}
`;

const JS = `
const D=JSON.parse(document.getElementById('donnees').textContent);
const $=s=>document.querySelector(s);
const el=(t,c,txt)=>{const e=document.createElement(t);if(c)e.className=c;if(txt!=null)e.textContent=txt;return e;};
function remplir(id,valeurs){const s=$(id);valeurs.forEach(v=>{const o=el('option',null,v.libelle||v);o.value=v.valeur||v;s.appendChild(o);});}
remplir('#f-portee',[...new Set(D.lignes.map(l=>l.portee))]);
remplir('#f-moment',[...new Set(D.lignes.map(l=>l.moment))].sort());
remplir('#f-code',Object.keys(D.codes).map(c=>({valeur:c,libelle:c+' — '+D.codes[c]})));
let audio=null;
function jouer(mp3){if(audio){audio.pause();}audio=new Audio('../../../site/'+mp3);audio.play().catch(e=>alert('Lecture impossible : '+e.message));}
function blocLangue(l,lg,nom){const b=l[lg]||{};const d=el('div','lg');d.appendChild(el('h3',null,nom+' — '+(l.verdict&&l.verdict[lg]||'?')+' · canal '+(b.canal||'?')));
 if(b.ecran){const p=el('p');p.appendChild(el('span','etq','écran : '));p.appendChild(document.createTextNode(b.ecran));d.appendChild(p);}
 if(b.parle){const p=el('p');p.appendChild(el('span','etq','entendu : '));p.appendChild(document.createTextNode(b.parle));d.appendChild(p);}
 if(b.mp3){const p=el('p','etq',b.mp3);d.appendChild(p);const f=l.faits&&l.faits[lg];if(f){d.appendChild(el('p','etq',f.duree_s+' s · tête '+f.tete_ms+' ms · '+f.lufs+' LUFS'+(f.entendu?' · transcrit : « '+f.entendu+' »':'')));}
  const bt=el('button','jouer','▶');bt.setAttribute('aria-label','Écouter '+b.mp3);bt.onclick=()=>jouer(b.mp3);d.appendChild(bt);}
 return d;}
function afficher(){const fp=$('#f-portee').value,fl=$('#f-langue').value,fg=$('#f-gravite').value,fc=$('#f-code').value,fm=$('#f-moment').value,fs=$('#f-statut').value,q=$('#f-texte').value.toLowerCase();
 const main=$('main');main.textContent='';let n=0;
 for(const l of D.lignes){
  if(fp&&l.portee!==fp)continue;if(fm&&l.moment!==fm)continue;
  const stp=p=>p.statut||'ouvert';
  const ps=l.problemes.filter(p=>(!fl||p.langue===fl)&&(!fg||p.gravite===fg)&&(!fc||p.code===fc)&&(!fs||fs==='ok'||stp(p)===fs));
  const filtreProbleme=fl||fg||fc||(fs&&fs!=='ok');if(filtreProbleme&&!ps.length)continue;
  if(fs==='ok'&&l.problemes.length)continue;
  if(q&&!JSON.stringify(l).toLowerCase().includes(q))continue;
  n++;const c=el('article','carte');const t=el('div','tete');t.appendChild(el('strong',null,l.portee+' · '+l.moment));t.appendChild(el('span','cle',l.cle));
  const ouv=p=>!p.statut||p.statut==='ouvert'||p.statut==='attente-mp3';const pire=['P1','P2','P3'].find(g=>l.problemes.some(p=>p.gravite===g&&ouv(p)));t.appendChild(pire?el('span','badge '+pire,pire):el('span','badge okb','OK'));c.appendChild(t);
  if(l.quand)c.appendChild(el('p','etq',l.quand));
  const lgs=el('div','langues');lgs.appendChild(blocLangue(l,'fr','FR'));lgs.appendChild(blocLangue(l,'en','EN'));c.appendChild(lgs);
  if(ps.length||l.problemes.length){const ul=el('ul','pbs');(filtreProbleme?ps:l.problemes).forEach(p=>{const li=el('li');li.appendChild(el('span','badge '+p.gravite,p.gravite));li.appendChild(document.createTextNode(' ['+stp(p)+'] '+p.code+(p.langue?' ('+p.langue+')':'')+' — '+(p.detail||'')));if(p.fait)li.appendChild(el('span','corr','✔ '+p.fait));else if(p.correction)li.appendChild(el('span','corr','→ '+p.correction));ul.appendChild(li);});c.appendChild(ul);}
  main.appendChild(c);}
 $('#nb').textContent=n+' moment(s) affiché(s)';if(!n)main.appendChild(el('p','vide','Rien ne correspond aux filtres.'));}
document.querySelectorAll('.filtres select,.filtres input').forEach(e=>e.addEventListener('input',afficher));afficher();
`;

/** Échappe ce qui pourrait fermer la balise <script> des données. */
const jsonSur = (o) => JSON.stringify(o).replace(/</g, '\\u003c');

export function ecrireHtml(fichier, d) {
  const tous = d.lignes.flatMap((l) => l.problemes);
  const n = (g) => tous.filter((p) => p.gravite === g && estOuvert(p)).length;
  const donnees = { lignes: d.lignes, codes: CODES };
  const html = `<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Audit son et texte — mini-jeux MaxPlay</title><style>${CSS}</style></head><body>
<header><h1>Audit son et texte des mini-jeux — FR / EN</h1>
<p class="sous">Fichier généré le ${d.genere_le} par build-audit.mjs — ne pas éditer. ${d.constats.length} portées, ${d.lignes.length} moments.</p>
<div class="compteurs"><span class="compteur P1">P1 : ${n('P1')}</span><span class="compteur P2">P2 : ${n('P2')}</span><span class="compteur P3">P3 : ${n('P3')}</span><span class="compteur okb">corrigés : ${tous.filter((p) => p.statut === 'corrige').length}</span><span class="compteur" id="nb"></span></div></header>
<div class="filtres">
<label>Portée<select id="f-portee"><option value="">Toutes</option></select></label>
<label>Moment<select id="f-moment"><option value="">Tous</option></select></label>
<label>Langue du problème<select id="f-langue"><option value="">Toutes</option><option value="fr">FR</option><option value="en">EN</option></select></label>
<label>Gravité<select id="f-gravite"><option value="">Toutes</option><option>P1</option><option>P2</option><option>P3</option></select></label>
<label>Problème<select id="f-code"><option value="">Tous</option></select></label>
<label>Statut du problème<select id="f-statut"><option value="">Tous</option><option value="ouvert">ouvert</option><option value="attente-mp3">attente MP3</option><option value="ok">sans problème</option><option value="corrige">corrigé</option><option value="accepte">accepté</option></select></label>
<label>Chercher<input id="f-texte" type="search" placeholder="mot, clé, fichier"></label>
</div>
<main></main>
<script type="application/json" id="donnees">${jsonSur(donnees)}</script>
<script>${JS}</script>
</body></html>`;
  fs.writeFileSync(fichier, html);
}
