// node rc.mjs nom force... : phrase rechantee entre deux morceaux gardes
import fs from 'node:fs';import{exigerPrononciation}from'file:///C:/ProjetsPerso/Claude_Projects/MaxPlay/studio/referentiel/prononciation/regles.mjs';
const k=JSON.parse(fs.readFileSync(process.env.USERPROFILE+'/.claude/settings.json')).env.ELEVENLABS_API_KEY,H={'xi-api-key':k,'Content-Type':'application/json'};
const ID='nA05ScSSAHbVRb96a32n_upload';
const P={A:{a:90920,b:97520,t:"[Verse]\nEt en Afrique, Kentrosaure :\nDes piques partout, plus encore !",ref:[90920,97520]},
D:{a:90920,b:95720,t:"[Verse]\nEt en Afrique, Kentrosaure :\nDes piques partout, plus encore !",ref:[90920,95720]},
B:{a:156320,b:162920,t:"[Chorus]\nIl y a soixante-dix millions d'années,\nLes dinos se sont promenés !",ref:[45920,52520]},
C:{a:213920,b:220520,t:"[Chorus]\nIl y a soixante-six millions d'années,\nLes dinos se sont promenés !",ref:[45920,52520]}};
const cr=async()=>(await(await fetch('https://api.elevenlabs.io/v1/user/subscription',{headers:H})).json()).character_count;
const av=await cr();
await Promise.all(process.argv.slice(2).map(async(x)=>{const[n,f,v]=x.split(':'),p=P[n],o=`prises-e02/${n}_${f}_${v}.mp3`;if(fs.existsSync(o))return;
const plan={chunks:[{song_id:ID,range:{start_ms:p.a-12000,end_ms:p.a}},{text:p.t,duration_ms:p.b-p.a,positive_styles:["children's music","samba","sing-along","upbeat","cheerful","acoustic guitar","clear french vocals","crisp diction","same lead singer"],negative_styles:["mumbled vocals","rushed vocals","dark","heavy metal"],context_adherence:'high',...(f==='sans'?{}:{conditioning_ref:{song_id:ID,range:{start_ms:p.ref[0],end_ms:p.ref[1]}},condition_strength:f})},{song_id:ID,range:{start_ms:p.b,end_ms:p.b+8000}}]};
exigerPrononciation(p.t);
const r=await fetch('https://api.elevenlabs.io/v1/music?output_format=mp3_44100_192',{method:'POST',headers:H,body:JSON.stringify({composition_plan:plan,model_id:'music_v2_5'})});
if(!r.ok){console.log(x,r.status,(await r.text()).slice(0,400));return}fs.writeFileSync(o,Buffer.from(await r.arrayBuffer()));console.log('ok',o,r.headers.get('song-id'))}));
console.log('credits',av,'->',await cr());
