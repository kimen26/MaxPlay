// sw.js — Service worker MaxPlay (HO-R11, 2026-09-12).
//
// Stratégie de cache PAR TYPE (rapidité vs fraîcheur) :
//
//   1. COQUILLE (PRECACHE_LIST ci-dessous) — index.html, css, js runtime du
//      menu, catalogue, manifest, icônes, offline.html. Précachée à
//      l'install, versionnée par SW_VERSION (hash de contenu, jamais en dur —
//      voir studio/minijeux/scripts/gen-sw-version.mjs). Servie CACHE-FIRST :
//      c'est la coquille de l'appli, elle doit s'afficher instantanément et
//      hors ligne, quitte à être une version derrière le déploiement (elle se
//      renouvelle toute seule au prochain `npm run build` + déploiement, sans
//      action de l'enfant).
//
//   2. RUNTIME img/ audio/ sounds/ — STALE-WHILE-REVALIDATE avec plafond par
//      cache (voir CACHE_LIMITS). Un dino déjà vu, un mini-jeu déjà ouvert
//      s'affichent immédiatement depuis le cache pendant qu'une requête
//      réseau discrète met à jour le cache pour la prochaine fois. Plafonné
//      car 790 Mo d'assets ne tiennent pas indéfiniment sur une tablette :
//      au-delà de la limite, les entrées les plus anciennes sont évincées
//      (LRU approximatif par ordre d'insertion du Cache API).
//
//   3. Supabase / API distante — NETWORK-FIRST, jamais mis en cache : les
//      scores, commentaires et progressions doivent toujours refléter l'état
//      réel si le réseau est là ; cloud.js gère déjà le local-first pour les
//      données (IndexedDB/localStorage), le SW ne s'en mêle pas.
//
//   4. Tout le reste (pages HTML des mini-jeux non précachées, JS non listé,
//      CDN fonts) — NETWORK-FIRST avec repli cache si présent, pour permettre
//      de rouvrir un jeu déjà visité même hors ligne sans le précacher tous.
//
// Chemins et scope RELATIFS partout : le site est servi sous un sous-chemin
// GitHub Pages (kimen26.github.io/MaxPlay/), jamais à la racine du domaine.
// Un chemin absolu ('/sw.js', '/img/...') casserait le scope et le cache dès
// que le repo est servi ailleurs qu'à la racine.

// Tampon recopié de SW_VERSION par gen-sw-version.mjs : fait changer sw.js à chaque
// version, pour les navigateurs qui ignorent un changement d'importScripts (L-D-90).
// SW_STAMP: cf9de55cc5b2
importScripts('./js/gen/sw-version.js');

const VERSION = self.SW_VERSION || 'dev';
const SHELL_CACHE = `maxplay-shell-${VERSION}`;
const RUNTIME_PREFIX = 'maxplay-runtime-';
const RUNTIME_CACHES = {
  img: `${RUNTIME_PREFIX}img`,
  audio: `${RUNTIME_PREFIX}audio`,
  sounds: `${RUNTIME_PREFIX}sounds`,
  fonts: `${RUNTIME_PREFIX}fonts`,
};
// Plafond d'entrées par cache runtime (LRU approximatif, éviction FIFO).
const CACHE_LIMITS = {
  [RUNTIME_CACHES.img]: 500,
  [RUNTIME_CACHES.audio]: 300,
  [RUNTIME_CACHES.sounds]: 100,
  [RUNTIME_CACHES.fonts]: 30,
};
// Polices Google (2026-11-12) : leur feuille CSS BLOQUE le premier affichage
// de chaque page ; laissée au navigateur, elle repartait sur le réseau dès que
// son cache HTTP (24 h) expirait : mesuré, 2 s de retard du serveur = 2,1 s
// d'écran blanc. Servies depuis le cache, revalidées en tâche de fond.
const FONT_ORIGINS = ['https://fonts.googleapis.com', 'https://fonts.gstatic.com'];
// Au-delà de ce délai sans réponse du réseau, on sert la copie en cache si
// elle existe (réseau mobile lent) ; le réseau met quand même le cache à jour.
const NETWORK_TIMEOUT_MS = 1500;

