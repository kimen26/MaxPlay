// mj-49-nid.spec.mjs — HO-MJ-21 (2026-09-19), porte "spec neuve obligatoire" du brief.
// mj-49 (Les barquettes de 10) ne charge JAMAIS js/gen/dinos-data.js en dur dans son
// HTML — c'est un jeu de calcul pur (mj-dice, mj-compte), pas un jeu à catalogue dino
// (contrairement à mj-24/mj-28, qui l'incluent à la main). Avant HO-MJ-21, mj-shell.js
// ne chargeait pas non plus dinos-data.js : sur ce jeu comme 28 autres sur 36,
// collection-dinos.js sortait en silence (DINOS jamais défini), le moteur collection.js
// tournait sans catalogue, et l'œuf gagné en fin de partie naissait famille:"_sans"
// (œuf gris) — puis son éclosion RETOURNAIT DOUBLON et DÉTRUISAIT l'œuf sans rien
// ajouter à owned (hatchEgg splice avant de vérifier qu'un item existe).
//
// Cette spec prouve la correction sur le terrain exact du bug : un jeu SANS
// dinos-data.js codé en dur doit maintenant recevoir le catalogue via mj-shell.js,
// donner un œuf à famille RÉELLE (jamais _sans), et une éclosion qui rend un
// vrai dino (jamais {type:'doublon'}).
//
// Usage : cd studio/minijeux/tests && node run.mjs mj-49-nid ../../../site/mj-49.html
export async function run({ page, ok }) {
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: 'networkidle' });

  // le catalogue doit être chargé par mj-shell.js — mj-49.html ne l'inclut pas lui-même.
  // DINOS est un `const` top-level de dinos-data.js (identifiant nu du global lexical
  // scope, PAS une propriété de window) — piège documenté dans le brief HO-MJ-21,
  // d'où le typeof DINOS ci-dessous plutôt que window.DINOS (toujours undefined).
  const catalogueCharge = await page.evaluate(() => {
    try { return typeof DINOS !== 'undefined' && Array.isArray(DINOS) && DINOS.length > 0; }
    catch (e) { return false; }
  });
  ok('DINOS chargé sur mj-49 bien que le HTML ne l\'inclue pas en dur (mj-shell.js le charge désormais)', catalogueCharge);
  const skinConfigure = await page.evaluate(() => !!(window.Collection && window.Collection.eggs));
  ok('Collection.js présent et configuré (collection-dinos.js n\'est pas sorti en silence)', skinConfigure);

  // ── joue une partie complète, sans-faute (chemin gagnant scripté) ──────
  // Le panneau de règle attend la fin du titre et de la consigne dits (regle-info.js, audit
  // 2026-12) : jusqu'à ~5 s. Le regarder une seule fois au chargement le ratait, il s'ouvrait
  // ensuite PAR-DESSUS le jeu et bloquait tous les clics (rouge CI du 14 au 28/12/2026).
  // localStorage vient d'être vidé : il DOIT s'ouvrir, on l'attend.
  await page.waitForSelector('#ri-panneau.on', { timeout: 10000 });
  // Chaque commande du panneau (deux onglets) ≥ 48×48 : run.mjs ne mesure qu'en fin de
  // partie, panneau fermé, et laissait passer un ✕ de 28 px dans tous les jeux.
  const petites = await page.evaluate(() => {
    const trop = [];
    const mesurer = () => document.querySelectorAll('#ri-panneau button, #ri-panneau .p-tab, #ri-panneau .lire-tout').forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.width && (r.width < 48 || r.height < 48)) trop.push(`${el.id} ${Math.round(r.width)}x${Math.round(r.height)}`);
    });
    document.getElementById('ri-panneau').getAnimations().forEach(a => a.finish());
    mesurer();
    document.getElementById('ri-tab-avis-btn').click();
    mesurer();
    document.getElementById('ri-tab-regle-btn').click();
    return trop;
  });
  ok('panneau de règle : chaque commande ≥ 48×48 (onglets règle et avis)', petites.length === 0, petites.join(' | '));
  await page.click('#ri-ok');
  await page.waitForSelector('#ri-panneau.on', { state: 'detached', timeout: 4000 });

  for (let i = 0; i < 10; i++) {
    // La question suivante n'arrive qu'après la phrase dite (~5-8 s) : on attend l'ÉTAT
    // (bouton de nouveau actif, ou écran de fin), jamais un délai fixe.
    await page.waitForSelector('.end-wrap, .mjk-choices:not(.hidden) .mjk-choice[data-correct="1"]:enabled', { timeout: 20000 });
    if (await page.locator('.end-wrap').count()) break;
    await page.click('.mjk-choice[data-correct="1"]:enabled', { timeout: 5000 });
  }
  await page.waitForSelector('.end-wrap', { timeout: 8000 });

  // ── nid vide → gain FORCÉMENT un œuf, avec une famille RÉELLE ──────────
  const collection = await page.evaluate(() => {
    const raw = localStorage.getItem('maxplay_collection_v1');
    return raw ? JSON.parse(raw) : null;
  });
  // NID v5 (HO-MJ-25) : le 1er cadeau est un tas de 6 cailloux ; l'œuf (et sa famille
  // RÉELLE, preuve L-143) arrive ensuite dans un nid fermé libre, via le moteur réel.
  ok('partie terminée sur mj-49 (sans dinos-data en dur) → nid 1 fermé (6 cailloux) persisté',
     !!collection && collection.version === 3 && Array.isArray(collection.nids) && collection.nids[0].cailloux === 6,
     JSON.stringify(collection));
  const famille = await page.evaluate(() => {
    for (let i = 0; i < 80 && !Collection.eggs().length; i++) Collection.grantReward({});
    const e = Collection.eggs()[0];
    return e ? e.famille : null;
  });
  ok('l\'œuf a une famille RÉELLE, jamais "_sans" (preuve du bug L-143 corrigée)',
     !!famille && famille !== '_sans', `famille=${famille}`);

  // ── lit + habit puis éclosion : doit rendre un DINO, jamais un doublon ──
  // 1er œuf de l'histoire → prêt avec un lit et 1 habit (théâtre rapide).
  const acc = await page.evaluate(() => {
    const s = JSON.parse(localStorage.getItem('maxplay_collection_v1'));
    const i = s.nids.findIndex(n => n.oeuf);
    s.nids[i].lit = [{ variante: 'fougere', rare: false }];
    s.sac = [{ type: 'habit', id: 'bonnet', variante: 'rouge', rare: false }];
    localStorage.setItem('maxplay_collection_v1', JSON.stringify(s));
    return Object.assign({ i: i }, Collection.poser(i, 0));
  });
  ok('poser le bonnet : l\'œuf devient prêt (1er œuf = lit + 1 habit)', acc.ok === true && acc.ready === true, JSON.stringify(acc));

  const hatched = await page.evaluate((i) => Collection.eclore(i), acc.i);
  ok('hatchEgg rend un DINO complet {id,nom,famille} — jamais {type:"doublon"}',
     !!(hatched && hatched.id && hatched.nom && !hatched.type), JSON.stringify(hatched));

  const stateAfter = await page.evaluate(() => Collection.state());
  ok('le dino éclos est bien ajouté à owned', stateAfter.owned.length === 1 && stateAfter.owned[0] === (hatched && hatched.id),
     JSON.stringify({ owned: stateAfter.owned, hatchedId: hatched && hatched.id }));
  ok('l\'œuf est consommé (nid vide après l\'unique éclosion)', stateAfter.eggs.length === 0, `eggs=${stateAfter.eggs.length}`);

  await page.screenshot({ path: new URL('.artifacts/mj-49-nid-fin.png', import.meta.url).pathname.replace(/^\/([A-Za-z]):/, '$1:') });
}
