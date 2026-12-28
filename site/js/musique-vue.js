/* Musique, la vue : dessine le poste radio à partir de l'état du moteur (musique-moteur.js). */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const T = (cle, fr) => (window.MJi18n ? window.MJi18n.t('musique', cle, fr) : fr);
  const L = window.Lecteur;
  const calme = window.matchMedia('(prefers-reduced-motion: reduce)');
  const couverts = [...document.querySelectorAll('.facade > :not(.panneau), .haut')];
  let vue = { paroles: false, liste: false, onglet: 'toutes' };
  let glisse = false;
  let chansonAffichee = null;
  let versAffiche = -2;

  function creer(balise, classe, texte) {
    const n = document.createElement(balise);
    if (classe) n.className = classe;
    if (texte !== undefined) n.textContent = texte;
    return n;
  }
  /* espace insécable avant ! et ?, à l'affichage seulement */
  const typo = texte => texte.replace(/ ([!?])/g, '\u00a0$1');
  function icone(nom, taille) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    const use = document.createElementNS(ns, 'use');
    svg.setAttribute('width', taille); svg.setAttribute('height', taille); svg.setAttribute('aria-hidden', 'true');
    use.setAttribute('href', '#i-' + nom);
    svg.append(use);
    return svg;
  }

  function imageDe(c, classe) {
    const img = creer('img', classe);
    img.src = c.image; img.alt = ''; img.style.background = c.couleur;
    return img;
  }

  /* --- écran --- */
  function montrerChanson(c) {
    if (c.id === chansonAffichee) return;
    chansonAffichee = c.id;
    versAffiche = -2;
    $('titre').textContent = $('titre2').textContent = typo(c.titre);
    $('image').src = $('image2').src = c.image;
    $('paroles').replaceChildren(...c.paroles.map(vers => {
      const li = creer('li');
      const b = creer('button', 'vers' + (vers.refrain ? ' refrain' : ''), typo(vers.texte));
      b.type = 'button';
      if (vers.refrain) { b.prepend(icone('micro', 20)); b.setAttribute('aria-label', T('refrain', 'Refrain') + ' : ' + vers.texte); }
      b.addEventListener('click', () => { L.aller(vers.t); if (!L.etat().joue) L.basculer(); });
      li.append(b);
      return li;
    }));
    $('paroles').scrollTop = 0;
  }
  function montrerEcran(c) {
    const aDesParoles = c.paroles.length > 0;
    $('paroles').hidden = !(vue.paroles && aDesParoles);
    $('ecoute').hidden = !(vue.paroles && !aDesParoles);
    $('scene').style.visibility = vue.paroles ? 'hidden' : '';
    $('b-paroles').setAttribute('aria-pressed', String(vue.paroles));
  }
  function suivreParoles() {
    if ($('paroles').hidden) return;
    const i = L.ligneCourante();
    if (i === versAffiche) return;
    versAffiche = i;
    const boite = $('paroles');
    boite.querySelectorAll('.vers').forEach((b, k) => b.setAttribute('aria-current', String(k === i)));
    const li = boite.children[Math.max(0, i)];
    if (li) boite.scrollTo({ top: li.offsetTop - boite.offsetTop - (boite.clientHeight - li.offsetHeight) / 2, behavior: calme.matches ? 'auto' : 'smooth' });
  }

  /* --- cadran --- */
  function montrerTemps(t) {
    const d = L.duree();
    const piste = $('piste');
    piste.max = d;
    piste.value = t;
    piste.style.setProperty('--p', (d ? Math.min(100, t / d * 100) : 0) + '%');
    piste.setAttribute('aria-valuetext', L.mmss(t) + ' / ' + L.mmss(d));
    $('ecoule').textContent = L.mmss(t);
    $('total').textContent = L.mmss(d);
  }

  /* --- liste --- */
  function rangDe(c, etat) {
    const courant = c.id === etat.chanson.id;
    const aime = etat.maListe.includes(c.id);
    const li = creer('li', 'rang' + (courant ? ' courant' : ''));
    const choix = creer('button', 'choix');
    choix.type = 'button';
    choix.setAttribute('aria-label', T('ecouter', 'Écouter') + ' : ' + c.titre);
    if (courant) choix.setAttribute('aria-current', 'true');
    const image = imageDe(c, 'pochette');
    const texte = creer('span', 'nom', typo(c.titre));
    texte.append(creer('span', 'duree', L.mmss(c.duree)));
    choix.append(image, texte);
    choix.addEventListener('click', () => {
      L.jouer(c.id, vue.onglet);
      vue = { ...vue, paroles: false };
      ouvrirListe(false);
    });
    const coeur = creer('button', 'coeur');
    coeur.type = 'button';
    coeur.dataset.id = c.id;
    coeur.setAttribute('aria-pressed', String(aime));
    coeur.setAttribute('aria-label', (aime ? T('retirer', 'Retirer de ma liste') : T('ajouter', 'Ajouter à ma liste')) + ' : ' + c.titre);
    coeur.append(icone('coeur', 28));
    coeur.addEventListener('click', () => {
      L.basculerDansMaListe(c.id);
      const meme = $('liste').querySelector('.coeur[data-id="' + c.id + '"]');
      (meme || $('o-maliste')).focus({ preventScroll: true });
    });
    li.append(choix, coeur);
    return li;
  }
  function listeVide() {
    const li = creer('li', 'vide');
    const coeur = creer('button', 'coeur');
    coeur.type = 'button';
    coeur.setAttribute('aria-label', T('choisir', 'Choisir des chansons avec le cœur'));
    coeur.append(icone('coeur', 48));
    coeur.addEventListener('click', () => choisirOnglet('toutes'));
    li.append(coeur, creer('p', '', T('listeVide', 'Touche le cœur d’une chanson pour la mettre ici.')));
    return li;
  }
  function montrerListe(etat) {
    $('o-toutes').setAttribute('aria-pressed', String(vue.onglet === 'toutes'));
    $('o-maliste').setAttribute('aria-pressed', String(vue.onglet === 'maliste'));
    if (!vue.liste) return;
    const boite = $('liste');
    const position = boite.scrollTop;
    const choisies = vue.onglet === 'maliste' ? L.chansons.filter(c => etat.maListe.includes(c.id)) : L.chansons;
    boite.replaceChildren(...(choisies.length ? choisies.map(c => rangDe(c, etat)) : [listeVide()]));
    boite.scrollTop = position;
  }
  function choisirOnglet(onglet) {
    vue = { ...vue, onglet };
    $('liste').scrollTop = 0;
    montrerListe(L.etat());
  }
  function ouvrirListe(ouvrir) {
    vue = { ...vue, liste: ouvrir, onglet: ouvrir ? L.etat().source : vue.onglet };
    $('panneau').hidden = !ouvrir;
    couverts.forEach(n => { n.inert = ouvrir; });
    $('b-chansons').setAttribute('aria-expanded', String(ouvrir));
    dessiner(L.etat());
    (ouvrir ? $('fermer') : $('b-chansons')).focus({ preventScroll: true });
  }

  /* --- ensemble --- */
  let derniereListe = '';
  function dessiner(etat) {
    document.body.classList.toggle('joue', etat.joue);
    montrerChanson(etat.chanson);
    montrerEcran(etat.chanson);
    $('icone-lecture').setAttribute('href', etat.joue ? '#i-pause' : '#i-jouer');
    $('icone-lecture2').setAttribute('href', etat.joue ? '#i-pause' : '#i-jouer');
    ['lecture', 'lecture2'].forEach(id => $(id).setAttribute('aria-label', etat.joue ? T('pause', 'Pause') : T('lecture', 'Lecture')));
    $('b-melanger').setAttribute('aria-pressed', String(etat.aleatoire));
    $('b-repeter').setAttribute('aria-pressed', String(etat.repeter));
    /* la liste n'est reconstruite que si son contenu change, pour ne pas perdre le doigt ou le focus */
    const signature = [vue.liste, vue.onglet, etat.chanson.id, etat.maListe.join()].join('|');
    if (signature !== derniereListe) { derniereListe = signature; montrerListe(etat); }
  }

  $('lecture').addEventListener('click', L.basculer);
  $('lecture2').addEventListener('click', L.basculer);
  $('eventail').replaceChildren(...[L.chansons[0], L.chansons[3], L.chansons[5]].map(c => imageDe(c)));
  $('prec').addEventListener('click', L.precedente);
  $('suiv').addEventListener('click', L.suivante);
  $('b-melanger').addEventListener('click', L.basculerAleatoire);
  $('b-repeter').addEventListener('click', L.basculerRepeter);
  $('b-paroles').addEventListener('click', () => {
    vue = { ...vue, paroles: !vue.paroles };
    versAffiche = -2;
    montrerEcran(L.etat().chanson);
    suivreParoles();
  });
  $('b-chansons').addEventListener('click', () => ouvrirListe(true));
  $('fermer').addEventListener('click', () => ouvrirListe(false));
  $('o-toutes').addEventListener('click', () => choisirOnglet('toutes'));
  $('o-maliste').addEventListener('click', () => choisirOnglet('maliste'));
  document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && vue.liste) ouvrirListe(false); });

  const piste = $('piste');
  const lacher = () => { if (glisse) { glisse = false; L.aller(Number(piste.value)); } };
  piste.addEventListener('pointerdown', () => { glisse = true; });
  piste.addEventListener('input', () => {
    const t = Number(piste.value);
    $('ecoule').textContent = L.mmss(t);
    piste.style.setProperty('--p', (t / L.duree() * 100) + '%');
  });
  piste.addEventListener('change', () => { glisse = false; L.aller(Number(piste.value)); });
  piste.addEventListener('pointerup', lacher);
  piste.addEventListener('pointercancel', () => { glisse = false; montrerTemps(L.temps()); });

  document.title = T('pageTitle', document.title);
  document.querySelectorAll('[data-t]').forEach(n => { n.textContent = T(n.dataset.t, n.textContent); });
  document.querySelectorAll('[data-t-aria]').forEach(n => n.setAttribute('aria-label', T(n.dataset.tAria, n.getAttribute('aria-label'))));
  $('retour').addEventListener('click', () => { location.href = './index.html'; });

  L.surChangement(dessiner);
  L.surTemps(() => { if (!glisse) montrerTemps(L.temps()); suivreParoles(); });
})();