// Coquille précachée à l'install — édité seulement si le menu charge un
// nouveau fichier partagé. gen-sw-version.mjs relit ce bloc pour calculer le
// hash : ne pas renommer PRECACHE_LIST, ne pas y mettre de commentaire entre
// les guillemets.
//
// Pièces STRUCTURELLES de l'armoire (fronton/casiers/socle) précachées
// ci-dessous (HO-MJ-13) : les 16 objets (img/armoire/obj-*.webp) restent en
// runtime img/ stale-while-revalidate, pas précachés.
const PRECACHE_LIST = [
  './',
  'index.html',
  'offline.html',
  'manifest.json',
  'css/mp-theme.css',
  'css/mur.css',
  'css/nid-v5.css',
  'css/armoire-meuble.css',
  'css/armoire.css',
  'js/lang.js',
  'js/mj-i18n.js',
  // Pages transverses (offline.html, compte, suivi) chargent js/lang.js puis
  // js/mj-i18n.js puis le pack de la langue courante : les 3 bundles sont
  // precaches pour que offline.html reste traduit hors ligne, quelle que
  // soit la langue choisie avant la coupure reseau. Zero apostrophe dans ce
  // commentaire : gen-sw-version.mjs extrait les entrees par une regex
  // naive sur les guillemets simples, une apostrophe ici casse le calcul
  // (deja le cas plus haut, cf. avertissement en tete de PRECACHE_LIST).
  'js/gen/i18n/mj-strings.en.js',
  'js/gen/i18n/mj-strings.es-es.js',
  'js/gen/i18n/mj-strings.pt-br.js',
  'js/ping.js',
  'js/tracker.js',
  'js/cloud.js',
  'js/catalog.js',
  'js/stars.js',
  'js/unlock.js',
  'js/gen/avatars.js',
  'js/gen/sw-version.js',
  // HO-MJ-21 (2026-09-19) : mj-shell.js charge maintenant ce catalogue dans
  // TOUS les mini-jeux golden (sans lui, collection-dinos.js sortait en
  // silence et le nid restait vide) — il doit être précaché comme le reste
  // de la coquille, sinon un jeu ouvert hors-ligne perd le gain.
  'js/gen/dinos-data.js',
  'js/collection-tirage.js',
  'js/collection.js',
  'js/collection-dinos.js',
  'js/nid-v5-rendu.js',
  'js/nid-v5.js',
  'js/mj-cadeau.js',
  'js/avatar-picker.js',
  'js/bus-svg.js',
  'js/mp-theme.js',
  'js/celebrations.js',
  'js/mur.js',
  'js/gen/armoire-objets.js',
  'js/gen/armoire-kit.js',
  'js/gen/armoire-retouches.js',
  'js/armoire-meuble.js',
  'js/gen/lexique-fr.js',
  'js/tts.js',
  'js/victory-sounds.js',
  'js/titre-jeu.js',
  'js/armoire.js',
  'js/sw-register.js',
  'js/audio-fast.js',
  'img/maxplay-icon-192.png',
  'img/maxplay-icon-512.png',
  'img/maxplay-icon-maskable-192.png',
  'img/maxplay-icon-maskable-512.png',
  'img/maxplay-icon-180.png',
  // Armoire v8 (HO-MJ-20/22) : le meuble est un kit de pieces decoupees dans
  // UNE reference (carcasse, 5 planches, 3 montants, 1 tiroir pose 2 fois,
  // 2 vantaux ouverts, 2 vantaux fermes) — toutes precachees, le halo des
  // spots reste un degrade CSS.
  'img/armoire/v8/shell.webp',
  'img/armoire/v8/planche-1.webp',
  'img/armoire/v8/planche-2.webp',
  'img/armoire/v8/planche-3.webp',
  'img/armoire/v8/planche-4.webp',
  'img/armoire/v8/planche-5.webp',
  'img/armoire/v8/montant-1.webp',
  'img/armoire/v8/montant-2.webp',
  'img/armoire/v8/montant-3.webp',
  'img/armoire/v8/tiroir-facade.webp',
  'img/armoire/v8/porte-haut.webp',
  'img/armoire/v8/porte-bas.webp',
  'img/armoire/v8/porte-ouverte-haut.webp',
  'img/armoire/v8/porte-ouverte-bas.webp',
  // Patch de plafond (retour PY passe 3, HO-MJ-23) : recouvre les 2 douilles
  // peintes dans shell.webp, decoupe dans shell.webp lui-meme (L-145),
  // toujours dans le DOM des le premier rendu comme le reste du kit.
  'img/armoire/patch-plafond.webp',
  // Globe animé (HO-MJ-16) : 11 frames 256 px, un seul tour au tap sur la
  // case « Monde ». Précachées pour que le tour soit fluide dès le 1er tap,
  // hors ligne comprise.
  'img/armoire/globe-01.webp',
  'img/armoire/globe-02.webp',
  'img/armoire/globe-03.webp',
  'img/armoire/globe-04.webp',
  'img/armoire/globe-05.webp',
  'img/armoire/globe-06.webp',
  'img/armoire/globe-07.webp',
  'img/armoire/globe-08.webp',
  'img/armoire/globe-09.webp',
  'img/armoire/globe-10.webp',
  'img/armoire/globe-11.webp',
  // NID v5 (HO-MJ-25) : décor et objets du nid, précachés (nid jouable hors ligne)
  'img/nid/bonnet-bleu.webp',
  'img/nid/bonnet-bus.webp',
  'img/nid/bonnet-loup.webp',
  'img/nid/bonnet-rouge.webp',
  'img/nid/caillou-1.webp',
  'img/nid/caillou-2.webp',
  'img/nid/caillou-3.webp',
  'img/nid/cape-ecossaise.webp',
  'img/nid/cape-empreintes.webp',
  'img/nid/cape-etoiles.webp',
  'img/nid/cape-nuage.webp',
  'img/nid/echarpe-bresil.webp',
  'img/nid/echarpe-france.webp',
  'img/nid/echarpe-pois.webp',
  'img/nid/echarpe-rayee.webp',
  'img/nid/lit-brindilles.webp',
  'img/nid/lit-fougere.webp',
  'img/nid/lit-mousse.webp',
  'img/nid/lit-plume-doree.webp',
  'img/nid/lit-plumes.webp',
  'img/nid/peint-arcenciel.webp',
  'img/nid/peint-coeur.webp',
  'img/nid/peint-etoile.webp',
  'img/nid/peint-pois.webp',
  'img/nid/peint-raye.webp',
  'img/nid/sol.webp',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    // cache: 'reload' : jamais la copie du cache HTTP du navigateur (max-age GitHub Pages),
    // sinon la nouvelle coquille peut embarquer l'ancien dinos-data.js (L-D-90).
    caches.open(SHELL_CACHE)
      .then((cache) => cache.addAll(PRECACHE_LIST.map((url) => new Request(url, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((names) => Promise.all(
      names
        .filter((name) => (name.startsWith('maxplay-shell-') && name !== SHELL_CACHE))
        .map((name) => caches.delete(name))
    )).then(() => self.clients.claim())
  );
});

/** Évince les plus vieilles entrées d'un cache runtime au-delà de sa limite. */
async function trimCache(cacheName, maxEntries) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  if (keys.length <= maxEntries) return;
  const toDelete = keys.slice(0, keys.length - maxEntries);
  await Promise.all(toDelete.map((key) => cache.delete(key)));
}

/** stale-while-revalidate : sert le cache immédiatement, revalide en tâche de fond. */
function staleWhileRevalidate(request, cacheName, maxEntries) {
  return caches.open(cacheName).then(async (cache) => {
    const cached = await cache.match(request);
    const networkFetch = fetch(request)
      .then((response) => {
        // opaque : feuille CSS des polices Google (balise <link> sans CORS)
        // jamais de 206 (cache.put le refuse) ; rejet de put/trim attrapé
        if (response && (response.status === 200 || response.type === 'opaque')) {
          cache.put(request, response.clone())
            .then(() => trimCache(cacheName, maxEntries))
            .catch(() => undefined);
        }
        return response;
      })
      .catch(() => undefined);
    return cached || networkFetch;
  });
}

/** Interprète un en-tête Range (une seule plage) sur `total` octets.
 *  → {start, end} (inclusifs) | {unsatisfiable: true} | null (absent/illisible : réponse 200 entière). */
function parseRange(header, total) {
  const m = /^bytes=(\d*)-(\d*)$/.exec(String(header || '').trim());
  if (!m || (m[1] === '' && m[2] === '')) return null;
  if (total <= 0) return { unsatisfiable: true };
  let start;
  let end;
  if (m[1] === '') { // suffixe : les N derniers octets
    const n = Number(m[2]);
    if (n === 0) return { unsatisfiable: true };
    start = Math.max(0, total - n);
    end = total - 1;
  } else {
    start = Number(m[1]);
    end = m[2] === '' ? total - 1 : Math.min(Number(m[2]), total - 1);
    if (start >= total || end < start) return { unsatisfiable: true };
  }
  return { start, end };
}

/** Premiers téléchargements en vol (url → Promise<{buffer,type}|null>) : N Range simultanés
 *  d'un même fichier non caché ne déclenchent qu'UN fetch. Retiré à l'issue (succès ou échec). */
const inflightFull = new Map();
/** Mémo d'UN seul fichier (le dernier servi) : les Range successifs d'un même média
 *  ne relisent pas arrayBuffer() à chaque requête. Remplacé dès qu'une autre URL passe. */
let lastFull = null; // {url, buffer, type}

/** Copie entière du média (cache puis réseau). null = pas cachable/lisible : l'appelant refetch brut. */
function loadFull(request, cacheName, maxEntries) {
  const url = request.url;
  if (lastFull && lastFull.url === url) return Promise.resolve(lastFull);
  let p = inflightFull.get(url);
  if (p) return p;
  p = (async () => {
    const cache = await caches.open(cacheName);
    let full = await cache.match(url); // URL seule : le Range ne participe pas à la clé
    if (!full) {
      const network = await fetch(new Request(url, { credentials: request.credentials, mode: request.mode }));
      if (network.status !== 200 || network.type === 'opaque') return null;
      cache.put(url, network.clone())
        .then(() => trimCache(cacheName, maxEntries))
        .catch(() => undefined);
      full = network;
    }
    const buffer = await full.arrayBuffer();
    lastFull = { url, buffer, type: full.headers.get('Content-Type') || 'audio/mpeg' };
    return lastFull;
  })();
  inflightFull.set(url, p);
  const clear = () => { inflightFull.delete(url); };
  p.then(clear, clear);
  return p;
}

/** Média (audio/sounds) demandé avec Range : Safari (iPadOS 15) refuse une 200 entière
 *  en réponse à un Range, et un 206 réseau n'est pas cachable. On garde donc une copie
 *  ENTIÈRE en cache et on fabrique le 206 nous-mêmes. Repli : fetch brut, jamais pire qu'avant. */
async function serveRange(request, cacheName, maxEntries) {
  try {
    const full = await loadFull(request, cacheName, maxEntries);
    if (!full) return fetch(request);
    const { buffer } = full;
    const total = buffer.byteLength;
    const headers = { 'Content-Type': full.type, 'Accept-Ranges': 'bytes' };
    const range = parseRange(request.headers.get('range'), total);
    if (!range) return new Response(buffer, { status: 200, headers: { ...headers, 'Content-Length': String(total) } });
    if (range.unsatisfiable) return new Response(null, { status: 416, headers: { ...headers, 'Content-Range': `bytes */${total}` } });
    return new Response(buffer.slice(range.start, range.end + 1), {
      status: 206,
      headers: {
        ...headers,
        'Content-Range': `bytes ${range.start}-${range.end}/${total}`,
        'Content-Length': String(range.end - range.start + 1),
      },
    });
  } catch (err) {
    return fetch(request);
  }
}

/** audio/sounds : Range → copie entière + 206 maison ; sinon stale-while-revalidate. */
function mediaResponse(request, cacheName) {
  const max = CACHE_LIMITS[cacheName];
  return request.headers.has('range')
    ? serveRange(request, cacheName, max)
    : staleWhileRevalidate(request, cacheName, max);
}

/** network-first : réseau si possible, repli cache sinon (ou si le réseau tarde
 *  plus de NETWORK_TIMEOUT_MS), puis repli offline.html pour les pages. */
function networkFirst(request, isNavigation) {
  return new Promise((resolve) => {
    let servi = false;
    const servir = (response) => { if (!servi) { servi = true; resolve(response); } };
    const timer = setTimeout(() => {
      caches.match(request).then((cached) => { if (cached) servir(cached); });
    }, NETWORK_TIMEOUT_MS);
    fetch(request)
      .then((response) => {
        clearTimeout(timer);
        if (response && response.ok && request.method === 'GET') {
          const copie = response.clone();
          caches.open(SHELL_CACHE).then((cache) => cache.put(request, copie));
        }
        servir(response);
      })
      .catch(async () => {
        clearTimeout(timer);
        const cached = await caches.match(request);
        if (cached) return servir(cached);
        if (isNavigation) return servir(await caches.match('offline.html'));
        servir(Response.error());
      });
  });
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return; // écritures Supabase/cloud.js jamais interceptées

  const url = new URL(request.url);
  if (FONT_ORIGINS.includes(url.origin)) {
    event.respondWith(staleWhileRevalidate(request, RUNTIME_CACHES.fonts, CACHE_LIMITS[RUNTIME_CACHES.fonts]));
    return;
  }
  if (url.origin !== self.location.origin) return; // autres origines : laissées au navigateur

  const isNavigation = request.mode === 'navigate';

  // 1. Coquille précachée → cache-first (avec secours réseau si jamais absente).
  const precachedPath = url.pathname.replace(self.registration.scope.replace(self.location.origin, ''), '');
  if (PRECACHE_LIST.includes(precachedPath) || PRECACHE_LIST.includes('./' + precachedPath) || isNavigation) {
    event.respondWith(
      caches.match(request).then((cached) => cached || networkFirst(request, isNavigation))
    );
    return;
  }

  // 2. Runtime img/audio/sounds → stale-while-revalidate plafonné.
  if (url.pathname.includes('/img/')) {
    event.respondWith(staleWhileRevalidate(request, RUNTIME_CACHES.img, CACHE_LIMITS[RUNTIME_CACHES.img]));
    return;
  }
  if (url.pathname.includes('/audio/')) {
    event.respondWith(mediaResponse(request, RUNTIME_CACHES.audio));
    return;
  }
  if (url.pathname.includes('/sounds/')) {
    event.respondWith(mediaResponse(request, RUNTIME_CACHES.sounds));
    return;
  }

  // 3. Supabase / API distante : jamais intercepté (garde-fou en plus du filtre d'origine ci-dessus).
  if (url.hostname.includes('supabase')) return;

  // 4. Reste (JS/CSS non précachés, pages mj-*.html) : network-first avec repli cache.
  event.respondWith(networkFirst(request, false));
});
