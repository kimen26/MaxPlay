// Pilote MJ-28 — La lampe du paléontologue : fouille une ombre au halo, puis QCM du nom.
// Migré gabarit js/mj-shell.js (2026-07-14).
export async function run({ page, ok }) {
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: 'networkidle' });

  // Panneau règle v3 : s'ouvre TOUT SEUL à la 1ʳᵉ partie → on vérifie puis on ferme.
  await page.waitForSelector('#ri-panneau.on', { timeout: 6000 });
  ok('panneau règle ouvert automatiquement à la 1ʳᵉ partie', (await page.locator('#ri-panneau.on').count()) === 1);
  await page.click('#ri-ok');
  await page.waitForTimeout(250);
  ok('panneau refermé', (await page.locator('#ri-panneau.on').count()) === 0);

  ok('DINOS chargé', await page.evaluate(() => typeof DINOS !== 'undefined' && DINOS.length > 10));
  // EP-124 : mj-28 declare sa propre table de manches [3,4,5] (manche longue :
  // fouille + funfact audio). Le defaut golden 4/6/8 reste celui des autres jeux.
  ok('Niveau 1 = 3 billes (mj-28 declare questions:[3,4,5])', (await page.locator('.pip').count()) === 3);
  ok('1re bille marquée courante', (await page.locator('.pip.cur').count()) === 1);

  await page.waitForSelector('#digShadow', { timeout: 5000 });
  const shadowSrc = await page.getAttribute('#digShadow', 'src');
  ok('ombre chargée depuis ombres', /ombres\/.+_ombre\.png$/.test(shadowSrc || ''), shadowSrc);

  await page.waitForSelector('.name-btn', { timeout: 5000 });
  const n = await page.locator('.name-btn').count();
  ok('Niveau 1 = 3 choix', n === 3, `boutons=${n}`);
  ok('1 seule bonne réponse', (await page.locator('.name-btn[data-correct="1"]').count()) === 1);

  // Simule la lampe : bouge le "doigt" sur la zone de fouille (touchmove non dispo en mouse, on drive via mousedown+mousemove)
  const wrap = page.locator('#digWrap');
  const box = await wrap.boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.3, box.y + box.height * 0.4, { steps: 5 });
  await page.mouse.up();
  const touched = await page.evaluate(() => document.getElementById('digWrap').classList.contains('touched'));
  ok('la lampe réagit au mouvement (halo suit le doigt)', touched);

  const mx = await page.evaluate(() => document.getElementById('digWrap').style.getPropertyValue('--mx'));
  ok('position du halo mise à jour (--mx en px)', /px$/.test(mx), mx);

  // Chemin gagnant : 3 bonnes réponses → l'écran s'éclaire (classe revealed) + fait affiché.
  // La 3e est la DERNIERE manche (EP-124) : elle declenche l'ecran de fin, qui remplace
  // la piste de billes. On releve donc le compte des billes vertes AVANT ce dernier clic,
  // sinon on compte des billes deja demontees et on lit 0.
  let v1 = 0;
  for (let q = 0; q < 3; q++) {
    await page.waitForSelector('.name-btn[data-correct="1"]', { timeout: 4000 });
    await page.click('.name-btn[data-correct="1"]').catch(() => {});
    await page.waitForTimeout(300);
    const revealed = await page.evaluate(() => document.getElementById('digWrap').classList.contains('revealed'));
    ok(`question ${q + 1} : révélation couleur au bon clic`, revealed);
    v1 = Math.max(v1, await page.locator('.pip.v1').count());
    // La manche suivante n'arrive qu'APRES la fin du nom puis du fait amusant (MP3 15-20 s,
    // jamais coupé en pleine phrase) : on attend que les boutons soient reconstruits (ou la fin).
    if (q < 2) await page.waitForFunction(() => !document.querySelector('.name-btn.ok'), null, { timeout: 40000 });
  }
  ok('3 bonnes réponses → 3 billes vertes', v1 === 3, `billes vertes=${v1}`);

  // La partie est terminee : l'ecran de fin doit s'ouvrir (garde-fou EP-123 : une
  // partie finie qui n'ouvre aucune celebration est le bug rapporte par PY).
  await page.waitForSelector('.end-wrap, #endWrap, .mp-end', { timeout: 40000 }).catch(() => {});
  const fin = await page.evaluate(() => {
    const w = document.querySelector('.end-wrap, #endWrap, .mp-end');
    return !!(w && getComputedStyle(w).display !== 'none');
  });
  ok('partie terminée → écran de fin ouvert', fin);
}
